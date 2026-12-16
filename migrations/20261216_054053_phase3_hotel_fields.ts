import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TYPE "public"."enum_packages_icon" AS ENUM('water', 'bell', 'lift', 'park', 'heat', 'laundry', 'sun', 'wifi', 'cup', 'hut', 'tree', 'mount', 'brief', 'map', 'school', 'heart');
  CREATE TABLE "experiences_points" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"text" varchar NOT NULL
  );
  
  ALTER TABLE "experiences" ADD COLUMN "heading" varchar;
  ALTER TABLE "packages" ADD COLUMN "icon" "enum_packages_icon";
  ALTER TABLE "experiences_points" ADD CONSTRAINT "experiences_points_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."experiences"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "experiences_points_order_idx" ON "experiences_points" USING btree ("_order");
  CREATE INDEX "experiences_points_parent_id_idx" ON "experiences_points" USING btree ("_parent_id");`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   DROP TABLE "experiences_points" CASCADE;
  ALTER TABLE "experiences" DROP COLUMN "heading";
  ALTER TABLE "packages" DROP COLUMN "icon";
  DROP TYPE "public"."enum_packages_icon";`)
}
