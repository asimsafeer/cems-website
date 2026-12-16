import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TABLE "businesses_flagship_cards_points" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"text" varchar
  );
  
  CREATE TABLE "businesses_flagship_cards" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"type" varchar,
  	"meta1" varchar,
  	"meta2" varchar,
  	"title" varchar,
  	"figure_value" varchar,
  	"figure_suffix" varchar,
  	"figure_label" varchar,
  	"description" varchar,
  	"project_id" integer
  );
  
  CREATE TABLE "businesses_om_route_info_facts" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"text" varchar
  );
  
  CREATE TABLE "businesses_hotel_included" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"text" varchar
  );
  
  CREATE TABLE "businesses_sections_paragraphs" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"text" varchar
  );
  
  CREATE TABLE "businesses_sections" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"key" varchar,
  	"eyebrow" varchar,
  	"heading" varchar,
  	"lead" varchar
  );
  
  CREATE TABLE "_businesses_v_version_flagship_cards_points" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"text" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_businesses_v_version_flagship_cards" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"type" varchar,
  	"meta1" varchar,
  	"meta2" varchar,
  	"title" varchar,
  	"figure_value" varchar,
  	"figure_suffix" varchar,
  	"figure_label" varchar,
  	"description" varchar,
  	"project_id" integer,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_businesses_v_version_om_route_info_facts" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"text" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_businesses_v_version_hotel_included" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"text" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_businesses_v_version_sections_paragraphs" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"text" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_businesses_v_version_sections" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"key" varchar,
  	"eyebrow" varchar,
  	"heading" varchar,
  	"lead" varchar,
  	"_uuid" varchar
  );
  
  ALTER TABLE "businesses" ADD COLUMN "om_route_info_heading" varchar;
  ALTER TABLE "businesses" ADD COLUMN "om_route_info_subheading" varchar;
  ALTER TABLE "businesses" ADD COLUMN "hotel_address" varchar;
  ALTER TABLE "_businesses_v" ADD COLUMN "version_om_route_info_heading" varchar;
  ALTER TABLE "_businesses_v" ADD COLUMN "version_om_route_info_subheading" varchar;
  ALTER TABLE "_businesses_v" ADD COLUMN "version_hotel_address" varchar;
  ALTER TABLE "milestones" ADD COLUMN "contracts_held" numeric;
  ALTER TABLE "businesses_flagship_cards_points" ADD CONSTRAINT "businesses_flagship_cards_points_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."businesses_flagship_cards"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "businesses_flagship_cards" ADD CONSTRAINT "businesses_flagship_cards_project_id_projects_id_fk" FOREIGN KEY ("project_id") REFERENCES "public"."projects"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "businesses_flagship_cards" ADD CONSTRAINT "businesses_flagship_cards_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."businesses"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "businesses_om_route_info_facts" ADD CONSTRAINT "businesses_om_route_info_facts_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."businesses"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "businesses_hotel_included" ADD CONSTRAINT "businesses_hotel_included_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."businesses"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "businesses_sections_paragraphs" ADD CONSTRAINT "businesses_sections_paragraphs_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."businesses_sections"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "businesses_sections" ADD CONSTRAINT "businesses_sections_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."businesses"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_businesses_v_version_flagship_cards_points" ADD CONSTRAINT "_businesses_v_version_flagship_cards_points_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_businesses_v_version_flagship_cards"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_businesses_v_version_flagship_cards" ADD CONSTRAINT "_businesses_v_version_flagship_cards_project_id_projects_id_fk" FOREIGN KEY ("project_id") REFERENCES "public"."projects"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_businesses_v_version_flagship_cards" ADD CONSTRAINT "_businesses_v_version_flagship_cards_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_businesses_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_businesses_v_version_om_route_info_facts" ADD CONSTRAINT "_businesses_v_version_om_route_info_facts_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_businesses_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_businesses_v_version_hotel_included" ADD CONSTRAINT "_businesses_v_version_hotel_included_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_businesses_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_businesses_v_version_sections_paragraphs" ADD CONSTRAINT "_businesses_v_version_sections_paragraphs_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_businesses_v_version_sections"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_businesses_v_version_sections" ADD CONSTRAINT "_businesses_v_version_sections_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_businesses_v"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "businesses_flagship_cards_points_order_idx" ON "businesses_flagship_cards_points" USING btree ("_order");
  CREATE INDEX "businesses_flagship_cards_points_parent_id_idx" ON "businesses_flagship_cards_points" USING btree ("_parent_id");
  CREATE INDEX "businesses_flagship_cards_order_idx" ON "businesses_flagship_cards" USING btree ("_order");
  CREATE INDEX "businesses_flagship_cards_parent_id_idx" ON "businesses_flagship_cards" USING btree ("_parent_id");
  CREATE INDEX "businesses_flagship_cards_project_idx" ON "businesses_flagship_cards" USING btree ("project_id");
  CREATE INDEX "businesses_om_route_info_facts_order_idx" ON "businesses_om_route_info_facts" USING btree ("_order");
  CREATE INDEX "businesses_om_route_info_facts_parent_id_idx" ON "businesses_om_route_info_facts" USING btree ("_parent_id");
  CREATE INDEX "businesses_hotel_included_order_idx" ON "businesses_hotel_included" USING btree ("_order");
  CREATE INDEX "businesses_hotel_included_parent_id_idx" ON "businesses_hotel_included" USING btree ("_parent_id");
  CREATE INDEX "businesses_sections_paragraphs_order_idx" ON "businesses_sections_paragraphs" USING btree ("_order");
  CREATE INDEX "businesses_sections_paragraphs_parent_id_idx" ON "businesses_sections_paragraphs" USING btree ("_parent_id");
  CREATE INDEX "businesses_sections_order_idx" ON "businesses_sections" USING btree ("_order");
  CREATE INDEX "businesses_sections_parent_id_idx" ON "businesses_sections" USING btree ("_parent_id");
  CREATE INDEX "_businesses_v_version_flagship_cards_points_order_idx" ON "_businesses_v_version_flagship_cards_points" USING btree ("_order");
  CREATE INDEX "_businesses_v_version_flagship_cards_points_parent_id_idx" ON "_businesses_v_version_flagship_cards_points" USING btree ("_parent_id");
  CREATE INDEX "_businesses_v_version_flagship_cards_order_idx" ON "_businesses_v_version_flagship_cards" USING btree ("_order");
  CREATE INDEX "_businesses_v_version_flagship_cards_parent_id_idx" ON "_businesses_v_version_flagship_cards" USING btree ("_parent_id");
  CREATE INDEX "_businesses_v_version_flagship_cards_project_idx" ON "_businesses_v_version_flagship_cards" USING btree ("project_id");
  CREATE INDEX "_businesses_v_version_om_route_info_facts_order_idx" ON "_businesses_v_version_om_route_info_facts" USING btree ("_order");
  CREATE INDEX "_businesses_v_version_om_route_info_facts_parent_id_idx" ON "_businesses_v_version_om_route_info_facts" USING btree ("_parent_id");
  CREATE INDEX "_businesses_v_version_hotel_included_order_idx" ON "_businesses_v_version_hotel_included" USING btree ("_order");
  CREATE INDEX "_businesses_v_version_hotel_included_parent_id_idx" ON "_businesses_v_version_hotel_included" USING btree ("_parent_id");
  CREATE INDEX "_businesses_v_version_sections_paragraphs_order_idx" ON "_businesses_v_version_sections_paragraphs" USING btree ("_order");
  CREATE INDEX "_businesses_v_version_sections_paragraphs_parent_id_idx" ON "_businesses_v_version_sections_paragraphs" USING btree ("_parent_id");
  CREATE INDEX "_businesses_v_version_sections_order_idx" ON "_businesses_v_version_sections" USING btree ("_order");
  CREATE INDEX "_businesses_v_version_sections_parent_id_idx" ON "_businesses_v_version_sections" USING btree ("_parent_id");`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   DROP TABLE "businesses_flagship_cards_points" CASCADE;
  DROP TABLE "businesses_flagship_cards" CASCADE;
  DROP TABLE "businesses_om_route_info_facts" CASCADE;
  DROP TABLE "businesses_hotel_included" CASCADE;
  DROP TABLE "businesses_sections_paragraphs" CASCADE;
  DROP TABLE "businesses_sections" CASCADE;
  DROP TABLE "_businesses_v_version_flagship_cards_points" CASCADE;
  DROP TABLE "_businesses_v_version_flagship_cards" CASCADE;
  DROP TABLE "_businesses_v_version_om_route_info_facts" CASCADE;
  DROP TABLE "_businesses_v_version_hotel_included" CASCADE;
  DROP TABLE "_businesses_v_version_sections_paragraphs" CASCADE;
  DROP TABLE "_businesses_v_version_sections" CASCADE;
  ALTER TABLE "businesses" DROP COLUMN "om_route_info_heading";
  ALTER TABLE "businesses" DROP COLUMN "om_route_info_subheading";
  ALTER TABLE "businesses" DROP COLUMN "hotel_address";
  ALTER TABLE "_businesses_v" DROP COLUMN "version_om_route_info_heading";
  ALTER TABLE "_businesses_v" DROP COLUMN "version_om_route_info_subheading";
  ALTER TABLE "_businesses_v" DROP COLUMN "version_hotel_address";
  ALTER TABLE "milestones" DROP COLUMN "contracts_held";`)
}
