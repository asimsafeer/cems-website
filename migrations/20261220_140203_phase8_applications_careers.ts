import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "applications" ADD COLUMN "reference" varchar NOT NULL;
  ALTER TABLE "applications" ADD COLUMN "fingerprint" varchar;
  ALTER TABLE "applications" ADD COLUMN "delivery_notification_sent" boolean;
  ALTER TABLE "applications" ADD COLUMN "delivery_auto_reply_sent" boolean;
  ALTER TABLE "applications" ADD COLUMN "delivery_attempts" numeric DEFAULT 0;
  ALTER TABLE "site_settings" ADD COLUMN "hr_email" varchar;
  ALTER TABLE "careers_page" ADD COLUMN "success_message" varchar;
  ALTER TABLE "careers_page" ADD COLUMN "error_message" varchar;
  ALTER TABLE "careers_page" ADD COLUMN "auto_reply_wording" varchar;
  ALTER TABLE "_careers_page_v" ADD COLUMN "version_success_message" varchar;
  ALTER TABLE "_careers_page_v" ADD COLUMN "version_error_message" varchar;
  ALTER TABLE "_careers_page_v" ADD COLUMN "version_auto_reply_wording" varchar;
  CREATE UNIQUE INDEX "applications_reference_idx" ON "applications" USING btree ("reference");
  CREATE INDEX "applications_fingerprint_idx" ON "applications" USING btree ("fingerprint");`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   DROP INDEX "applications_reference_idx";
  DROP INDEX "applications_fingerprint_idx";
  ALTER TABLE "applications" DROP COLUMN "reference";
  ALTER TABLE "applications" DROP COLUMN "fingerprint";
  ALTER TABLE "applications" DROP COLUMN "delivery_notification_sent";
  ALTER TABLE "applications" DROP COLUMN "delivery_auto_reply_sent";
  ALTER TABLE "applications" DROP COLUMN "delivery_attempts";
  ALTER TABLE "site_settings" DROP COLUMN "hr_email";
  ALTER TABLE "careers_page" DROP COLUMN "success_message";
  ALTER TABLE "careers_page" DROP COLUMN "error_message";
  ALTER TABLE "careers_page" DROP COLUMN "auto_reply_wording";
  ALTER TABLE "_careers_page_v" DROP COLUMN "version_success_message";
  ALTER TABLE "_careers_page_v" DROP COLUMN "version_error_message";
  ALTER TABLE "_careers_page_v" DROP COLUMN "version_auto_reply_wording";`)
}
