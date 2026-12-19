import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TYPE "public"."enum_case_studies_tiles_tone" AS ENUM('primary', 'dark', 'neutral');
  CREATE TYPE "public"."enum__case_studies_v_version_tiles_tone" AS ENUM('primary', 'dark', 'neutral');
  CREATE TABLE "case_studies_tiles" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"label" varchar,
  	"count" numeric,
  	"tone" "enum_case_studies_tiles_tone" DEFAULT 'primary'
  );
  
  CREATE TABLE "case_studies_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"businesses_id" integer
  );
  
  CREATE TABLE "_case_studies_v_version_tiles" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"label" varchar,
  	"count" numeric,
  	"tone" "enum__case_studies_v_version_tiles_tone" DEFAULT 'primary',
  	"_uuid" varchar
  );
  
  CREATE TABLE "_case_studies_v_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"businesses_id" integer
  );
  
  ALTER TABLE "projects_page" ADD COLUMN "portfolio_eyebrow" varchar;
  ALTER TABLE "projects_page" ADD COLUMN "portfolio_total_label" varchar;
  ALTER TABLE "projects_page" ADD COLUMN "portfolio_note" varchar;
  ALTER TABLE "projects_page" ADD COLUMN "documents_browse_label" varchar;
  ALTER TABLE "projects_page" ADD COLUMN "growth_regions_heading" varchar;
  ALTER TABLE "projects_page" ADD COLUMN "recognition_button_label" varchar;
  ALTER TABLE "projects_page" ADD COLUMN "recognition_button_href" varchar;
  ALTER TABLE "_projects_page_v" ADD COLUMN "version_portfolio_eyebrow" varchar;
  ALTER TABLE "_projects_page_v" ADD COLUMN "version_portfolio_total_label" varchar;
  ALTER TABLE "_projects_page_v" ADD COLUMN "version_portfolio_note" varchar;
  ALTER TABLE "_projects_page_v" ADD COLUMN "version_documents_browse_label" varchar;
  ALTER TABLE "_projects_page_v" ADD COLUMN "version_growth_regions_heading" varchar;
  ALTER TABLE "_projects_page_v" ADD COLUMN "version_recognition_button_label" varchar;
  ALTER TABLE "_projects_page_v" ADD COLUMN "version_recognition_button_href" varchar;
  ALTER TABLE "case_studies_tiles" ADD CONSTRAINT "case_studies_tiles_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."case_studies"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "case_studies_rels" ADD CONSTRAINT "case_studies_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."case_studies"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "case_studies_rels" ADD CONSTRAINT "case_studies_rels_businesses_fk" FOREIGN KEY ("businesses_id") REFERENCES "public"."businesses"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_case_studies_v_version_tiles" ADD CONSTRAINT "_case_studies_v_version_tiles_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_case_studies_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_case_studies_v_rels" ADD CONSTRAINT "_case_studies_v_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."_case_studies_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_case_studies_v_rels" ADD CONSTRAINT "_case_studies_v_rels_businesses_fk" FOREIGN KEY ("businesses_id") REFERENCES "public"."businesses"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "case_studies_tiles_order_idx" ON "case_studies_tiles" USING btree ("_order");
  CREATE INDEX "case_studies_tiles_parent_id_idx" ON "case_studies_tiles" USING btree ("_parent_id");
  CREATE INDEX "case_studies_rels_order_idx" ON "case_studies_rels" USING btree ("order");
  CREATE INDEX "case_studies_rels_parent_idx" ON "case_studies_rels" USING btree ("parent_id");
  CREATE INDEX "case_studies_rels_path_idx" ON "case_studies_rels" USING btree ("path");
  CREATE INDEX "case_studies_rels_businesses_id_idx" ON "case_studies_rels" USING btree ("businesses_id");
  CREATE INDEX "_case_studies_v_version_tiles_order_idx" ON "_case_studies_v_version_tiles" USING btree ("_order");
  CREATE INDEX "_case_studies_v_version_tiles_parent_id_idx" ON "_case_studies_v_version_tiles" USING btree ("_parent_id");
  CREATE INDEX "_case_studies_v_rels_order_idx" ON "_case_studies_v_rels" USING btree ("order");
  CREATE INDEX "_case_studies_v_rels_parent_idx" ON "_case_studies_v_rels" USING btree ("parent_id");
  CREATE INDEX "_case_studies_v_rels_path_idx" ON "_case_studies_v_rels" USING btree ("path");
  CREATE INDEX "_case_studies_v_rels_businesses_id_idx" ON "_case_studies_v_rels" USING btree ("businesses_id");`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   DROP TABLE "case_studies_tiles" CASCADE;
  DROP TABLE "case_studies_rels" CASCADE;
  DROP TABLE "_case_studies_v_version_tiles" CASCADE;
  DROP TABLE "_case_studies_v_rels" CASCADE;
  ALTER TABLE "projects_page" DROP COLUMN "portfolio_eyebrow";
  ALTER TABLE "projects_page" DROP COLUMN "portfolio_total_label";
  ALTER TABLE "projects_page" DROP COLUMN "portfolio_note";
  ALTER TABLE "projects_page" DROP COLUMN "documents_browse_label";
  ALTER TABLE "projects_page" DROP COLUMN "growth_regions_heading";
  ALTER TABLE "projects_page" DROP COLUMN "recognition_button_label";
  ALTER TABLE "projects_page" DROP COLUMN "recognition_button_href";
  ALTER TABLE "_projects_page_v" DROP COLUMN "version_portfolio_eyebrow";
  ALTER TABLE "_projects_page_v" DROP COLUMN "version_portfolio_total_label";
  ALTER TABLE "_projects_page_v" DROP COLUMN "version_portfolio_note";
  ALTER TABLE "_projects_page_v" DROP COLUMN "version_documents_browse_label";
  ALTER TABLE "_projects_page_v" DROP COLUMN "version_growth_regions_heading";
  ALTER TABLE "_projects_page_v" DROP COLUMN "version_recognition_button_label";
  ALTER TABLE "_projects_page_v" DROP COLUMN "version_recognition_button_href";
  DROP TYPE "public"."enum_case_studies_tiles_tone";
  DROP TYPE "public"."enum__case_studies_v_version_tiles_tone";`)
}
