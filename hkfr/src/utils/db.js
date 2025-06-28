const { MongoClient } = require("mongodb");

const mongo = new MongoClient(process.env.MONGO);
export const database = mongo.db(process.env.DATABASE);