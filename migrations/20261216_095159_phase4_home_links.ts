import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "home_ventures_items" ADD COLUMN "title" varchar;
  ALTER TABLE "home" ADD COLUMN "projects_button_label" varchar;
  ALTER TABLE "home" ADD COLUMN "projects_button_href" varchar;
  ALTER TABLE "_home_v_version_ventures_items" ADD COLUMN "title" varchar;
  ALTER TABLE "_home_v" ADD COLUMN "version_projects_button_label" varchar;
  ALTER TABLE "_home_v" ADD COLUMN "version_projects_button_href" varchar;`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "home_ventures_items" DROP COLUMN "title";
  ALTER TABLE "home" DROP COLUMN "projects_button_label";
  ALTER TABLE "home" DROP COLUMN "projects_button_href";
  ALTER TABLE "_home_v_version_ventures_items" DROP COLUMN "title";
  ALTER TABLE "_home_v" DROP COLUMN "version_projects_button_label";
  ALTER TABLE "_home_v" DROP COLUMN "version_projects_button_href";`)
}
