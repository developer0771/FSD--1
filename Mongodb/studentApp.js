// From the repository root: npm ci, then node Mongodb/studentApp.js --seed
// Omit --seed on later runs. The API uses the CSV student_id as MongoDB's _id.
const express = require('express');
const { MongoClient } = require('mongodb');
const { readFile } = require('node:fs/promises');
const path = require('node:path');

const client = new MongoClient(process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017', {
  serverSelectionTimeoutMS: 5000
});
const students = client.db(process.env.MONGODB_DB || 'studentRecords').collection('students');
const app = express();
app.use(express.json({ limit: '16kb' }));

const validId = id => typeof id === 'string' && /^STU\d{4}$/.test(id);
const text = value => typeof value === 'string' && value.trim().length > 0;
const between = (n, min, max) => Number.isFinite(n) && n >= min && n <= max;

function studentFields(body) {
  const { name, age, course, email, semester, cgpa, attendance_percent } = body || {};
  if (!text(name) || !text(course) || !Number.isInteger(age) || !between(age, 1, 120)) {
    throw new Error('Provide a name, course and integer age from 1 to 120.');
  }
  const fields = { name: name.trim(), age, course: course.trim() };
  if (email !== undefined) {
    if (!text(email) || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw new Error('Invalid email.');
    fields.email = email.toLowerCase();
  }
  if (semester !== undefined && (!Number.isInteger(semester) || semester < 1)) throw new Error('Invalid semester.');
  if (cgpa !== undefined && !between(cgpa, 0, 10)) throw new Error('Invalid CGPA.');
  if (attendance_percent !== undefined && !between(attendance_percent, 0, 100)) throw new Error('Invalid attendance.');
  if (semester !== undefined) fields.semester = semester;
  if (cgpa !== undefined) fields.cgpa = cgpa;
  if (attendance_percent !== undefined) fields.attendance_percent = attendance_percent;
  return fields;
}

async function seedStudents() {
  const read = file => readFile(path.join(__dirname, file), 'utf8');
  const profiles = JSON.parse(await read('students.json'));
  const byName = new Map(profiles.map(profile => [profile.name, profile]));
  if (byName.size !== profiles.length) throw new Error('Duplicate name in students.json.');

  // The supplied CSV has eight unquoted columns. Reject unexpected formats before writing.
  const [header, ...lines] = (await read('student_database.csv')).trim().split(/\r?\n/);
  if (header !== 'student_id,first_name,last_name,email,branch,semester,cgpa,attendance_percent') {
    throw new Error('Unexpected student_database.csv header.');
  }
  const ids = new Set();
  const operations = lines.map((line, index) => {
    const columns = line.split(',').map(value => value.trim());
    const [id, first, last, email, branch, semester, cgpa, attendance] = columns;
    if (columns.length !== 8 || line.includes('"') || columns.includes('') || !validId(id) || ids.has(id)) {
      throw new Error('Invalid or duplicate CSV row ' + (index + 2));
    }
    const profile = byName.get(first + ' ' + last);
    if (!profile || profile.course !== branch) throw new Error('No matching JSON profile for ' + id);
    ids.add(id);
    byName.delete(profile.name);
    const fields = studentFields({
      ...profile, email, semester: Number(semester), cgpa: Number(cgpa), attendance_percent: Number(attendance)
    });
    return { updateOne: { filter: { _id: id }, update: { $setOnInsert: fields }, upsert: true } };
  });
  if (byName.size || !operations.length) throw new Error('The two datasets do not match.');
  const result = await students.bulkWrite(operations);
  console.log('New students imported:', result.upsertedCount);
}

app.get('/', (req, res) => res.redirect('/students'));
app.get('/students', async (req, res) => {
  res.json(await students.find().sort({ _id: 1 }).toArray());
});

app.param('id', (req, res, next, id) => {
  if (!validId(id)) return res.status(400).json({ error: 'Use a student ID such as STU0001.' });
  next();
});

function sendStudent(res, student) {
  if (!student) return res.status(404).json({ error: 'Student not found.' });
  res.json(student);
}

app.get('/students/:id', async (req, res) => {
  sendStudent(res, await students.findOne({ _id: req.params.id }));
});

app.post('/students', async (req, res) => {
  const id = req.body?.student_id;
  if (!validId(id)) return res.status(400).json({ error: 'Provide student_id in STU0001 format.' });
  let fields;
  try {
    fields = studentFields(req.body);
  } catch (err) {
    return res.status(400).json({ error: err.message });
  }
  const student = { _id: id, ...fields };
  await students.insertOne(student);
  res.status(201).json(student);
});

app.put('/students/:id', async (req, res) => {
  const filter = { _id: req.params.id };
  const current = await students.findOne(filter);
  if (!current) return sendStudent(res, null);
  const keys = Object.keys(req.body || {});
  const allowed = ['name', 'age', 'course', 'email', 'semester', 'cgpa', 'attendance_percent'];
  if (!keys.length || keys.some(key => !allowed.includes(key))) {
    return res.status(400).json({ error: 'Supply student fields without changing the ID.' });
  }
  let changes;
  try {
    const fields = studentFields({ ...current, ...req.body });
    changes = Object.fromEntries(keys.map(key => [key, fields[key]]));
  } catch (err) {
    return res.status(400).json({ error: err.message });
  }
  sendStudent(res, await students.findOneAndUpdate(filter, { $set: changes }, { returnDocument: 'after' }));
});

app.delete('/students/:id', async (req, res) => {
  sendStudent(res, await students.findOneAndDelete({ _id: req.params.id }));
});

app.use((err, req, res, next) => {
  if (err.code === 11000) return res.status(409).json({ error: 'Student ID already exists.' });
  if (err.status === 400 || err.status === 413) return res.status(err.status).json({ error: 'Invalid request body.' });
  res.status(500).json({ error: 'Database request failed.' });
});

async function start() {
  await client.connect();
  if (process.argv.includes('--seed')) await seedStudents();
  const server = app.listen(Number(process.env.PORT || 5001), '127.0.0.1', err => {
    if (err) {
      console.error('Server failed to start:', err.code);
      process.exitCode = 1;
      return client.close();
    }
    console.log('Student API: http://127.0.0.1:' + server.address().port + '/students');
  });
  const stop = () => server.close(() => client.close());
  process.once('SIGINT', stop);
  process.once('SIGTERM', stop);
}

start().catch(async err => {
  console.error('Student app startup failed:', err.message);
  await client.close();
  process.exitCode = 1;
});
