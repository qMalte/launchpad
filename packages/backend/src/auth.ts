import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { passkey } from "@better-auth/passkey";
import { anonymous } from "better-auth/plugins";
import { db } from "./db";

const isProduction = process.env.NODE_ENV === "production";
const frontendUrl = process.env.FRONTEND_URL || "http://localhost:4200";
const backendUrl = process.env.BETTER_AUTH_URL || "http://localhost:3000";

export const auth = betterAuth({
  database: drizzleAdapter(db, { provider: "mysql" }),
  baseURL: backendUrl,
  basePath: "/api/auth",
  secret: process.env.BETTER_AUTH_SECRET,
  trustedOrigins: [frontendUrl],
  plugins: [
    passkey({
      rpID: isProduction ? process.env.RP_ID : "localhost",
      rpName: "ShipKit",
      origin: frontendUrl
    }),
    anonymous()
  ]
});
