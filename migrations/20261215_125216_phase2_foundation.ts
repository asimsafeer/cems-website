import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TYPE "public"."enum_media_rights" AS ENUM('own', 'licensed', 'public-domain', 'needs-clearing');
  CREATE TYPE "public"."enum_users_roles" AS ENUM('admin', 'editor', 'viewer');
  CREATE TABLE "users_roles" (
  	"order" integer NOT NULL,
  	"parent_id" integer NOT NULL,
  	"value" "enum_users_roles",
  	"id" serial PRIMARY KEY NOT NULL
  );
  
  ALTER TABLE "media" ADD COLUMN "decorative" boolean DEFAULT false;
  ALTER TABLE "media" ADD COLUMN "credit" varchar;
  ALTER TABLE "media" ADD COLUMN "rights" "enum_media_rights" DEFAULT 'needs-clearing' NOT NULL;
  ALTER TABLE "media" ADD COLUMN "source_note" varchar;
  ALTER TABLE "media" ADD COLUMN "clearing_owner" varchar;
  ALTER TABLE "users_roles" ADD CONSTRAINT "users_roles_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "users_roles_order_idx" ON "users_roles" USING btree ("order");
  CREATE INDEX "users_roles_parent_idx" ON "users_roles" USING btree ("parent_id");`)

  // Every user that exists before roles were introduced is an owner-created admin account.
  // Without this they would lose access to the admin the moment this migration runs.
  await db.execute(sql`
   INSERT INTO "users_roles" ("order", "parent_id", "value")
   SELECT 1, "id", 'admin' FROM "users"
   WHERE NOT EXISTS (SELECT 1 FROM "users_roles" WHERE "users_roles"."parent_id" = "users"."id");`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   DROP TABLE "users_roles" CASCADE;
  ALTER TABLE "media" DROP COLUMN "decorative";
  ALTER TABLE "media" DROP COLUMN "credit";
  ALTER TABLE "media" DROP COLUMN "rights";
  ALTER TABLE "media" DROP COLUMN "source_note";
  ALTER TABLE "media" DROP COLUMN "clearing_owner";
  DROP TYPE "public"."enum_media_rights";
  DROP TYPE "public"."enum_users_roles";`)
}
