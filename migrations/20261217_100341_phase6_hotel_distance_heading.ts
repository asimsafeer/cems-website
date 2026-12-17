import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "businesses" ADD COLUMN "hotel_distance_heading" varchar;
  ALTER TABLE "_businesses_v" ADD COLUMN "version_hotel_distance_heading" varchar;`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "businesses" DROP COLUMN "hotel_distance_heading";
  ALTER TABLE "_businesses_v" DROP COLUMN "version_hotel_distance_heading";`)
}
