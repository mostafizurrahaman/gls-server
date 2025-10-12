CREATE TYPE "public"."userStatus" AS ENUM('active', 'blocked', 'pending');--> statement-breakpoint
ALTER TABLE "users" ADD COLUMN "user_status" "userStatus" DEFAULT 'pending' NOT NULL;