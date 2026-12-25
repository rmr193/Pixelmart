import { betterAuth } from "better-auth";
import { mongodbAdapter } from "@better-auth/mongo-adapter";
import { APIError, createAuthMiddleware } from "better-auth/api";
import { jwt } from "better-auth/plugins";
import { env } from "../config/env.js";
import { mongoDb } from "./mongo.js";

const PASSWORD_RULE = /^(?=.*[a-z])(?=.*[A-Z]).{6,}$/;
const PASSWORD_MESSAGE =
  "Password must be at least 6 characters and include uppercase and lowercase letters.";

const googleEnabled = Boolean(env.googleClientId && env.googleClientSecret);

export const auth = betterAuth({
  baseURL: env.betterAuthUrl,
  secret: env.betterAuthSecret,
  trustedOrigins: [env.clientUrl, env.betterAuthUrl, env.serverUrl],
  database: mongodbAdapter(mongoDb),
  emailAndPassword: {
    enabled: true,
    minPasswordLength: 6,
    autoSignIn: true,
  },
  socialProviders: googleEnabled
    ? {
        google: {
          clientId: env.googleClientId,
          clientSecret: env.googleClientSecret,
        },
      }
    : {},
  user: {
    additionalFields: {
      role: {
        type: "string",
        required: false,
        defaultValue: "buyer",
        input: false,
      },
      status: {
        type: "string",
        required: false,
        defaultValue: "active",
        input: false,
      },
      phone: {
        type: "string",
        required: false,
        defaultValue: "",
        input: true,
      },
      bio: {
        type: "string",
        required: false,
        defaultValue: "",
        input: true,
      },
      wishlist: {
        type: "string[]",
        required: false,
        defaultValue: [],
        input: false,
      },
      storeName: {
        type: "string",
        required: false,
        defaultValue: "",
        input: false,
      },
      storeDescription: {
        type: "string",
        required: false,
        defaultValue: "",
        input: false,
      },
      sellerVerified: {
        type: "boolean",
        required: false,
        defaultValue: false,
        input: false,
      },
    },
  },
  databaseHooks: {
    user: {
      create: {
        before: async (user) => ({
          data: {
            ...user,
            role: "buyer",
            status: "active",
            wishlist: [],
            sellerVerified: false,
          },
        }),
      },
    },
  },
  hooks: {
    before: createAuthMiddleware(async (ctx) => {
      if (ctx.path !== "/sign-up/email") return;
      const password = ctx.body?.password;
      if (typeof password !== "string" || !PASSWORD_RULE.test(password)) {
        throw new APIError("BAD_REQUEST", { message: PASSWORD_MESSAGE });
      }
    }),
  },
  plugins: [
    jwt({
      jwt: {
        issuer: env.betterAuthUrl,
        audience: env.betterAuthUrl,
        expirationTime: "1h",
        definePayload: ({ user }) => ({
          id: user.id,
          email: user.email,
          name: user.name,
          role: (user as { role?: string }).role ?? "buyer",
        }),
      },
    }),
  ],
});

export { PASSWORD_MESSAGE, PASSWORD_RULE };
