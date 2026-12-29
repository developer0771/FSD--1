# Experiment 10 – Student REST API

This project stores a student's name, age and course in MongoDB. Express handles the HTTP requests, and Mongoose maps each student to a document in the `students` collection of `studentDB`.

## Run locally

1. Install Node.js 20.19 or later with npm and MongoDB Community Server.
2. Start MongoDB on `localhost:27017`. The app uses `mongodb://localhost:27017/studentDB` and expects port `5000` to be free.
3. Run the following commands. If you already have the repository, start in `Experiment-10` and run the last two commands.

```sh
git clone https://github.com/developer0771/FSD--1.git
cd FSD--1/Experiment-10
npm ci
npm start
```

Wait for `MongoDB connected`, then open [http://localhost:5000/students](http://localhost:5000/students). An empty collection returns `[]`. The server may print its startup message before MongoDB connects.

Use a local test database. This classroom example has no authentication. Stop the server with Ctrl+C when finished.

## Routes

| Method | Path | Action |
| --- | --- | --- |
| GET | `/students` | List all students |
| GET | `/students/:id` | Find one student by MongoDB ObjectId |
| POST | `/students` | Add a student and return the new record with status 201 |
| PUT | `/students/:id` | Update the supplied fields and return the updated record |
| DELETE | `/students/:id` | Remove one student and return the deleted record with a message |

Send JSON with `Content-Type: application/json` for POST and PUT. A malformed ObjectId returns 400. A valid ID with no matching student returns 404.

## Try all five routes

Open a second PowerShell terminal. These commands use the ID returned by POST, so the update and deletion affect only the new test record.

```powershell
$studentsUrl = 'http://localhost:5000/students'
$record = @{ name = 'Ria'; age = 21; course = 'Node.js' } | ConvertTo-Json
$created = Invoke-RestMethod -Uri $studentsUrl -Method Post -ContentType 'application/json' -Body $record
$recordUrl = "$studentsUrl/$($created._id)"

Invoke-RestMethod -Uri $studentsUrl
Invoke-RestMethod -Uri $recordUrl
Invoke-RestMethod -Uri $recordUrl -Method Put -ContentType 'application/json' -Body '{"age":22}'
Invoke-RestMethod -Uri $recordUrl -Method Delete
```

Check the PUT response for age 22 and the same `_id`. Refresh the student list after DELETE to confirm that the record is gone.

## Files

- [studentApp.js](./studentApp.js) – Database connection, schema, routes and server startup
- [package.json](./package.json) – Dependencies and the start command
- [package-lock.json](./package-lock.json) – Exact versions installed by `npm ci`

The [repository .gitignore](../.gitignore) excludes installed dependencies, local environment files and logs.
