import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "businesses" ADD COLUMN "copy_overview_nav_label" varchar;
  ALTER TABLE "businesses" ADD COLUMN "copy_services_nav_label" varchar;
  ALTER TABLE "businesses" ADD COLUMN "copy_approach_nav_label" varchar;
  ALTER TABLE "businesses" ADD COLUMN "copy_flagship_nav_label" varchar;
  ALTER TABLE "businesses" ADD COLUMN "copy_media_nav_label" varchar;
  ALTER TABLE "businesses" ADD COLUMN "copy_map_nav_label" varchar;
  ALTER TABLE "businesses" ADD COLUMN "copy_journey_nav_label" varchar;
  ALTER TABLE "businesses" ADD COLUMN "copy_impact_nav_label" varchar;
  ALTER TABLE "businesses" ADD COLUMN "copy_team_nav_label" varchar;
  ALTER TABLE "businesses" ADD COLUMN "copy_others_nav_label" varchar;
  ALTER TABLE "businesses" ADD COLUMN "copy_story_nav_label" varchar;
  ALTER TABLE "_businesses_v" ADD COLUMN "version_copy_overview_nav_label" varchar;
  ALTER TABLE "_businesses_v" ADD COLUMN "version_copy_services_nav_label" varchar;
  ALTER TABLE "_businesses_v" ADD COLUMN "version_copy_approach_nav_label" varchar;
  ALTER TABLE "_businesses_v" ADD COLUMN "version_copy_flagship_nav_label" varchar;
  ALTER TABLE "_businesses_v" ADD COLUMN "version_copy_media_nav_label" varchar;
  ALTER TABLE "_businesses_v" ADD COLUMN "version_copy_map_nav_label" varchar;
  ALTER TABLE "_businesses_v" ADD COLUMN "version_copy_journey_nav_label" varchar;
  ALTER TABLE "_businesses_v" ADD COLUMN "version_copy_impact_nav_label" varchar;
  ALTER TABLE "_businesses_v" ADD COLUMN "version_copy_team_nav_label" varchar;
  ALTER TABLE "_businesses_v" ADD COLUMN "version_copy_others_nav_label" varchar;
  ALTER TABLE "_businesses_v" ADD COLUMN "version_copy_story_nav_label" varchar;`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "businesses" DROP COLUMN "copy_overview_nav_label";
  ALTER TABLE "businesses" DROP COLUMN "copy_services_nav_label";
  ALTER TABLE "businesses" DROP COLUMN "copy_approach_nav_label";
  ALTER TABLE "businesses" DROP COLUMN "copy_flagship_nav_label";
  ALTER TABLE "businesses" DROP COLUMN "copy_media_nav_label";
  ALTER TABLE "businesses" DROP COLUMN "copy_map_nav_label";
  ALTER TABLE "businesses" DROP COLUMN "copy_journey_nav_label";
  ALTER TABLE "businesses" DROP COLUMN "copy_impact_nav_label";
  ALTER TABLE "businesses" DROP COLUMN "copy_team_nav_label";
  ALTER TABLE "businesses" DROP COLUMN "copy_others_nav_label";
  ALTER TABLE "businesses" DROP COLUMN "copy_story_nav_label";
  ALTER TABLE "_businesses_v" DROP COLUMN "version_copy_overview_nav_label";
  ALTER TABLE "_businesses_v" DROP COLUMN "version_copy_services_nav_label";
  ALTER TABLE "_businesses_v" DROP COLUMN "version_copy_approach_nav_label";
  ALTER TABLE "_businesses_v" DROP COLUMN "version_copy_flagship_nav_label";
  ALTER TABLE "_businesses_v" DROP COLUMN "version_copy_media_nav_label";
  ALTER TABLE "_businesses_v" DROP COLUMN "version_copy_map_nav_label";
  ALTER TABLE "_businesses_v" DROP COLUMN "version_copy_journey_nav_label";
  ALTER TABLE "_businesses_v" DROP COLUMN "version_copy_impact_nav_label";
  ALTER TABLE "_businesses_v" DROP COLUMN "version_copy_team_nav_label";
  ALTER TABLE "_businesses_v" DROP COLUMN "version_copy_others_nav_label";
  ALTER TABLE "_businesses_v" DROP COLUMN "version_copy_story_nav_label";`)
}
