const withDatabase = require('../Experiment-7/database');

const sample = [
  { _id: 1, name: 'Asha', age: 19 },
  { _id: 2, name: 'Dev', age: 21 },
  { _id: 3, name: 'Ira', age: 20 },
  { _id: 4, name: 'Neha', age: 23 },
  { _id: 5, name: 'Arun', age: 22 }
];

async function run(db) {
  const students = db.collection('students');
  const ids = sample.map(student => student._id);
  const lab = { source: 'experiment-8' };
  const scope = { ...lab, _id: { $in: ids } };

  // Refuse to change an existing record that does not belong to this exercise.
  const conflict = await students.findOne({
    _id: { $in: ids }, source: { $ne: lab.source }
  });
  if (conflict) {
    throw new Error('Student ID ' + conflict._id + ' is in use. Set MONGODB_DB to a fresh lab database.');
  }

  // Restore the five starting ages on each run, including the previously deleted student.
  const batch = await students.bulkWrite(sample.map(({ _id, name, age }) => ({
    updateOne: {
      filter: { ...lab, _id },
      update: { $set: { name, age } },
      upsert: true
    }
  })));
  console.log('Inserted:', batch.upsertedCount);
  if (batch.matchedCount) console.log('Reused:', batch.matchedCount);

  console.log('Students older than 20:');
  const older = students.find({ ...scope, age: { $gt: 20 } }).sort({ _id: 1 });
  for await (const student of older) console.log(student.name, student.age);

  const updated = await students.findOneAndUpdate(
    { ...lab, _id: 1 },
    { $set: { age: 20 } },
    { returnDocument: 'after', projection: { source: 0 } }
  );
  console.log('Updated:', updated);
  const deleted = await students.deleteOne({ ...lab, _id: 5 });
  console.log('Deleted:', deleted.deletedCount);
  console.log('Remaining:', await students.countDocuments(scope));
}

withDatabase(run).catch(error => {
  console.error('Student operations failed:', error.message);
  process.exitCode = 1;
});
