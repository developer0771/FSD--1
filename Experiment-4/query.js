const express = require('express');
const { buildSchema } = require('graphql');
const { createHandler } = require('graphql-http/lib/use/express');

const app = express();
const schema = buildSchema(`
  type Query {
    hello(name: String): String!
    course: String!
  }
`);

const rootValue = {
  hello: ({ name }) => 'Hello ' + (name?.trim() || 'World'),
  course: () => 'Node.js'
};

app.get('/', (req, res) => res.sendFile('index.html', { root: __dirname }));
app.all('/graphql', createHandler({ schema, rootValue }));

if (require.main === module) {
  app.listen(3004, '127.0.0.1', () => {
    console.log('Query editor: http://127.0.0.1:3004/');
    console.log('GraphQL API:  http://127.0.0.1:3004/graphql');
  });
}

module.exports = app;
