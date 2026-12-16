import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "people" ADD COLUMN "bio" varchar;
  ALTER TABLE "_people_v" ADD COLUMN "version_bio" varchar;
  ALTER TABLE "milestones" ADD COLUMN "tag" varchar;
  ALTER TABLE "locations" ADD COLUMN "outreach" boolean DEFAULT false;`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "people" DROP COLUMN "bio";
  ALTER TABLE "_people_v" DROP COLUMN "version_bio";
  ALTER TABLE "milestones" DROP COLUMN "tag";
  ALTER TABLE "locations" DROP COLUMN "outreach";`)
}
