const express = require('express');
const { graphqlHTTP } = require('express-graphql');
const { buildSchema } = require('graphql');
const app = express();
const schema = buildSchema(`
  type Query {
    hello: String!
    course: String!
  }
`);
app.use('/graphql', graphqlHTTP({
  schema,
  rootValue: {
    hello: () => 'Hello World',
    course: () => 'Node.js'
  }
}));
app.listen(3004, '127.0.0.1');
