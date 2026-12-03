ALTER TABLE "ebooks" ADD COLUMN "reviewed_by" integer;--> statement-breakpoint
ALTER TABLE "ebooks" ADD COLUMN "reviewed_hash" varchar(64);--> statement-breakpoint
ALTER TABLE "ebooks" ADD CONSTRAINT "ebooks_reviewed_by_users_id_fk" FOREIGN KEY ("reviewed_by") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;