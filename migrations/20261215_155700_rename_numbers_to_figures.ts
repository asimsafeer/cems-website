import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

/**
 * Renames the array fields called `numbers` (case studies headline numbers, Home "CEMS in numbers")
 * to `figures`. Payload's query builder (drizzle) fails on an array field named `numbers`: every read
 * of the collection or global returned an error. Renames keep any data, so this is safe on a
 * database that already ran phase2_collections.
 */
export async function up({ db }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
  ALTER TABLE "case_studies_numbers" RENAME TO "case_studies_figures";
  ALTER TABLE "case_studies_figures" RENAME CONSTRAINT "case_studies_numbers_parent_id_fk" TO "case_studies_figures_parent_id_fk";
  ALTER TABLE "case_studies_figures" RENAME CONSTRAINT "case_studies_numbers_pkey" TO "case_studies_figures_pkey";
  ALTER INDEX "case_studies_numbers_order_idx" RENAME TO "case_studies_figures_order_idx";
  ALTER INDEX "case_studies_numbers_parent_id_idx" RENAME TO "case_studies_figures_parent_id_idx";
  ALTER TABLE "_case_studies_v_version_numbers" RENAME TO "_case_studies_v_version_figures";
  ALTER TABLE "_case_studies_v_version_figures" RENAME CONSTRAINT "_case_studies_v_version_numbers_parent_id_fk" TO "_case_studies_v_version_figures_parent_id_fk";
  ALTER TABLE "_case_studies_v_version_figures" RENAME CONSTRAINT "_case_studies_v_version_numbers_pkey" TO "_case_studies_v_version_figures_pkey";
  ALTER INDEX "_case_studies_v_version_numbers_order_idx" RENAME TO "_case_studies_v_version_figures_order_idx";
  ALTER INDEX "_case_studies_v_version_numbers_parent_id_idx" RENAME TO "_case_studies_v_version_figures_parent_id_idx";
  ALTER TABLE "home_numbers" RENAME TO "home_figures";
  ALTER TABLE "home_figures" RENAME CONSTRAINT "home_numbers_parent_id_fk" TO "home_figures_parent_id_fk";
  ALTER TABLE "home_figures" RENAME CONSTRAINT "home_numbers_pkey" TO "home_figures_pkey";
  ALTER INDEX "home_numbers_order_idx" RENAME TO "home_figures_order_idx";
  ALTER INDEX "home_numbers_parent_id_idx" RENAME TO "home_figures_parent_id_idx";
  ALTER TABLE "_home_v_version_numbers" RENAME TO "_home_v_version_figures";
  ALTER TABLE "_home_v_version_figures" RENAME CONSTRAINT "_home_v_version_numbers_parent_id_fk" TO "_home_v_version_figures_parent_id_fk";
  ALTER TABLE "_home_v_version_figures" RENAME CONSTRAINT "_home_v_version_numbers_pkey" TO "_home_v_version_figures_pkey";
  ALTER INDEX "_home_v_version_numbers_order_idx" RENAME TO "_home_v_version_figures_order_idx";
  ALTER INDEX "_home_v_version_numbers_parent_id_idx" RENAME TO "_home_v_version_figures_parent_id_idx";`)
}

export async function down({ db }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
  ALTER TABLE "case_studies_figures" RENAME TO "case_studies_numbers";
  ALTER TABLE "case_studies_numbers" RENAME CONSTRAINT "case_studies_figures_parent_id_fk" TO "case_studies_numbers_parent_id_fk";
  ALTER TABLE "case_studies_numbers" RENAME CONSTRAINT "case_studies_figures_pkey" TO "case_studies_numbers_pkey";
  ALTER INDEX "case_studies_figures_order_idx" RENAME TO "case_studies_numbers_order_idx";
  ALTER INDEX "case_studies_figures_parent_id_idx" RENAME TO "case_studies_numbers_parent_id_idx";
  ALTER TABLE "_case_studies_v_version_figures" RENAME TO "_case_studies_v_version_numbers";
  ALTER TABLE "_case_studies_v_version_numbers" RENAME CONSTRAINT "_case_studies_v_version_figures_parent_id_fk" TO "_case_studies_v_version_numbers_parent_id_fk";
  ALTER TABLE "_case_studies_v_version_numbers" RENAME CONSTRAINT "_case_studies_v_version_figures_pkey" TO "_case_studies_v_version_numbers_pkey";
  ALTER INDEX "_case_studies_v_version_figures_order_idx" RENAME TO "_case_studies_v_version_numbers_order_idx";
  ALTER INDEX "_case_studies_v_version_figures_parent_id_idx" RENAME TO "_case_studies_v_version_numbers_parent_id_idx";
  ALTER TABLE "home_figures" RENAME TO "home_numbers";
  ALTER TABLE "home_numbers" RENAME CONSTRAINT "home_figures_parent_id_fk" TO "home_numbers_parent_id_fk";
  ALTER TABLE "home_numbers" RENAME CONSTRAINT "home_figures_pkey" TO "home_numbers_pkey";
  ALTER INDEX "home_figures_order_idx" RENAME TO "home_numbers_order_idx";
  ALTER INDEX "home_figures_parent_id_idx" RENAME TO "home_numbers_parent_id_idx";
  ALTER TABLE "_home_v_version_figures" RENAME TO "_home_v_version_numbers";
  ALTER TABLE "_home_v_version_numbers" RENAME CONSTRAINT "_home_v_version_figures_parent_id_fk" TO "_home_v_version_numbers_parent_id_fk";
  ALTER TABLE "_home_v_version_numbers" RENAME CONSTRAINT "_home_v_version_figures_pkey" TO "_home_v_version_numbers_pkey";
  ALTER INDEX "_home_v_version_figures_order_idx" RENAME TO "_home_v_version_numbers_order_idx";
  ALTER INDEX "_home_v_version_figures_parent_id_idx" RENAME TO "_home_v_version_numbers_parent_id_idx";`)
}
