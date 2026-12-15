import { navigationDefaults, siteSettingsDefaults } from '../src/lib/siteDefaults'
import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TYPE "public"."enum_site_settings_socials_platform" AS ENUM('linkedin', 'facebook', 'instagram');
  CREATE TYPE "public"."enum_navigation_business_menu_logo_key" AS ENUM('energy', 'mep', 'om', 'hospitality', 'poultry');
  CREATE TABLE "site_settings_socials" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"platform" "enum_site_settings_socials_platform" NOT NULL,
  	"url" varchar NOT NULL
  );
  
  CREATE TABLE "site_settings" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"company_name" varchar DEFAULT 'Creative Engineering & Management Services (CEMS)' NOT NULL,
  	"short_name" varchar DEFAULT 'CEMS' NOT NULL,
  	"address_lines" varchar DEFAULT 'Tasneem Plaza, 7th floor, Office 7/3
  Fakhr-e-Alam Road, Peshawar Cantt' NOT NULL,
  	"email" varchar DEFAULT 'connect@cemsglobal.org' NOT NULL,
  	"phone_display" varchar DEFAULT '091 7086780' NOT NULL,
  	"phone_href" varchar DEFAULT '+92917086780' NOT NULL,
  	"location_line" varchar DEFAULT 'Peshawar, Pakistan' NOT NULL,
  	"florid_title" varchar DEFAULT 'Florid Hotel Kalam' NOT NULL,
  	"florid_page_label" varchar DEFAULT 'Visit the hotel page' NOT NULL,
  	"florid_page_href" varchar DEFAULT '/businesses/hospitality' NOT NULL,
  	"florid_website_label" varchar DEFAULT 'floridhotels.com' NOT NULL,
  	"florid_website_url" varchar DEFAULT 'https://www.floridhotels.com' NOT NULL,
  	"florid_phone_display" varchar DEFAULT '0315 2006466' NOT NULL,
  	"florid_phone_href" varchar DEFAULT '+923152006466' NOT NULL,
  	"florid_email" varchar DEFAULT 'inquiries@floridhotels.com' NOT NULL,
  	"updated_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone
  );
  
  CREATE TABLE "navigation_leading_links" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"label" varchar NOT NULL,
  	"href" varchar NOT NULL
  );
  
  CREATE TABLE "navigation_business_menu" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"label" varchar NOT NULL,
  	"href" varchar NOT NULL,
  	"logo_key" "enum_navigation_business_menu_logo_key" NOT NULL,
  	"subtitle" varchar NOT NULL
  );
  
  CREATE TABLE "navigation_trailing_links" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"label" varchar NOT NULL,
  	"href" varchar NOT NULL
  );
  
  CREATE TABLE "navigation_footer_company_links" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"label" varchar NOT NULL,
  	"href" varchar NOT NULL
  );
  
  CREATE TABLE "navigation" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"businesses_label" varchar DEFAULT 'Businesses' NOT NULL,
  	"cta_label" varchar DEFAULT 'Start a project' NOT NULL,
  	"cta_href" varchar DEFAULT '/contact#enquiry' NOT NULL,
  	"updated_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone
  );
  
  ALTER TABLE "site_settings_socials" ADD CONSTRAINT "site_settings_socials_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."site_settings"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "navigation_leading_links" ADD CONSTRAINT "navigation_leading_links_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."navigation"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "navigation_business_menu" ADD CONSTRAINT "navigation_business_menu_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."navigation"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "navigation_trailing_links" ADD CONSTRAINT "navigation_trailing_links_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."navigation"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "navigation_footer_company_links" ADD CONSTRAINT "navigation_footer_company_links_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."navigation"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "site_settings_socials_order_idx" ON "site_settings_socials" USING btree ("_order");
  CREATE INDEX "site_settings_socials_parent_id_idx" ON "site_settings_socials" USING btree ("_parent_id");
  CREATE INDEX "navigation_leading_links_order_idx" ON "navigation_leading_links" USING btree ("_order");
  CREATE INDEX "navigation_leading_links_parent_id_idx" ON "navigation_leading_links" USING btree ("_parent_id");
  CREATE INDEX "navigation_business_menu_order_idx" ON "navigation_business_menu" USING btree ("_order");
  CREATE INDEX "navigation_business_menu_parent_id_idx" ON "navigation_business_menu" USING btree ("_parent_id");
  CREATE INDEX "navigation_trailing_links_order_idx" ON "navigation_trailing_links" USING btree ("_order");
  CREATE INDEX "navigation_trailing_links_parent_id_idx" ON "navigation_trailing_links" USING btree ("_parent_id");
  CREATE INDEX "navigation_footer_company_links_order_idx" ON "navigation_footer_company_links" USING btree ("_order");
  CREATE INDEX "navigation_footer_company_links_parent_id_idx" ON "navigation_footer_company_links" USING btree ("_parent_id");`)

  // Seed the two globals with the prototype's real values so every environment starts populated.
  // Plain SQL on purpose: a migration must not depend on the current Payload config, which changes
  // in later phases (the Local API would then write columns that do not exist yet on a fresh database).
  // (address_lines is set explicitly: the column DEFAULT above carries the template literal's indentation.)
  const rowId = () => sql`substr(md5(random()::text || clock_timestamp()::text), 1, 24)`

  const settings = await db.execute(sql`
    INSERT INTO "site_settings" ("address_lines", "updated_at", "created_at")
    VALUES (${siteSettingsDefaults.addressLines}, now(), now()) RETURNING "id"`)
  const settingsId = (settings.rows[0] as { id: number }).id
  for (const [index, social] of siteSettingsDefaults.socials.entries()) {
    await db.execute(sql`
      INSERT INTO "site_settings_socials" ("_order", "_parent_id", "id", "platform", "url")
      VALUES (${index + 1}, ${settingsId}, ${rowId()}, ${social.platform}, ${social.url})`)
  }

  const navigation = await db.execute(sql`
    INSERT INTO "navigation" ("updated_at", "created_at") VALUES (now(), now()) RETURNING "id"`)
  const navId = (navigation.rows[0] as { id: number }).id
  const linkTables = [
    ['navigation_leading_links', navigationDefaults.leadingLinks],
    ['navigation_trailing_links', navigationDefaults.trailingLinks],
    ['navigation_footer_company_links', navigationDefaults.footerCompanyLinks],
  ] as const
  for (const [table, links] of linkTables) {
    for (const [index, link] of links.entries()) {
      await db.execute(sql`
        INSERT INTO ${sql.identifier(table)} ("_order", "_parent_id", "id", "label", "href")
        VALUES (${index + 1}, ${navId}, ${rowId()}, ${link.label}, ${link.href})`)
    }
  }
  for (const [index, item] of navigationDefaults.businessMenu.entries()) {
    await db.execute(sql`
      INSERT INTO "navigation_business_menu" ("_order", "_parent_id", "id", "label", "href", "logo_key", "subtitle")
      VALUES (${index + 1}, ${navId}, ${rowId()}, ${item.label}, ${item.href}, ${item.logoKey}, ${item.subtitle})`)
  }
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   DROP TABLE "site_settings_socials" CASCADE;
  DROP TABLE "site_settings" CASCADE;
  DROP TABLE "navigation_leading_links" CASCADE;
  DROP TABLE "navigation_business_menu" CASCADE;
  DROP TABLE "navigation_trailing_links" CASCADE;
  DROP TABLE "navigation_footer_company_links" CASCADE;
  DROP TABLE "navigation" CASCADE;
  DROP TYPE "public"."enum_site_settings_socials_platform";
  DROP TYPE "public"."enum_navigation_business_menu_logo_key";`)
}
