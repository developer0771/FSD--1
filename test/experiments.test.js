const test = require('node:test');
const assert = require('node:assert/strict');
const { once } = require('node:events');
const { execFile } = require('node:child_process');
const { promisify } = require('node:util');
const { randomUUID } = require('node:crypto');
const { MongoClient } = require('mongodb');

async function serve(t, app) {
  const server = app.listen(0, '127.0.0.1');
  await once(server, 'listening');
  t.after(() => server.close());
  return 'http://127.0.0.1:' + server.address().port;
}

test('GraphQL accepts the lab query and variables, and reports invalid fields', async t => {
  const base = await serve(t, require('../Experiment-4/query'));
  const url = base + '/graphql';
  const sample = await fetch(url + '?query=' + encodeURIComponent('{ hello course }'));
  assert.deepEqual(await sample.json(), { data: { hello: 'Hello World', course: 'Node.js' } });
  const named = await fetch(url, {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ query: 'query($n: String!) { hello(name: $n) }', variables: { n: 'Asha' } })
  });
  assert.deepEqual(await named.json(), { data: { hello: 'Hello Asha' } });
  const bad = await fetch(url + '?query=' + encodeURIComponent('{ missing }'));
  assert.ok((await bad.json()).errors.length);
});

test('HTML routes return their own headings and reject unknown paths', async t => {
  const base = await serve(t, require('../Experiment-6/pages'));
  for (const [path, title] of [['/', 'Home'], ['/about', 'About'], ['/contact', 'Contact']]) {
    const response = await fetch(base + path);
    assert.equal(response.status, 200);
    assert.match(response.headers.get('content-type'), /text\/html/);
    assert.ok((await response.text()).includes('<h1>' + title + '</h1>'));
  }
  assert.equal((await fetch(base + '/pages.js')).status, 404);
});

test('MongoDB setup and CRUD are repeatable and protect unrelated records', async t => {
  const uri = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017';
  const client = new MongoClient(uri, { serverSelectionTimeoutMS: 5000 });
  await client.connect();
  const db = client.db('lab_test_' + randomUUID());
  t.after(async () => {
    try { await db.dropDatabase(); } finally { await client.close(); }
  });
  const run = file => promisify(execFile)(process.execPath, [require.resolve(file)], {
    env: { ...process.env, MONGODB_URI: uri, MONGODB_DB: db.databaseName }
  });
  await run('../Experiment-7/setup');
  assert.ok(await db.listCollections({ name: 'students' }).hasNext());
  const students = db.collection('students');
  const other = { _id: 99, name: 'Other', age: 38 };
  await students.insertOne(other);
  await run('../Experiment-7/setup');
  for (let i = 0; i < 2; i++) {
    const { stdout } = await run('../Experiment-8/students');
    assert.match(stdout, /Dev 21\s+Neha 23\s+Arun 22/);
    assert.match(stdout, /Remaining: 4/);
    assert.equal((await students.findOne({ _id: 1 })).age, 20);
    assert.equal(await students.findOne({ _id: 5 }), null);
    assert.deepEqual(await students.findOne({ _id: 99 }), other);
    assert.equal(await students.countDocuments(), 5);
  }
  const conflict = { _id: 5, name: 'Existing' };
  await students.insertOne(conflict);
  await assert.rejects(run('../Experiment-8/students'), /Student ID 5 is in use/);
  assert.deepEqual(await students.findOne({ _id: 5 }), conflict);
});
