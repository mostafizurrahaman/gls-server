// src/app/db/index.ts
import { drizzle } from "drizzle-orm/neon-http";
import { neon } from "@neondatabase/serverless";
import { env } from "../configs/env";

// Initialize the Neon client
const sql = neon(env.DATABASE_URL);

// Create the Drizzle database instance
// Note: This setup provides basic transaction support
// For full interactive transactions, consider using a different database
export const db = drizzle(sql);
