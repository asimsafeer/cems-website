import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TABLE "home_ventures_items" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"business_id" integer,
  	"text" varchar
  );
  
  CREATE TABLE "_home_v_version_ventures_items" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"business_id" integer,
  	"text" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "about_who_paragraphs" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"text" varchar
  );
  
  CREATE TABLE "_about_v_version_who_paragraphs" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"text" varchar,
  	"_uuid" varchar
  );
  
  ALTER TABLE "projects" ADD COLUMN "home_card_order" numeric DEFAULT 100;
  ALTER TABLE "_projects_v" ADD COLUMN "version_home_card_order" numeric DEFAULT 100;
  ALTER TABLE "home" ADD COLUMN "hero_title_accent" varchar;
  ALTER TABLE "_home_v" ADD COLUMN "version_hero_title_accent" varchar;
  ALTER TABLE "about" ADD COLUMN "hero_title_accent" varchar;
  ALTER TABLE "about" ADD COLUMN "who_intro" varchar;
  ALTER TABLE "about" ADD COLUMN "who_vision_heading" varchar;
  ALTER TABLE "about" ADD COLUMN "who_mission_intro" varchar;
  ALTER TABLE "_about_v" ADD COLUMN "version_hero_title_accent" varchar;
  ALTER TABLE "_about_v" ADD COLUMN "version_who_intro" varchar;
  ALTER TABLE "_about_v" ADD COLUMN "version_who_vision_heading" varchar;
  ALTER TABLE "_about_v" ADD COLUMN "version_who_mission_intro" varchar;
  ALTER TABLE "team_page" ADD COLUMN "hero_title_accent" varchar;
  ALTER TABLE "_team_page_v" ADD COLUMN "version_hero_title_accent" varchar;
  ALTER TABLE "contact_page" ADD COLUMN "hero_title_accent" varchar;
  ALTER TABLE "_contact_page_v" ADD COLUMN "version_hero_title_accent" varchar;
  ALTER TABLE "projects_page" ADD COLUMN "hero_title_accent" varchar;
  ALTER TABLE "_projects_page_v" ADD COLUMN "version_hero_title_accent" varchar;
  ALTER TABLE "careers_page" ADD COLUMN "hero_title_accent" varchar;
  ALTER TABLE "_careers_page_v" ADD COLUMN "version_hero_title_accent" varchar;
  ALTER TABLE "home_ventures_items" ADD CONSTRAINT "home_ventures_items_business_id_businesses_id_fk" FOREIGN KEY ("business_id") REFERENCES "public"."businesses"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "home_ventures_items" ADD CONSTRAINT "home_ventures_items_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."home"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_home_v_version_ventures_items" ADD CONSTRAINT "_home_v_version_ventures_items_business_id_businesses_id_fk" FOREIGN KEY ("business_id") REFERENCES "public"."businesses"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_home_v_version_ventures_items" ADD CONSTRAINT "_home_v_version_ventures_items_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_home_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "about_who_paragraphs" ADD CONSTRAINT "about_who_paragraphs_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."about"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_about_v_version_who_paragraphs" ADD CONSTRAINT "_about_v_version_who_paragraphs_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_about_v"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "home_ventures_items_order_idx" ON "home_ventures_items" USING btree ("_order");
  CREATE INDEX "home_ventures_items_parent_id_idx" ON "home_ventures_items" USING btree ("_parent_id");
  CREATE INDEX "home_ventures_items_business_idx" ON "home_ventures_items" USING btree ("business_id");
  CREATE INDEX "_home_v_version_ventures_items_order_idx" ON "_home_v_version_ventures_items" USING btree ("_order");
  CREATE INDEX "_home_v_version_ventures_items_parent_id_idx" ON "_home_v_version_ventures_items" USING btree ("_parent_id");
  CREATE INDEX "_home_v_version_ventures_items_business_idx" ON "_home_v_version_ventures_items" USING btree ("business_id");
  CREATE INDEX "about_who_paragraphs_order_idx" ON "about_who_paragraphs" USING btree ("_order");
  CREATE INDEX "about_who_paragraphs_parent_id_idx" ON "about_who_paragraphs" USING btree ("_parent_id");
  CREATE INDEX "_about_v_version_who_paragraphs_order_idx" ON "_about_v_version_who_paragraphs" USING btree ("_order");
  CREATE INDEX "_about_v_version_who_paragraphs_parent_id_idx" ON "_about_v_version_who_paragraphs" USING btree ("_parent_id");`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   DROP TABLE "home_ventures_items" CASCADE;
  DROP TABLE "_home_v_version_ventures_items" CASCADE;
  DROP TABLE "about_who_paragraphs" CASCADE;
  DROP TABLE "_about_v_version_who_paragraphs" CASCADE;
  ALTER TABLE "projects" DROP COLUMN "home_card_order";
  ALTER TABLE "_projects_v" DROP COLUMN "version_home_card_order";
  ALTER TABLE "home" DROP COLUMN "hero_title_accent";
  ALTER TABLE "_home_v" DROP COLUMN "version_hero_title_accent";
  ALTER TABLE "about" DROP COLUMN "hero_title_accent";
  ALTER TABLE "about" DROP COLUMN "who_intro";
  ALTER TABLE "about" DROP COLUMN "who_vision_heading";
  ALTER TABLE "about" DROP COLUMN "who_mission_intro";
  ALTER TABLE "_about_v" DROP COLUMN "version_hero_title_accent";
  ALTER TABLE "_about_v" DROP COLUMN "version_who_intro";
  ALTER TABLE "_about_v" DROP COLUMN "version_who_vision_heading";
  ALTER TABLE "_about_v" DROP COLUMN "version_who_mission_intro";
  ALTER TABLE "team_page" DROP COLUMN "hero_title_accent";
  ALTER TABLE "_team_page_v" DROP COLUMN "version_hero_title_accent";
  ALTER TABLE "contact_page" DROP COLUMN "hero_title_accent";
  ALTER TABLE "_contact_page_v" DROP COLUMN "version_hero_title_accent";
  ALTER TABLE "projects_page" DROP COLUMN "hero_title_accent";
  ALTER TABLE "_projects_page_v" DROP COLUMN "version_hero_title_accent";
  ALTER TABLE "careers_page" DROP COLUMN "hero_title_accent";
  ALTER TABLE "_careers_page_v" DROP COLUMN "version_hero_title_accent";`)
}
