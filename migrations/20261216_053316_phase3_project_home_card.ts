import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TABLE "projects_home_card_facts" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"value" varchar,
  	"label" varchar
  );
  
  CREATE TABLE "_projects_v_version_home_card_facts" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"value" varchar,
  	"label" varchar,
  	"_uuid" varchar
  );
  
  ALTER TABLE "projects" ADD COLUMN "home_card_kicker" varchar;
  ALTER TABLE "projects" ADD COLUMN "home_card_title" varchar;
  ALTER TABLE "projects" ADD COLUMN "home_card_text" varchar;
  ALTER TABLE "projects" ADD COLUMN "home_card_big_stat_value" varchar;
  ALTER TABLE "projects" ADD COLUMN "home_card_big_stat_label" varchar;
  ALTER TABLE "_projects_v" ADD COLUMN "version_home_card_kicker" varchar;
  ALTER TABLE "_projects_v" ADD COLUMN "version_home_card_title" varchar;
  ALTER TABLE "_projects_v" ADD COLUMN "version_home_card_text" varchar;
  ALTER TABLE "_projects_v" ADD COLUMN "version_home_card_big_stat_value" varchar;
  ALTER TABLE "_projects_v" ADD COLUMN "version_home_card_big_stat_label" varchar;
  ALTER TABLE "projects_home_card_facts" ADD CONSTRAINT "projects_home_card_facts_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."projects"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_projects_v_version_home_card_facts" ADD CONSTRAINT "_projects_v_version_home_card_facts_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_projects_v"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "projects_home_card_facts_order_idx" ON "projects_home_card_facts" USING btree ("_order");
  CREATE INDEX "projects_home_card_facts_parent_id_idx" ON "projects_home_card_facts" USING btree ("_parent_id");
  CREATE INDEX "_projects_v_version_home_card_facts_order_idx" ON "_projects_v_version_home_card_facts" USING btree ("_order");
  CREATE INDEX "_projects_v_version_home_card_facts_parent_id_idx" ON "_projects_v_version_home_card_facts" USING btree ("_parent_id");`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   DROP TABLE "projects_home_card_facts" CASCADE;
  DROP TABLE "_projects_v_version_home_card_facts" CASCADE;
  ALTER TABLE "projects" DROP COLUMN "home_card_kicker";
  ALTER TABLE "projects" DROP COLUMN "home_card_title";
  ALTER TABLE "projects" DROP COLUMN "home_card_text";
  ALTER TABLE "projects" DROP COLUMN "home_card_big_stat_value";
  ALTER TABLE "projects" DROP COLUMN "home_card_big_stat_label";
  ALTER TABLE "_projects_v" DROP COLUMN "version_home_card_kicker";
  ALTER TABLE "_projects_v" DROP COLUMN "version_home_card_title";
  ALTER TABLE "_projects_v" DROP COLUMN "version_home_card_text";
  ALTER TABLE "_projects_v" DROP COLUMN "version_home_card_big_stat_value";
  ALTER TABLE "_projects_v" DROP COLUMN "version_home_card_big_stat_label";`)
}
