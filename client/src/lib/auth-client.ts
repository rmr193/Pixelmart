import { createAuthClient } from "better-auth/react";
import { inferAdditionalFields, jwtClient } from "better-auth/client/plugins";

export const authClient = createAuthClient({
  baseURL: process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000",
  plugins: [
    jwtClient(),
    inferAdditionalFields({
      user: {
        role: { type: "string", input: false },
        status: { type: "string", input: false },
        phone: { type: "string", required: false },
        bio: { type: "string", required: false },
        storeName: { type: "string", input: false },
        sellerVerified: { type: "boolean", input: false },
      },
    }),
  ],
});
