import "dotenv/config";
import { defineConfig } from "drizzle-kit";
import { env } from "./src/app/configs/env";

export default defineConfig({
  out: "./drizzle",
  schema: "./src/app/db/schemas/index.ts",
  dialect: "postgresql",
  dbCredentials: {
    url: env.DATABASE_URL as string,
  },
});
