import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TYPE "public"."enum_businesses_media_totals_source" AS ENUM('typed', 'sumKw', 'siteCount');
  CREATE TYPE "public"."enum__businesses_v_version_media_totals_source" AS ENUM('typed', 'sumKw', 'siteCount');
  CREATE TABLE "businesses_gallery_points" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"text" varchar
  );
  
  CREATE TABLE "businesses_media_totals" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"source" "enum_businesses_media_totals_source" DEFAULT 'typed',
  	"stat" varchar,
  	"value" varchar,
  	"suffix" varchar,
  	"label" varchar
  );
  
  CREATE TABLE "businesses_map_extra_stats" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"value" varchar,
  	"label" varchar
  );
  
  CREATE TABLE "businesses_om_gantt_points" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"text" varchar
  );
  
  CREATE TABLE "_businesses_v_version_gallery_points" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"text" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_businesses_v_version_media_totals" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"source" "enum__businesses_v_version_media_totals_source" DEFAULT 'typed',
  	"stat" varchar,
  	"value" varchar,
  	"suffix" varchar,
  	"label" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_businesses_v_version_map_extra_stats" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"value" varchar,
  	"label" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_businesses_v_version_om_gantt_points" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"text" varchar,
  	"_uuid" varchar
  );
  
  ALTER TABLE "businesses_hero_figs" ADD COLUMN "stat" varchar;
  ALTER TABLE "businesses_flag_nums" ADD COLUMN "stat" varchar;
  ALTER TABLE "businesses_impact" ADD COLUMN "stat" varchar;
  ALTER TABLE "businesses_om_gantt" ADD COLUMN "bar_text" varchar;
  ALTER TABLE "businesses" ADD COLUMN "copy_story_eyebrow" varchar;
  ALTER TABLE "businesses" ADD COLUMN "copy_story_heading" varchar;
  ALTER TABLE "businesses" ADD COLUMN "copy_story_lead" varchar;
  ALTER TABLE "_businesses_v_version_hero_figs" ADD COLUMN "stat" varchar;
  ALTER TABLE "_businesses_v_version_flag_nums" ADD COLUMN "stat" varchar;
  ALTER TABLE "_businesses_v_version_impact" ADD COLUMN "stat" varchar;
  ALTER TABLE "_businesses_v_version_om_gantt" ADD COLUMN "bar_text" varchar;
  ALTER TABLE "_businesses_v" ADD COLUMN "version_copy_story_eyebrow" varchar;
  ALTER TABLE "_businesses_v" ADD COLUMN "version_copy_story_heading" varchar;
  ALTER TABLE "_businesses_v" ADD COLUMN "version_copy_story_lead" varchar;
  ALTER TABLE "businesses_gallery_points" ADD CONSTRAINT "businesses_gallery_points_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."businesses_gallery"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "businesses_media_totals" ADD CONSTRAINT "businesses_media_totals_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."businesses"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "businesses_map_extra_stats" ADD CONSTRAINT "businesses_map_extra_stats_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."businesses"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "businesses_om_gantt_points" ADD CONSTRAINT "businesses_om_gantt_points_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."businesses_om_gantt"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_businesses_v_version_gallery_points" ADD CONSTRAINT "_businesses_v_version_gallery_points_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_businesses_v_version_gallery"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_businesses_v_version_media_totals" ADD CONSTRAINT "_businesses_v_version_media_totals_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_businesses_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_businesses_v_version_map_extra_stats" ADD CONSTRAINT "_businesses_v_version_map_extra_stats_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_businesses_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_businesses_v_version_om_gantt_points" ADD CONSTRAINT "_businesses_v_version_om_gantt_points_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_businesses_v_version_om_gantt"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "businesses_gallery_points_order_idx" ON "businesses_gallery_points" USING btree ("_order");
  CREATE INDEX "businesses_gallery_points_parent_id_idx" ON "businesses_gallery_points" USING btree ("_parent_id");
  CREATE INDEX "businesses_media_totals_order_idx" ON "businesses_media_totals" USING btree ("_order");
  CREATE INDEX "businesses_media_totals_parent_id_idx" ON "businesses_media_totals" USING btree ("_parent_id");
  CREATE INDEX "businesses_map_extra_stats_order_idx" ON "businesses_map_extra_stats" USING btree ("_order");
  CREATE INDEX "businesses_map_extra_stats_parent_id_idx" ON "businesses_map_extra_stats" USING btree ("_parent_id");
  CREATE INDEX "businesses_om_gantt_points_order_idx" ON "businesses_om_gantt_points" USING btree ("_order");
  CREATE INDEX "businesses_om_gantt_points_parent_id_idx" ON "businesses_om_gantt_points" USING btree ("_parent_id");
  CREATE INDEX "_businesses_v_version_gallery_points_order_idx" ON "_businesses_v_version_gallery_points" USING btree ("_order");
  CREATE INDEX "_businesses_v_version_gallery_points_parent_id_idx" ON "_businesses_v_version_gallery_points" USING btree ("_parent_id");
  CREATE INDEX "_businesses_v_version_media_totals_order_idx" ON "_businesses_v_version_media_totals" USING btree ("_order");
  CREATE INDEX "_businesses_v_version_media_totals_parent_id_idx" ON "_businesses_v_version_media_totals" USING btree ("_parent_id");
  CREATE INDEX "_businesses_v_version_map_extra_stats_order_idx" ON "_businesses_v_version_map_extra_stats" USING btree ("_order");
  CREATE INDEX "_businesses_v_version_map_extra_stats_parent_id_idx" ON "_businesses_v_version_map_extra_stats" USING btree ("_parent_id");
  CREATE INDEX "_businesses_v_version_om_gantt_points_order_idx" ON "_businesses_v_version_om_gantt_points" USING btree ("_order");
  CREATE INDEX "_businesses_v_version_om_gantt_points_parent_id_idx" ON "_businesses_v_version_om_gantt_points" USING btree ("_parent_id");`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   DROP TABLE "businesses_gallery_points" CASCADE;
  DROP TABLE "businesses_media_totals" CASCADE;
  DROP TABLE "businesses_map_extra_stats" CASCADE;
  DROP TABLE "businesses_om_gantt_points" CASCADE;
  DROP TABLE "_businesses_v_version_gallery_points" CASCADE;
  DROP TABLE "_businesses_v_version_media_totals" CASCADE;
  DROP TABLE "_businesses_v_version_map_extra_stats" CASCADE;
  DROP TABLE "_businesses_v_version_om_gantt_points" CASCADE;
  ALTER TABLE "businesses_hero_figs" DROP COLUMN "stat";
  ALTER TABLE "businesses_flag_nums" DROP COLUMN "stat";
  ALTER TABLE "businesses_impact" DROP COLUMN "stat";
  ALTER TABLE "businesses_om_gantt" DROP COLUMN "bar_text";
  ALTER TABLE "businesses" DROP COLUMN "copy_story_eyebrow";
  ALTER TABLE "businesses" DROP COLUMN "copy_story_heading";
  ALTER TABLE "businesses" DROP COLUMN "copy_story_lead";
  ALTER TABLE "_businesses_v_version_hero_figs" DROP COLUMN "stat";
  ALTER TABLE "_businesses_v_version_flag_nums" DROP COLUMN "stat";
  ALTER TABLE "_businesses_v_version_impact" DROP COLUMN "stat";
  ALTER TABLE "_businesses_v_version_om_gantt" DROP COLUMN "bar_text";
  ALTER TABLE "_businesses_v" DROP COLUMN "version_copy_story_eyebrow";
  ALTER TABLE "_businesses_v" DROP COLUMN "version_copy_story_heading";
  ALTER TABLE "_businesses_v" DROP COLUMN "version_copy_story_lead";
  DROP TYPE "public"."enum_businesses_media_totals_source";
  DROP TYPE "public"."enum__businesses_v_version_media_totals_source";`)
}
