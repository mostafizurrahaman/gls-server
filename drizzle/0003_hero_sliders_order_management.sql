-- Migration: Add order management constraints and indexes for hero_sliders
-- This migration adds database-level constraints to prevent order conflicts
-- and indexes to optimize order-based queries

-- Add unique constraint for active sliders only
-- This prevents duplicate order numbers for active sliders
CREATE UNIQUE INDEX CONCURRENTLY IF NOT EXISTS "active_order_unique" 
ON "hero_sliders" ("order_number") 
WHERE "is_active" = true;

-- Add indexes for performance optimization
CREATE INDEX CONCURRENTLY IF NOT EXISTS "hero_sliders_order_number_idx" 
ON "hero_sliders" ("order_number");

CREATE INDEX CONCURRENTLY IF NOT EXISTS "hero_sliders_is_active_idx" 
ON "hero_sliders" ("is_active");

CREATE INDEX CONCURRENTLY IF NOT EXISTS "hero_sliders_order_active_idx" 
ON "hero_sliders" ("order_number", "is_active");

-- Add check constraint to ensure order_number is positive
ALTER TABLE "hero_sliders" 
ADD CONSTRAINT "hero_sliders_order_number_positive" 
CHECK ("order_number" > 0);

-- Add check constraint to ensure title is not empty
ALTER TABLE "hero_sliders" 
ADD CONSTRAINT "hero_sliders_title_not_empty" 
CHECK (LENGTH(TRIM("title")) > 0);

-- Add check constraint to ensure image_url is not empty
ALTER TABLE "hero_sliders" 
ADD CONSTRAINT "hero_sliders_image_url_not_empty" 
CHECK (LENGTH(TRIM("image_url")) > 0);
