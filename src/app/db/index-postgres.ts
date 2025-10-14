// Alternative: Full PostgreSQL with transaction support
// src/app/db/index-postgres.ts
import { drizzle } from "drizzle-orm/node-postgres";
import { Pool } from "pg";
import { env } from "../configs/env";

// Create a new connection pool with full transaction support
const pool = new Pool({
  connectionString: env.DATABASE_URL,
  // SSL configuration for production
  ssl:
    process.env.NODE_ENV === "production"
      ? { rejectUnauthorized: false }
      : false,
  // Connection pool settings for better performance
  max: 20, // Maximum number of clients in the pool
  idleTimeoutMillis: 30000, // Close idle clients after 30 seconds
  connectionTimeoutMillis: 2000, // Return an error after 2 seconds if connection could not be established
});

// Pass the pool to the drizzle function with full transaction support
export const db = drizzle(pool);

// Example of how to use transactions:
/*
export async function createUserWithPosts(userData: any, postsData: any[]) {
  return await db.transaction(async (tx) => {
    // Create user
    const [newUser] = await tx.insert(usersTable).values(userData).returning();
    
    // Create posts for the user
    if (postsData.length > 0) {
      await tx.insert(postsTable).values(
        postsData.map(post => ({
          ...post,
          userId: newUser.id
        }))
      );
    }
    
    return newUser;
  });
}
*/
