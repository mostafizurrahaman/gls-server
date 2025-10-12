import { drizzle } from "drizzle-orm/neon-http";
import { env } from "../configs/env";

export const db = drizzle(env.DATABASE_URL as string);
