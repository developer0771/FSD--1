const withDatabase = require('./database');

async function setup(db) {
  const filter = { name: 'students' };
  const exists = await db.listCollections(filter).hasNext();
  if (!exists) await db.createCollection('students');

  const collection = await db.listCollections(filter).next();
  if (collection?.type !== 'collection') {
    throw new Error('Could not verify the students collection.');
  }

  console.log('Database:', db.databaseName);
  console.log('Collection:', collection.name);
  console.log(exists ? 'Reused existing collection.' : 'Created collection.');
}

withDatabase(setup).catch(error => {
  console.error('Setup failed:', error.message);
  process.exitCode = 1;
});
