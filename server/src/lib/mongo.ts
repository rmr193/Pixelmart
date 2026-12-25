import { MongoClient } from "mongodb";
import mongoose from "mongoose";
import { env } from "../config/env.js";

const globalForMongo = globalThis as unknown as { pixelmartMongo?: MongoClient };

export const mongoClient =
  globalForMongo.pixelmartMongo ?? new MongoClient(env.mongodbUri);

if (process.env.NODE_ENV !== "production") {
  globalForMongo.pixelmartMongo = mongoClient;
}

export const mongoDb = mongoClient.db(env.dbName);

export async function connectDatabase() {
  await mongoClient.connect();
  if (mongoose.connection.readyState === 0) {
    await mongoose.connect(env.mongodbUri, { dbName: env.dbName });
  }
}
