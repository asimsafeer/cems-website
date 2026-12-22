import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   ALTER TYPE "public"."enum_payload_jobs_log_task_slug" ADD VALUE 'sendSubmissionEmails' BEFORE 'schedulePublish';
  ALTER TYPE "public"."enum_payload_jobs_log_task_slug" ADD VALUE 'purgeOldSubmissions' BEFORE 'schedulePublish';
  ALTER TYPE "public"."enum_payload_jobs_task_slug" ADD VALUE 'sendSubmissionEmails' BEFORE 'schedulePublish';
  ALTER TYPE "public"."enum_payload_jobs_task_slug" ADD VALUE 'purgeOldSubmissions' BEFORE 'schedulePublish';
  CREATE TABLE "rate_limits" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"key" varchar NOT NULL,
  	"count" numeric DEFAULT 0 NOT NULL,
  	"expires_at" timestamp(3) with time zone NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "payload_jobs_stats" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"stats" jsonb,
  	"updated_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone
  );
  
  ALTER TABLE "payload_jobs" ADD COLUMN "meta" jsonb;
  ALTER TABLE "payload_locked_documents_rels" ADD COLUMN "rate_limits_id" integer;
  ALTER TABLE "site_settings" ADD COLUMN "admin_alert_email" varchar;
  ALTER TABLE "site_settings" ADD COLUMN "retention_months" numeric DEFAULT 24;
  ALTER TABLE "contact_page_guidance" ADD COLUMN "subject" varchar;
  ALTER TABLE "contact_page_guidance" ADD COLUMN "message_placeholder" varchar;
  ALTER TABLE "contact_page" ADD COLUMN "auto_reply_wording" varchar;
  ALTER TABLE "_contact_page_v_version_guidance" ADD COLUMN "subject" varchar;
  ALTER TABLE "_contact_page_v_version_guidance" ADD COLUMN "message_placeholder" varchar;
  ALTER TABLE "_contact_page_v" ADD COLUMN "version_auto_reply_wording" varchar;
  CREATE UNIQUE INDEX "rate_limits_key_idx" ON "rate_limits" USING btree ("key");
  CREATE INDEX "rate_limits_expires_at_idx" ON "rate_limits" USING btree ("expires_at");
  CREATE INDEX "rate_limits_updated_at_idx" ON "rate_limits" USING btree ("updated_at");
  CREATE INDEX "rate_limits_created_at_idx" ON "rate_limits" USING btree ("created_at");
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_rate_limits_fk" FOREIGN KEY ("rate_limits_id") REFERENCES "public"."rate_limits"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "payload_locked_documents_rels_rate_limits_id_idx" ON "payload_locked_documents_rels" USING btree ("rate_limits_id");
  ALTER TABLE "enquiries" DROP COLUMN "delivery_state";
  ALTER TABLE "enquiries" DROP COLUMN "delivery_attempts";
  ALTER TABLE "enquiries" DROP COLUMN "delivery_last_error";
  ALTER TABLE "enquiries" DROP COLUMN "delivery_sent_at";
  DROP TYPE "public"."enum_enquiries_delivery_state";`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   CREATE TYPE "public"."enum_enquiries_delivery_state" AS ENUM('pending', 'sent', 'failed');
  ALTER TABLE "rate_limits" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "payload_jobs_stats" DISABLE ROW LEVEL SECURITY;
  DROP TABLE "rate_limits" CASCADE;
  DROP TABLE "payload_jobs_stats" CASCADE;
  ALTER TABLE "payload_locked_documents_rels" DROP CONSTRAINT "payload_locked_documents_rels_rate_limits_fk";
  
  ALTER TABLE "payload_jobs_log" ALTER COLUMN "task_slug" SET DATA TYPE text;
  DROP TYPE "public"."enum_payload_jobs_log_task_slug";
  CREATE TYPE "public"."enum_payload_jobs_log_task_slug" AS ENUM('inline', 'schedulePublish');
  ALTER TABLE "payload_jobs_log" ALTER COLUMN "task_slug" SET DATA TYPE "public"."enum_payload_jobs_log_task_slug" USING "task_slug"::"public"."enum_payload_jobs_log_task_slug";
  ALTER TABLE "payload_jobs" ALTER COLUMN "task_slug" SET DATA TYPE text;
  DROP TYPE "public"."enum_payload_jobs_task_slug";
  CREATE TYPE "public"."enum_payload_jobs_task_slug" AS ENUM('inline', 'schedulePublish');
  ALTER TABLE "payload_jobs" ALTER COLUMN "task_slug" SET DATA TYPE "public"."enum_payload_jobs_task_slug" USING "task_slug"::"public"."enum_payload_jobs_task_slug";
  DROP INDEX "payload_locked_documents_rels_rate_limits_id_idx";
  ALTER TABLE "enquiries" ADD COLUMN "delivery_state" "enum_enquiries_delivery_state" DEFAULT 'pending';
  ALTER TABLE "enquiries" ADD COLUMN "delivery_attempts" numeric DEFAULT 0;
  ALTER TABLE "enquiries" ADD COLUMN "delivery_last_error" varchar;
  ALTER TABLE "enquiries" ADD COLUMN "delivery_sent_at" timestamp(3) with time zone;
  ALTER TABLE "payload_jobs" DROP COLUMN "meta";
  ALTER TABLE "payload_locked_documents_rels" DROP COLUMN "rate_limits_id";
  ALTER TABLE "site_settings" DROP COLUMN "admin_alert_email";
  ALTER TABLE "site_settings" DROP COLUMN "retention_months";
  ALTER TABLE "contact_page_guidance" DROP COLUMN "subject";
  ALTER TABLE "contact_page_guidance" DROP COLUMN "message_placeholder";
  ALTER TABLE "contact_page" DROP COLUMN "auto_reply_wording";
  ALTER TABLE "_contact_page_v_version_guidance" DROP COLUMN "subject";
  ALTER TABLE "_contact_page_v_version_guidance" DROP COLUMN "message_placeholder";
  ALTER TABLE "_contact_page_v" DROP COLUMN "version_auto_reply_wording";`)
}
