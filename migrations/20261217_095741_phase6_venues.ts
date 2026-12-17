import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TYPE "public"."enum_rooms_kind" AS ENUM('room', 'hut');
  CREATE TABLE "businesses_sections_images" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"image_id" integer,
  	"caption" varchar
  );
  
  CREATE TABLE "_businesses_v_version_sections_images" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"image_id" integer,
  	"caption" varchar,
  	"_uuid" varchar
  );
  
  ALTER TABLE "businesses" ADD COLUMN "farm_between_eyebrow" varchar;
  ALTER TABLE "businesses" ADD COLUMN "farm_between_heading" varchar;
  ALTER TABLE "businesses" ADD COLUMN "farm_team_note_role" varchar;
  ALTER TABLE "businesses" ADD COLUMN "farm_hero_caption_title" varchar;
  ALTER TABLE "businesses" ADD COLUMN "farm_hero_caption_text" varchar;
  ALTER TABLE "businesses" ADD COLUMN "farm_strip_labels_sheds" varchar;
  ALTER TABLE "businesses" ADD COLUMN "farm_strip_labels_farms" varchar;
  ALTER TABLE "businesses" ADD COLUMN "farm_strip_labels_birds_per_flock" varchar;
  ALTER TABLE "businesses" ADD COLUMN "farm_strip_labels_flocks_per_year" varchar;
  ALTER TABLE "businesses" ADD COLUMN "farm_strip_labels_birds_per_year" varchar;
  ALTER TABLE "businesses" ADD COLUMN "farm_strip_labels_solar" varchar;
  ALTER TABLE "businesses" ADD COLUMN "farm_timeline_today" varchar;
  ALTER TABLE "businesses" ADD COLUMN "farm_cycle_note" varchar;
  ALTER TABLE "businesses" ADD COLUMN "farm_solar_total_note" varchar;
  ALTER TABLE "_businesses_v" ADD COLUMN "version_farm_between_eyebrow" varchar;
  ALTER TABLE "_businesses_v" ADD COLUMN "version_farm_between_heading" varchar;
  ALTER TABLE "_businesses_v" ADD COLUMN "version_farm_team_note_role" varchar;
  ALTER TABLE "_businesses_v" ADD COLUMN "version_farm_hero_caption_title" varchar;
  ALTER TABLE "_businesses_v" ADD COLUMN "version_farm_hero_caption_text" varchar;
  ALTER TABLE "_businesses_v" ADD COLUMN "version_farm_strip_labels_sheds" varchar;
  ALTER TABLE "_businesses_v" ADD COLUMN "version_farm_strip_labels_farms" varchar;
  ALTER TABLE "_businesses_v" ADD COLUMN "version_farm_strip_labels_birds_per_flock" varchar;
  ALTER TABLE "_businesses_v" ADD COLUMN "version_farm_strip_labels_flocks_per_year" varchar;
  ALTER TABLE "_businesses_v" ADD COLUMN "version_farm_strip_labels_birds_per_year" varchar;
  ALTER TABLE "_businesses_v" ADD COLUMN "version_farm_strip_labels_solar" varchar;
  ALTER TABLE "_businesses_v" ADD COLUMN "version_farm_timeline_today" varchar;
  ALTER TABLE "_businesses_v" ADD COLUMN "version_farm_cycle_note" varchar;
  ALTER TABLE "_businesses_v" ADD COLUMN "version_farm_solar_total_note" varchar;
  ALTER TABLE "rooms" ADD COLUMN "kind" "enum_rooms_kind" DEFAULT 'room' NOT NULL;
  ALTER TABLE "farms" ADD COLUMN "milestone" varchar;
  ALTER TABLE "businesses_sections_images" ADD CONSTRAINT "businesses_sections_images_image_id_media_id_fk" FOREIGN KEY ("image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "businesses_sections_images" ADD CONSTRAINT "businesses_sections_images_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."businesses_sections"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_businesses_v_version_sections_images" ADD CONSTRAINT "_businesses_v_version_sections_images_image_id_media_id_fk" FOREIGN KEY ("image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_businesses_v_version_sections_images" ADD CONSTRAINT "_businesses_v_version_sections_images_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_businesses_v_version_sections"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "businesses_sections_images_order_idx" ON "businesses_sections_images" USING btree ("_order");
  CREATE INDEX "businesses_sections_images_parent_id_idx" ON "businesses_sections_images" USING btree ("_parent_id");
  CREATE INDEX "businesses_sections_images_image_idx" ON "businesses_sections_images" USING btree ("image_id");
  CREATE INDEX "_businesses_v_version_sections_images_order_idx" ON "_businesses_v_version_sections_images" USING btree ("_order");
  CREATE INDEX "_businesses_v_version_sections_images_parent_id_idx" ON "_businesses_v_version_sections_images" USING btree ("_parent_id");
  CREATE INDEX "_businesses_v_version_sections_images_image_idx" ON "_businesses_v_version_sections_images" USING btree ("image_id");`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   DROP TABLE "businesses_sections_images" CASCADE;
  DROP TABLE "_businesses_v_version_sections_images" CASCADE;
  ALTER TABLE "businesses" DROP COLUMN "farm_between_eyebrow";
  ALTER TABLE "businesses" DROP COLUMN "farm_between_heading";
  ALTER TABLE "businesses" DROP COLUMN "farm_team_note_role";
  ALTER TABLE "businesses" DROP COLUMN "farm_hero_caption_title";
  ALTER TABLE "businesses" DROP COLUMN "farm_hero_caption_text";
  ALTER TABLE "businesses" DROP COLUMN "farm_strip_labels_sheds";
  ALTER TABLE "businesses" DROP COLUMN "farm_strip_labels_farms";
  ALTER TABLE "businesses" DROP COLUMN "farm_strip_labels_birds_per_flock";
  ALTER TABLE "businesses" DROP COLUMN "farm_strip_labels_flocks_per_year";
  ALTER TABLE "businesses" DROP COLUMN "farm_strip_labels_birds_per_year";
  ALTER TABLE "businesses" DROP COLUMN "farm_strip_labels_solar";
  ALTER TABLE "businesses" DROP COLUMN "farm_timeline_today";
  ALTER TABLE "businesses" DROP COLUMN "farm_cycle_note";
  ALTER TABLE "businesses" DROP COLUMN "farm_solar_total_note";
  ALTER TABLE "_businesses_v" DROP COLUMN "version_farm_between_eyebrow";
  ALTER TABLE "_businesses_v" DROP COLUMN "version_farm_between_heading";
  ALTER TABLE "_businesses_v" DROP COLUMN "version_farm_team_note_role";
  ALTER TABLE "_businesses_v" DROP COLUMN "version_farm_hero_caption_title";
  ALTER TABLE "_businesses_v" DROP COLUMN "version_farm_hero_caption_text";
  ALTER TABLE "_businesses_v" DROP COLUMN "version_farm_strip_labels_sheds";
  ALTER TABLE "_businesses_v" DROP COLUMN "version_farm_strip_labels_farms";
  ALTER TABLE "_businesses_v" DROP COLUMN "version_farm_strip_labels_birds_per_flock";
  ALTER TABLE "_businesses_v" DROP COLUMN "version_farm_strip_labels_flocks_per_year";
  ALTER TABLE "_businesses_v" DROP COLUMN "version_farm_strip_labels_birds_per_year";
  ALTER TABLE "_businesses_v" DROP COLUMN "version_farm_strip_labels_solar";
  ALTER TABLE "_businesses_v" DROP COLUMN "version_farm_timeline_today";
  ALTER TABLE "_businesses_v" DROP COLUMN "version_farm_cycle_note";
  ALTER TABLE "_businesses_v" DROP COLUMN "version_farm_solar_total_note";
  ALTER TABLE "rooms" DROP COLUMN "kind";
  ALTER TABLE "farms" DROP COLUMN "milestone";
  DROP TYPE "public"."enum_rooms_kind";`)
}
