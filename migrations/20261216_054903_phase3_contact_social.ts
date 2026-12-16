import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TYPE "public"."enum_contact_page_social_cards_platform" AS ENUM('linkedin', 'facebook', 'instagram');
  CREATE TYPE "public"."enum__contact_page_v_version_social_cards_platform" AS ENUM('linkedin', 'facebook', 'instagram');
  CREATE TABLE "contact_page_social_cards" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"platform" "enum_contact_page_social_cards_platform",
  	"handle" varchar,
  	"text" varchar
  );
  
  CREATE TABLE "_contact_page_v_version_social_cards" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"platform" "enum__contact_page_v_version_social_cards_platform",
  	"handle" varchar,
  	"text" varchar,
  	"_uuid" varchar
  );
  
  ALTER TABLE "contact_page_social_cards" ADD CONSTRAINT "contact_page_social_cards_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."contact_page"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_contact_page_v_version_social_cards" ADD CONSTRAINT "_contact_page_v_version_social_cards_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_contact_page_v"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "contact_page_social_cards_order_idx" ON "contact_page_social_cards" USING btree ("_order");
  CREATE INDEX "contact_page_social_cards_parent_id_idx" ON "contact_page_social_cards" USING btree ("_parent_id");
  CREATE INDEX "_contact_page_v_version_social_cards_order_idx" ON "_contact_page_v_version_social_cards" USING btree ("_order");
  CREATE INDEX "_contact_page_v_version_social_cards_parent_id_idx" ON "_contact_page_v_version_social_cards" USING btree ("_parent_id");`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   DROP TABLE "contact_page_social_cards" CASCADE;
  DROP TABLE "_contact_page_v_version_social_cards" CASCADE;
  DROP TYPE "public"."enum_contact_page_social_cards_platform";
  DROP TYPE "public"."enum__contact_page_v_version_social_cards_platform";`)
}
