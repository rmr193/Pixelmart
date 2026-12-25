import dotenv from "dotenv";

dotenv.config();

function required(name: string, fallback?: string): string {
  const value = process.env[name] ?? fallback;
  if (!value) {
    throw new Error(`Missing required environment variable: ${name}`);
  }
  return value;
}

export const env = {
  port: Number(process.env.PORT ?? 5000),
  nodeEnv: process.env.NODE_ENV ?? "development",
  mongodbUri: required("MONGODB_URI", "mongodb://127.0.0.1:27017/pixelmart"),
  dbName: process.env.DB_NAME ?? "pixelmart",
  betterAuthSecret: required(
    "BETTER_AUTH_SECRET",
    "pixelmart-dev-secret-change-me-please-32chars"
  ),
  betterAuthUrl: process.env.BETTER_AUTH_URL ?? "http://localhost:3000",
  clientUrl: process.env.CLIENT_URL ?? "http://localhost:3000",
  serverUrl: process.env.SERVER_URL ?? "http://localhost:5000",
  googleClientId: process.env.GOOGLE_CLIENT_ID ?? "",
  googleClientSecret: process.env.GOOGLE_CLIENT_SECRET ?? "",
  stripeSecretKey: process.env.STRIPE_SECRET_KEY ?? "",
  stripeWebhookSecret: process.env.STRIPE_WEBHOOK_SECRET ?? "",
  geminiApiKey: process.env.GEMINI_API_KEY ?? "",
  geminiModel: process.env.GEMINI_MODEL ?? "gemini-3.5-flash-lite",
  adminEmail: process.env.ADMIN_EMAIL ?? "admin@pixelmart.studio",
  adminPassword: process.env.ADMIN_PASSWORD ?? "Admin123",
};

export const isProduction = env.nodeEnv === "production";
