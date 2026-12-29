import test from 'node:test';
import assert from 'node:assert/strict';
import { MongoClient } from 'mongodb';
import { randomUUID, scryptSync } from 'node:crypto';
import { once } from 'node:events';
import { createApp } from '../app.js';
import { validate } from '../public/validation.js';

const sample = {
  fullName: '  Demo   Student ', email: ' Test@Example.org ',
  contact: '+91 90000 00000', course: 'btech', gender: 'other',
  address: 'Test campus', password: 'Example only 123', confirmPassword: 'Example only 123'
};

test('all four courses accepted and optional fields may be omitted', () => {
  for (const course of ['btech', 'bca', 'bsc', 'mba']) {
    assert.deepEqual(validate({ ...sample, course, gender: undefined, address: undefined }).errors, {});
  }
});

test('invalid fields are rejected', () => {
  for (const [key, value] of Object.entries({
    fullName: '  ', email: 'a@', contact: '123', course: 'unknown', password: 'short',
    confirmPassword: 'mismatch', address: 'A'.repeat(501), gender: []
  })) assert.ok(validate({ ...sample, [key]: value }).errors[key], key);
});

test('registration API and MongoDB persistence', async t => {
  const client = new MongoClient('mongodb://127.0.0.1:27017', { serverSelectionTimeoutMS: 4000 });
  await client.connect();
  const db = client.db('student_registration_test_' + randomUUID().replaceAll('-', ''));
  t.after(async () => {
    try { await db.dropDatabase(); } finally { await client.close(); }
  });
  const app = await createApp(db);
  const server = app.listen(0, '127.0.0.1');
  await once(server, 'listening');
  t.after(() => server.close());
  const url = 'http://127.0.0.1:' + server.address().port + '/api/registrations';
  const post = body => fetch(url, {
    method: 'POST', body: JSON.stringify(body), headers: { 'Content-Type': 'application/json' }
  });

  const invalid = await post({ ...sample, course: 'unknown' });
  assert.equal(invalid.status, 422);
  assert.ok((await invalid.json()).errors.course);
  assert.equal(await db.collection('students').countDocuments(), 0);
  assert.equal((await fetch(url)).status, 404);
  assert.equal((await fetch(url, { method: 'POST', body: 'text' })).status, 415);

  const registered = await post({ ...sample, extra: 'ignore' });
  assert.equal(registered.status, 201);
  const receipt = await registered.json();
  const record = await db.collection('students').findOne({ email: 'test@example.org' });
  assert.deepEqual(receipt, { registrationId: record._id.toHexString() });
  assert.equal(record.fullName, 'Demo Student');
  assert.equal(record.course, sample.course);
  assert.equal(record.contact, sample.contact);
  assert.equal(record.gender, sample.gender);
  assert.equal(record.address, sample.address);
  assert.ok(record.createdAt instanceof Date);
  assert.ok(!('password' in record || 'confirmPassword' in record || 'extra' in record));
  const [method, N, r, p, salt, key] = record.passwordHash.split('$');
  assert.equal(method, 'scrypt');
  assert.equal(key, scryptSync(sample.password, Buffer.from(salt, 'hex'), 64, {
    N: +N, r: +r, p: +p, maxmem: 64 * 1024 ** 2
  }).toString('hex'));
  const duplicate = await post({ ...sample, email: 'test@example.org' });
  assert.equal(duplicate.status, 409);
  assert.equal(await db.collection('students').countDocuments(), 1);
});
