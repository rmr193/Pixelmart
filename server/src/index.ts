import { env } from "./config/env.js";
import { connectDatabase } from "./lib/mongo.js";
import { createApp } from "./app.js";

async function start() {
  await connectDatabase();
  const app = createApp();
  app.listen(env.port, () => {
    console.log(`PixelMart server listening on ${env.serverUrl}`);
  });
}

start().catch((error) => {
  console.error("Failed to start PixelMart server", error);
  process.exit(1);
});
