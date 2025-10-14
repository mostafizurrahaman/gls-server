CREATE TABLE "hero_sliders" (
	"id" serial PRIMARY KEY NOT NULL,
	"title" varchar(255) NOT NULL,
	"subtitle" varchar(255),
	"button_text" varchar(100),
	"button_url" varchar(255),
	"image_url" text NOT NULL,
	"is_active" boolean DEFAULT true NOT NULL,
	"order_number" integer NOT NULL,
	"user_id" varchar,
	"modified_by" varchar,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "hero_sliders" ADD CONSTRAINT "hero_sliders_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "hero_sliders" ADD CONSTRAINT "hero_sliders_modified_by_users_id_fk" FOREIGN KEY ("modified_by") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;