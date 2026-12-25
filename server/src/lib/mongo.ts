import dns from "node:dns/promises";
import { MongoClient } from "mongodb";
import mongoose from "mongoose";
import { env } from "../config/env.js";

const globalForMongo = globalThis as unknown as {
  pixelmartMongo?: MongoClient;
  pixelmartMongoUri?: string;
};

function parseSrvUri(uri: string) {
  const match = uri.match(
    /^mongodb\+srv:\/\/(?:([^:@/?#]+)(?::([^@/?#]*))?@)?([^/?#]+)(?:\/([^?]*))?(?:\?(.*))?$/
  );
  if (!match) {
    throw new Error("Invalid MongoDB SRV connection string.");
  }
  return {
    username: match[1] ? decodeURIComponent(match[1]) : "",
    password: match[2] ? decodeURIComponent(match[2]) : "",
    hostname: match[3],
    database: match[4] ?? "",
    search: match[5] ?? "",
  };
}

async function discoverReplicaSet(uri: string) {
  const probe = new MongoClient(uri, {
    serverSelectionTimeoutMS: 10000,
    family: 4,
  });
  try {
    await probe.connect();
    const hello = await probe.db("admin").command({ hello: 1 });
    return typeof hello.setName === "string" ? hello.setName : "";
  } finally {
    await probe.close().catch(() => undefined);
  }
}

async function resolveMongoUri(uri: string) {
  if (!uri.startsWith("mongodb+srv://")) return uri;

  const parsed = parseSrvUri(uri);
  const records = await dns.resolveSrv(`_mongodb._tcp.${parsed.hostname}`);
  if (!records.length) {
    throw new Error(`No MongoDB SRV records found for ${parsed.hostname}.`);
  }

  const hosts = records
    .map((record) => `${record.name.replace(/\.$/, "")}:${record.port}`)
    .join(",");
  const auth =
    parsed.username || parsed.password
      ? `${encodeURIComponent(parsed.username)}:${encodeURIComponent(parsed.password)}@`
      : "";
  const database = parsed.database ? `/${parsed.database}` : "/";
  const probeUri = `mongodb://${auth}${records[0].name.replace(/\.$/, "")}:${records[0].port}${database}?ssl=true&authSource=admin&directConnection=true`;
  const replicaSet = await discoverReplicaSet(probeUri);

  const params = new URLSearchParams(parsed.search);
  params.set("ssl", "true");
  params.set("authSource", params.get("authSource") ?? "admin");
  if (replicaSet) params.set("replicaSet", replicaSet);
  if (!params.has("retryWrites")) params.set("retryWrites", "true");
  if (!params.has("w")) params.set("w", "majority");

  return `mongodb://${auth}${hosts}${database}?${params.toString()}`;
}

const mongodbUri =
  globalForMongo.pixelmartMongoUri ?? (await resolveMongoUri(env.mongodbUri));

if (process.env.NODE_ENV !== "production") {
  globalForMongo.pixelmartMongoUri = mongodbUri;
}

export const mongoClient =
  globalForMongo.pixelmartMongo ??
  new MongoClient(mongodbUri, { family: 4 });

if (process.env.NODE_ENV !== "production") {
  globalForMongo.pixelmartMongo = mongoClient;
}

export const mongoDb = mongoClient.db(env.dbName);

export async function connectDatabase() {
  await mongoClient.connect();
  if (mongoose.connection.readyState === 0) {
    await mongoose.connect(mongodbUri, { dbName: env.dbName, family: 4 });
  }
}
