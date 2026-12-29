const { MongoClient } = require('mongodb');
const client = new MongoClient('mongodb://127.0.0.1');
async function setup() {
  await client.connect();
  const db = client.db('studentDB');
  const filter = { name: 'students' };
  if (!await db.listCollections(filter).hasNext()) {
    await db.createCollection('students');
  }
  console.log('Database:', db.databaseName);
  for await (const c of db.listCollections(filter)) {
    console.log('Collection:', c.name);
  }
}
setup().catch(console.error).finally(() => client.close());
