# Full Stack Development practicals

**[Experiment 10 – Student REST API](./Experiment-10/)** uses Express and Mongoose to store student records in MongoDB. The [setup guide and example requests](./Experiment-10/README.md) cover all five routes.

With Node.js and MongoDB installed and MongoDB running locally, start the API from the repository root.

```sh
cd Experiment-10
npm ci
npm start
```

Open [the student list](http://localhost:5000/students) after the terminal prints `MongoDB connected`.

## Lab record

- [Experiment 1](./Experiment-1/) – Custom events, button events and the Node.js event loop
- [Experiment 2](./Experiment-2/) – File operations with synchronous calls, callbacks and promises
- [Experiment 3](./Experiment-3/) – HTTP servers, headers and routing
- [Experiment 4](./Experiment-4/query.js) – GraphQL with Express
- [Experiment 5](./exp_4.js) – HTTP methods on an in-memory list of items
- [Experiment 6](./Experiment-6/) – Serve Home, About and Contact pages with Express and fs
- [Experiment 7](./Experiment-7/setup.js) – Create the MongoDB students collection
- [Experiment 8](./Experiment-8/students.js) – Insert, filter, update and delete student records
- [Experiment 9](./Experiment-10/studentApp.js) – Student REST API with Express and Mongoose
- [Experiment 10](./Experiment-10/) – GitHub project and setup guide for the Experiment 9 API

### Run Experiments 4, 6, 7 and 8

Use Node.js 22 or 24. Run `npm ci` once from the **repository root**. The student API in `Experiment-10` has its own dependencies and setup.

| Experiment | Command from the repository root | Check |
| --- | --- | --- |
| 4 | `npm run graphql` | [Query hello and course](http://127.0.0.1:3004/graphql?query=%7Bhello%20course%7D) |
| 6 | `npm run pages` | [Home](http://127.0.0.1:3006/), [About](http://127.0.0.1:3006/about), [Contact](http://127.0.0.1:3006/contact) |
| 7 | `npm run db:setup` | Prints the database and collection names |
| 8 | `npm run db:students` | Shows three students older than 20 and four records remaining after deletion |

The HTTP servers run until you press Ctrl+C. Experiment 4 uses the deprecated `express-graphql` package to match the lab listing. Use it only for the local exercise.

**MongoDB:** Start a disposable MongoDB instance on 127.0.0.1:27017 with an empty `studentDB` before Experiment 7. Run Experiment 8 once after Experiment 7. It writes to `studentDB.students` using numeric IDs 1–5, updates ID 1 and deletes ID 5. Repeating the exercise with the same data will cause duplicate ID errors. Keep this data separate from the Experiment 9 API, which uses the same database and collection names with ObjectIds.

## Assessments

- [Assessment 1](./Assessment_1/) – Event handling exercises
- [Assessment 2](./Assessment_2/) – A text file API
