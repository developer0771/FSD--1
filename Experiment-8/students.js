const { MongoClient } = require('mongodb');
const client = new MongoClient('mongodb://127.0.0.1');
async function run() {
  await client.connect();
  const s = client.db('studentDB').collection('students');
  const batch = await s.insertMany([
    { _id: 1, name: 'Asha', age: 19 },
    { _id: 2, name: 'Dev', age: 21 },
    { _id: 3, name: 'Ira', age: 20 },
    { _id: 4, name: 'Neha', age: 23 },
    { _id: 5, name: 'Arun', age: 22 }
  ]);
  console.log('Inserted:', batch.insertedCount);
  const older = s.find({ age: { $gt: 20 } }).sort({ _id: 1 });
  for await (const x of older) console.log(x.name, x.age);
  await s.updateOne({ _id: 1 }, { $set: { age: 20 } });
  console.log('Updated:', await s.findOne({ _id: 1 }));
  const result = await s.deleteOne({ _id: 5 });
  console.log('Deleted:', result.deletedCount);
  console.log('Remaining:', await s.countDocuments());
}
run().catch(console.error).finally(() => client.close());
