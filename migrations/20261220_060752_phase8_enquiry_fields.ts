import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TYPE "public"."enum_enquiries_notification_status" AS ENUM('pending', 'sent', 'failed');
  CREATE TYPE "public"."enum_enquiries_auto_reply_status" AS ENUM('pending', 'sent', 'failed');
  ALTER TABLE "enquiries" ADD COLUMN "reference" varchar NOT NULL;
  ALTER TABLE "enquiries" ADD COLUMN "fingerprint" varchar;
  ALTER TABLE "enquiries" ADD COLUMN "hotel_package" varchar;
  ALTER TABLE "enquiries" ADD COLUMN "consent_text" varchar;
  ALTER TABLE "enquiries" ADD COLUMN "notification_status" "enum_enquiries_notification_status" DEFAULT 'pending';
  ALTER TABLE "enquiries" ADD COLUMN "notification_to" varchar;
  ALTER TABLE "enquiries" ADD COLUMN "notification_sent_at" timestamp(3) with time zone;
  ALTER TABLE "enquiries" ADD COLUMN "notification_error" varchar;
  ALTER TABLE "enquiries" ADD COLUMN "auto_reply_status" "enum_enquiries_auto_reply_status" DEFAULT 'pending';
  ALTER TABLE "enquiries" ADD COLUMN "auto_reply_to" varchar;
  ALTER TABLE "enquiries" ADD COLUMN "auto_reply_sent_at" timestamp(3) with time zone;
  ALTER TABLE "enquiries" ADD COLUMN "auto_reply_error" varchar;
  ALTER TABLE "enquiries" ADD COLUMN "attempts" numeric DEFAULT 0;
  CREATE UNIQUE INDEX "enquiries_reference_idx" ON "enquiries" USING btree ("reference");
  CREATE INDEX "enquiries_fingerprint_idx" ON "enquiries" USING btree ("fingerprint");`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   DROP INDEX "enquiries_reference_idx";
  DROP INDEX "enquiries_fingerprint_idx";
  ALTER TABLE "enquiries" DROP COLUMN "reference";
  ALTER TABLE "enquiries" DROP COLUMN "fingerprint";
  ALTER TABLE "enquiries" DROP COLUMN "hotel_package";
  ALTER TABLE "enquiries" DROP COLUMN "consent_text";
  ALTER TABLE "enquiries" DROP COLUMN "notification_status";
  ALTER TABLE "enquiries" DROP COLUMN "notification_to";
  ALTER TABLE "enquiries" DROP COLUMN "notification_sent_at";
  ALTER TABLE "enquiries" DROP COLUMN "notification_error";
  ALTER TABLE "enquiries" DROP COLUMN "auto_reply_status";
  ALTER TABLE "enquiries" DROP COLUMN "auto_reply_to";
  ALTER TABLE "enquiries" DROP COLUMN "auto_reply_sent_at";
  ALTER TABLE "enquiries" DROP COLUMN "auto_reply_error";
  ALTER TABLE "enquiries" DROP COLUMN "attempts";
  DROP TYPE "public"."enum_enquiries_notification_status";
  DROP TYPE "public"."enum_enquiries_auto_reply_status";`)
}
