import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TYPE "public"."enum_businesses_overview_serve_icon" AS ENUM('solar', 'assess', 'iso', 'hydro', 'build', 'om', 'un', 'gov', 'ind', 'com', 'hvac', 'plumb', 'fire', 'elec', 'gas', 'health', 'power', 'gen', 'pump', 'fuel', 'lift', 'door', 'water', 'station');
  CREATE TYPE "public"."enum_businesses_services_icon" AS ENUM('solar', 'assess', 'iso', 'hydro', 'build', 'om', 'un', 'gov', 'ind', 'com', 'hvac', 'plumb', 'fire', 'elec', 'gas', 'health', 'power', 'gen', 'pump', 'fuel', 'lift', 'door', 'water', 'station');
  CREATE TYPE "public"."enum_businesses_kind" AS ENUM('energy', 'mep', 'om', 'hospitality', 'poultry');
  CREATE TYPE "public"."enum_businesses_status" AS ENUM('draft', 'published');
  CREATE TYPE "public"."enum__businesses_v_version_overview_serve_icon" AS ENUM('solar', 'assess', 'iso', 'hydro', 'build', 'om', 'un', 'gov', 'ind', 'com', 'hvac', 'plumb', 'fire', 'elec', 'gas', 'health', 'power', 'gen', 'pump', 'fuel', 'lift', 'door', 'water', 'station');
  CREATE TYPE "public"."enum__businesses_v_version_services_icon" AS ENUM('solar', 'assess', 'iso', 'hydro', 'build', 'om', 'un', 'gov', 'ind', 'com', 'hvac', 'plumb', 'fire', 'elec', 'gas', 'health', 'power', 'gen', 'pump', 'fuel', 'lift', 'door', 'water', 'station');
  CREATE TYPE "public"."enum__businesses_v_version_kind" AS ENUM('energy', 'mep', 'om', 'hospitality', 'poultry');
  CREATE TYPE "public"."enum__businesses_v_version_status" AS ENUM('draft', 'published');
  CREATE TYPE "public"."enum_projects_regions" AS ENUM('kp', 'pj', 'bl', 'sd', 'ajk', 'gb', 'ict', 'multi', 'sa', 'oman');
  CREATE TYPE "public"."enum_projects_sector" AS ENUM('healthcare', 'commercial', 'hydropower', 'residential', 'humanitarian', 'public-buildings', 'own-operations', 'transport', 'health-and-education', 'industry', 'research-and-policy', 'infrastructure');
  CREATE TYPE "public"."enum_projects_status" AS ENUM('draft', 'published');
  CREATE TYPE "public"."enum__projects_v_version_regions" AS ENUM('kp', 'pj', 'bl', 'sd', 'ajk', 'gb', 'ict', 'multi', 'sa', 'oman');
  CREATE TYPE "public"."enum__projects_v_version_sector" AS ENUM('healthcare', 'commercial', 'hydropower', 'residential', 'humanitarian', 'public-buildings', 'own-operations', 'transport', 'health-and-education', 'industry', 'research-and-policy', 'infrastructure');
  CREATE TYPE "public"."enum__projects_v_version_status" AS ENUM('draft', 'published');
  CREATE TYPE "public"."enum_case_studies_status" AS ENUM('draft', 'published');
  CREATE TYPE "public"."enum__case_studies_v_version_status" AS ENUM('draft', 'published');
  CREATE TYPE "public"."enum_documents_type" AS ENUM('work-order', 'task-order', 'certificate');
  CREATE TYPE "public"."enum_documents_status" AS ENUM('draft', 'published');
  CREATE TYPE "public"."enum__documents_v_version_type" AS ENUM('work-order', 'task-order', 'certificate');
  CREATE TYPE "public"."enum__documents_v_version_status" AS ENUM('draft', 'published');
  CREATE TYPE "public"."enum_people_status" AS ENUM('draft', 'published');
  CREATE TYPE "public"."enum__people_v_version_status" AS ENUM('draft', 'published');
  CREATE TYPE "public"."enum_units_group" AS ENUM('biz', 'corp');
  CREATE TYPE "public"."enum_recognitions_status" AS ENUM('draft', 'published');
  CREATE TYPE "public"."enum__recognitions_v_version_status" AS ENUM('draft', 'published');
  CREATE TYPE "public"."enum_districts_province" AS ENUM('kp', 'pj', 'bl', 'sd', 'ajk', 'gb', 'ict');
  CREATE TYPE "public"."enum_locations_province" AS ENUM('kp', 'pj', 'bl', 'sd', 'ajk', 'gb', 'ict');
  CREATE TYPE "public"."enum_faqs_page" AS ENUM('contact', 'careers', 'hotel');
  CREATE TYPE "public"."enum_jobs_type" AS ENUM('full-time', 'part-time', 'contract', 'internship');
  CREATE TYPE "public"."enum_jobs_status" AS ENUM('draft', 'published');
  CREATE TYPE "public"."enum__jobs_v_version_type" AS ENUM('full-time', 'part-time', 'contract', 'internship');
  CREATE TYPE "public"."enum__jobs_v_version_status" AS ENUM('draft', 'published');
  CREATE TYPE "public"."enum_rooms_suitable_for" AS ENUM('solo', 'couple', 'family', 'business');
  CREATE TYPE "public"."enum_facilities_icon" AS ENUM('water', 'bell', 'lift', 'park', 'heat', 'laundry', 'sun', 'wifi', 'cup', 'hut', 'tree', 'mount', 'brief', 'map', 'school', 'heart');
  CREATE TYPE "public"."enum_differentiators_icon" AS ENUM('water', 'bell', 'lift', 'park', 'heat', 'laundry', 'sun', 'wifi', 'cup', 'hut', 'tree', 'mount', 'brief', 'map', 'school', 'heart');
  CREATE TYPE "public"."enum_reviews_status" AS ENUM('draft', 'published');
  CREATE TYPE "public"."enum__reviews_v_version_status" AS ENUM('draft', 'published');
  CREATE TYPE "public"."enum_environment_items_icon" AS ENUM('temp', 'air', 'hum', 'light', 'feed', 'water');
  CREATE TYPE "public"."enum_enquiries_status" AS ENUM('new', 'in-progress', 'replied', 'closed', 'spam');
  CREATE TYPE "public"."enum_enquiries_business" AS ENUM('energy', 'mep', 'om', 'hospitality', 'poultry', 'unsure');
  CREATE TYPE "public"."enum_enquiries_type" AS ENUM('project', 'partnership', 'supply', 'hotel', 'careers', 'other');
  CREATE TYPE "public"."enum_enquiries_delivery_state" AS ENUM('pending', 'sent', 'failed');
  CREATE TYPE "public"."enum_applications_status" AS ENUM('new', 'shortlisted', 'interview', 'rejected', 'hired');
  CREATE TYPE "public"."enum_applications_delivery_state" AS ENUM('pending', 'sent', 'failed');
  CREATE TYPE "public"."enum_home_status" AS ENUM('draft', 'published');
  CREATE TYPE "public"."enum__home_v_version_status" AS ENUM('draft', 'published');
  CREATE TYPE "public"."enum_about_values_icon" AS ENUM('integrity', 'sustainability', 'collaboration', 'excellence', 'responsibility');
  CREATE TYPE "public"."enum_about_provinces_province" AS ENUM('kp', 'pj', 'bl', 'sd', 'ajk', 'gb', 'ict');
  CREATE TYPE "public"."enum_about_status" AS ENUM('draft', 'published');
  CREATE TYPE "public"."enum__about_v_version_values_icon" AS ENUM('integrity', 'sustainability', 'collaboration', 'excellence', 'responsibility');
  CREATE TYPE "public"."enum__about_v_version_provinces_province" AS ENUM('kp', 'pj', 'bl', 'sd', 'ajk', 'gb', 'ict');
  CREATE TYPE "public"."enum__about_v_version_status" AS ENUM('draft', 'published');
  CREATE TYPE "public"."enum_team_page_status" AS ENUM('draft', 'published');
  CREATE TYPE "public"."enum__team_page_v_version_status" AS ENUM('draft', 'published');
  CREATE TYPE "public"."enum_contact_page_guidance_business" AS ENUM('energy', 'mep', 'om', 'hospitality', 'poultry', 'unsure', 'careers');
  CREATE TYPE "public"."enum_contact_page_status" AS ENUM('draft', 'published');
  CREATE TYPE "public"."enum__contact_page_v_version_guidance_business" AS ENUM('energy', 'mep', 'om', 'hospitality', 'poultry', 'unsure', 'careers');
  CREATE TYPE "public"."enum__contact_page_v_version_status" AS ENUM('draft', 'published');
  CREATE TYPE "public"."enum_projects_page_status" AS ENUM('draft', 'published');
  CREATE TYPE "public"."enum__projects_page_v_version_status" AS ENUM('draft', 'published');
  CREATE TYPE "public"."enum_careers_page_status" AS ENUM('draft', 'published');
  CREATE TYPE "public"."enum__careers_page_v_version_status" AS ENUM('draft', 'published');
  CREATE TYPE "public"."enum_privacy_page_status" AS ENUM('draft', 'published');
  CREATE TYPE "public"."enum__privacy_page_v_version_status" AS ENUM('draft', 'published');
  CREATE TABLE "businesses_hero_figs" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"value" varchar,
  	"suffix" varchar,
  	"label" varchar
  );
  
  CREATE TABLE "businesses_hero_photos" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"photo_id" integer
  );
  
  CREATE TABLE "businesses_overview_body" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"text" varchar
  );
  
  CREATE TABLE "businesses_overview_partners" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"client_id" integer,
  	"name" varchar
  );
  
  CREATE TABLE "businesses_overview_serve" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"icon" "enum_businesses_overview_serve_icon",
  	"title" varchar,
  	"text" varchar
  );
  
  CREATE TABLE "businesses_services_delivers" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"text" varchar
  );
  
  CREATE TABLE "businesses_services_examples" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"text" varchar
  );
  
  CREATE TABLE "businesses_services" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"icon" "enum_businesses_services_icon",
  	"key" varchar,
  	"name" varchar,
  	"short" varchar,
  	"description" varchar,
  	"figure_value" varchar,
  	"figure_suffix" varchar,
  	"figure_label" varchar
  );
  
  CREATE TABLE "businesses_steps_bullets" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"text" varchar
  );
  
  CREATE TABLE "businesses_steps" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"title" varchar,
  	"text" varchar,
  	"example" varchar
  );
  
  CREATE TABLE "businesses_flag_nums" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"value" varchar,
  	"suffix" varchar,
  	"label" varchar
  );
  
  CREATE TABLE "businesses_flag_bars" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"label" varchar,
  	"value" numeric,
  	"note" varchar
  );
  
  CREATE TABLE "businesses_own_sites_photos" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"photo_id" integer
  );
  
  CREATE TABLE "businesses_own_sites" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"name" varchar,
  	"where" varchar,
  	"kw" numeric,
  	"type" varchar,
  	"description" varchar
  );
  
  CREATE TABLE "businesses_gallery" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"name" varchar,
  	"where" varchar,
  	"image_id" integer,
  	"sector" varchar,
  	"scope" varchar,
  	"description" varchar
  );
  
  CREATE TABLE "businesses_map_types" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"key" varchar,
  	"label" varchar,
  	"colour" varchar
  );
  
  CREATE TABLE "businesses_map_sites_items" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"type" varchar,
  	"text" varchar
  );
  
  CREATE TABLE "businesses_map_sites" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"location_id" integer,
  	"label" varchar
  );
  
  CREATE TABLE "businesses_impact" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"value" varchar,
  	"suffix" varchar,
  	"label" varchar
  );
  
  CREATE TABLE "businesses_sdgs" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"sdg_id" integer,
  	"text" varchar
  );
  
  CREATE TABLE "businesses_om_contracts" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"key" varchar,
  	"name" varchar,
  	"scope" varchar,
  	"won" varchar,
  	"renewed" varchar,
  	"term" varchar,
  	"pill2020" varchar,
  	"pill2026" varchar
  );
  
  CREATE TABLE "businesses_om_story" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"year" numeric,
  	"held" numeric,
  	"of" numeric DEFAULT 3,
  	"heading" varchar,
  	"text" varchar
  );
  
  CREATE TABLE "businesses_om_gantt" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"label" varchar,
  	"scope" varchar,
  	"start" timestamp(3) with time zone,
  	"end" timestamp(3) with time zone
  );
  
  CREATE TABLE "businesses_om_stations_facts" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"text" varchar
  );
  
  CREATE TABLE "businesses_om_stations" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"name" varchar,
  	"end_station" boolean DEFAULT false,
  	"depot" varchar
  );
  
  CREATE TABLE "businesses_om_route_facts" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"label" varchar,
  	"value" varchar
  );
  
  CREATE TABLE "businesses_farm_pillars" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"title" varchar,
  	"text" varchar
  );
  
  CREATE TABLE "businesses_farm_between_flocks" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"text" varchar
  );
  
  CREATE TABLE "businesses" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"kind" "enum_businesses_kind",
  	"name" varchar,
  	"short_name" varchar,
  	"logo_light_id" integer,
  	"logo_dark_id" integer,
  	"card_image_id" integer,
  	"nav_subtitle" varchar,
  	"card_description" varchar,
  	"about_description" varchar,
  	"accent_colour" varchar,
  	"contact_email" varchar,
  	"hero_title_line1" varchar,
  	"hero_title_line2" varchar,
  	"hero_lead" varchar,
  	"hero_primary_button_label" varchar,
  	"hero_primary_button_href" varchar,
  	"hero_secondary_button_label" varchar,
  	"hero_secondary_button_href" varchar,
  	"overview_intro" varchar,
  	"flag_eyebrow" varchar,
  	"flag_title" varchar,
  	"flag_lead" varchar,
  	"flag_bars_heading" varchar,
  	"flag_bars_hint" varchar,
  	"flag_unit" varchar,
  	"flag_decimals" numeric DEFAULT 0,
  	"view_all_label" varchar,
  	"map_outside_label" varchar,
  	"head_id" integer,
  	"estimator_enabled" boolean DEFAULT true,
  	"estimator_eyebrow" varchar,
  	"estimator_heading" varchar,
  	"estimator_lead" varchar,
  	"estimator_cta_label" varchar,
  	"hotel_story" jsonb,
  	"hotel_aim" varchar,
  	"hotel_solar_title" varchar,
  	"hotel_solar_text" jsonb,
  	"hotel_distance_source" varchar,
  	"hotel_distance_note" varchar,
  	"hotel_visit_intro" varchar,
  	"hotel_maps_url" varchar,
  	"hotel_enquiry_heading" varchar,
  	"farm_solar_text" jsonb,
  	"farm_team_note" varchar,
  	"copy_overview_eyebrow" varchar,
  	"copy_overview_heading" varchar,
  	"copy_overview_lead" varchar,
  	"copy_services_eyebrow" varchar,
  	"copy_services_heading" varchar,
  	"copy_services_lead" varchar,
  	"copy_approach_eyebrow" varchar,
  	"copy_approach_heading" varchar,
  	"copy_approach_lead" varchar,
  	"copy_flagship_eyebrow" varchar,
  	"copy_flagship_heading" varchar,
  	"copy_flagship_lead" varchar,
  	"copy_media_eyebrow" varchar,
  	"copy_media_heading" varchar,
  	"copy_media_lead" varchar,
  	"copy_map_eyebrow" varchar,
  	"copy_map_heading" varchar,
  	"copy_map_lead" varchar,
  	"copy_journey_eyebrow" varchar,
  	"copy_journey_heading" varchar,
  	"copy_journey_lead" varchar,
  	"copy_impact_eyebrow" varchar,
  	"copy_impact_heading" varchar,
  	"copy_impact_lead" varchar,
  	"copy_team_eyebrow" varchar,
  	"copy_team_heading" varchar,
  	"copy_team_lead" varchar,
  	"copy_others_eyebrow" varchar,
  	"copy_others_heading" varchar,
  	"copy_others_lead" varchar,
  	"cta_heading" varchar,
  	"cta_text" varchar,
  	"cta_button_label" varchar,
  	"cta_button_href" varchar,
  	"meta_title" varchar,
  	"meta_description" varchar,
  	"meta_image_id" integer,
  	"generate_slug" boolean DEFAULT true,
  	"slug" varchar,
  	"order" numeric DEFAULT 100,
  	"rule_override_active" boolean DEFAULT false,
  	"rule_override_note" varchar,
  	"rule_override_by_id" integer,
  	"rule_override_at" timestamp(3) with time zone,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"_status" "enum_businesses_status" DEFAULT 'draft'
  );
  
  CREATE TABLE "businesses_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"projects_id" integer,
  	"milestones_id" integer,
  	"people_id" integer
  );
  
  CREATE TABLE "_businesses_v_version_hero_figs" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"value" varchar,
  	"suffix" varchar,
  	"label" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_businesses_v_version_hero_photos" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"photo_id" integer,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_businesses_v_version_overview_body" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"text" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_businesses_v_version_overview_partners" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"client_id" integer,
  	"name" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_businesses_v_version_overview_serve" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"icon" "enum__businesses_v_version_overview_serve_icon",
  	"title" varchar,
  	"text" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_businesses_v_version_services_delivers" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"text" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_businesses_v_version_services_examples" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"text" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_businesses_v_version_services" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"icon" "enum__businesses_v_version_services_icon",
  	"key" varchar,
  	"name" varchar,
  	"short" varchar,
  	"description" varchar,
  	"figure_value" varchar,
  	"figure_suffix" varchar,
  	"figure_label" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_businesses_v_version_steps_bullets" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"text" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_businesses_v_version_steps" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"title" varchar,
  	"text" varchar,
  	"example" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_businesses_v_version_flag_nums" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"value" varchar,
  	"suffix" varchar,
  	"label" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_businesses_v_version_flag_bars" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"label" varchar,
  	"value" numeric,
  	"note" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_businesses_v_version_own_sites_photos" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"photo_id" integer,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_businesses_v_version_own_sites" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"name" varchar,
  	"where" varchar,
  	"kw" numeric,
  	"type" varchar,
  	"description" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_businesses_v_version_gallery" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"name" varchar,
  	"where" varchar,
  	"image_id" integer,
  	"sector" varchar,
  	"scope" varchar,
  	"description" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_businesses_v_version_map_types" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"key" varchar,
  	"label" varchar,
  	"colour" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_businesses_v_version_map_sites_items" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"type" varchar,
  	"text" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_businesses_v_version_map_sites" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"location_id" integer,
  	"label" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_businesses_v_version_impact" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"value" varchar,
  	"suffix" varchar,
  	"label" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_businesses_v_version_sdgs" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"sdg_id" integer,
  	"text" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_businesses_v_version_om_contracts" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"key" varchar,
  	"name" varchar,
  	"scope" varchar,
  	"won" varchar,
  	"renewed" varchar,
  	"term" varchar,
  	"pill2020" varchar,
  	"pill2026" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_businesses_v_version_om_story" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"year" numeric,
  	"held" numeric,
  	"of" numeric DEFAULT 3,
  	"heading" varchar,
  	"text" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_businesses_v_version_om_gantt" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"label" varchar,
  	"scope" varchar,
  	"start" timestamp(3) with time zone,
  	"end" timestamp(3) with time zone,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_businesses_v_version_om_stations_facts" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"text" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_businesses_v_version_om_stations" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"name" varchar,
  	"end_station" boolean DEFAULT false,
  	"depot" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_businesses_v_version_om_route_facts" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"label" varchar,
  	"value" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_businesses_v_version_farm_pillars" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"title" varchar,
  	"text" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_businesses_v_version_farm_between_flocks" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"text" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_businesses_v" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"parent_id" integer,
  	"version_kind" "enum__businesses_v_version_kind",
  	"version_name" varchar,
  	"version_short_name" varchar,
  	"version_logo_light_id" integer,
  	"version_logo_dark_id" integer,
  	"version_card_image_id" integer,
  	"version_nav_subtitle" varchar,
  	"version_card_description" varchar,
  	"version_about_description" varchar,
  	"version_accent_colour" varchar,
  	"version_contact_email" varchar,
  	"version_hero_title_line1" varchar,
  	"version_hero_title_line2" varchar,
  	"version_hero_lead" varchar,
  	"version_hero_primary_button_label" varchar,
  	"version_hero_primary_button_href" varchar,
  	"version_hero_secondary_button_label" varchar,
  	"version_hero_secondary_button_href" varchar,
  	"version_overview_intro" varchar,
  	"version_flag_eyebrow" varchar,
  	"version_flag_title" varchar,
  	"version_flag_lead" varchar,
  	"version_flag_bars_heading" varchar,
  	"version_flag_bars_hint" varchar,
  	"version_flag_unit" varchar,
  	"version_flag_decimals" numeric DEFAULT 0,
  	"version_view_all_label" varchar,
  	"version_map_outside_label" varchar,
  	"version_head_id" integer,
  	"version_estimator_enabled" boolean DEFAULT true,
  	"version_estimator_eyebrow" varchar,
  	"version_estimator_heading" varchar,
  	"version_estimator_lead" varchar,
  	"version_estimator_cta_label" varchar,
  	"version_hotel_story" jsonb,
  	"version_hotel_aim" varchar,
  	"version_hotel_solar_title" varchar,
  	"version_hotel_solar_text" jsonb,
  	"version_hotel_distance_source" varchar,
  	"version_hotel_distance_note" varchar,
  	"version_hotel_visit_intro" varchar,
  	"version_hotel_maps_url" varchar,
  	"version_hotel_enquiry_heading" varchar,
  	"version_farm_solar_text" jsonb,
  	"version_farm_team_note" varchar,
  	"version_copy_overview_eyebrow" varchar,
  	"version_copy_overview_heading" varchar,
  	"version_copy_overview_lead" varchar,
  	"version_copy_services_eyebrow" varchar,
  	"version_copy_services_heading" varchar,
  	"version_copy_services_lead" varchar,
  	"version_copy_approach_eyebrow" varchar,
  	"version_copy_approach_heading" varchar,
  	"version_copy_approach_lead" varchar,
  	"version_copy_flagship_eyebrow" varchar,
  	"version_copy_flagship_heading" varchar,
  	"version_copy_flagship_lead" varchar,
  	"version_copy_media_eyebrow" varchar,
  	"version_copy_media_heading" varchar,
  	"version_copy_media_lead" varchar,
  	"version_copy_map_eyebrow" varchar,
  	"version_copy_map_heading" varchar,
  	"version_copy_map_lead" varchar,
  	"version_copy_journey_eyebrow" varchar,
  	"version_copy_journey_heading" varchar,
  	"version_copy_journey_lead" varchar,
  	"version_copy_impact_eyebrow" varchar,
  	"version_copy_impact_heading" varchar,
  	"version_copy_impact_lead" varchar,
  	"version_copy_team_eyebrow" varchar,
  	"version_copy_team_heading" varchar,
  	"version_copy_team_lead" varchar,
  	"version_copy_others_eyebrow" varchar,
  	"version_copy_others_heading" varchar,
  	"version_copy_others_lead" varchar,
  	"version_cta_heading" varchar,
  	"version_cta_text" varchar,
  	"version_cta_button_label" varchar,
  	"version_cta_button_href" varchar,
  	"version_meta_title" varchar,
  	"version_meta_description" varchar,
  	"version_meta_image_id" integer,
  	"version_generate_slug" boolean DEFAULT true,
  	"version_slug" varchar,
  	"version_order" numeric DEFAULT 100,
  	"version_rule_override_active" boolean DEFAULT false,
  	"version_rule_override_note" varchar,
  	"version_rule_override_by_id" integer,
  	"version_rule_override_at" timestamp(3) with time zone,
  	"version_updated_at" timestamp(3) with time zone,
  	"version_created_at" timestamp(3) with time zone,
  	"version__status" "enum__businesses_v_version_status" DEFAULT 'draft',
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"latest" boolean,
  	"autosave" boolean
  );
  
  CREATE TABLE "_businesses_v_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"projects_id" integer,
  	"milestones_id" integer,
  	"people_id" integer
  );
  
  CREATE TABLE "projects_regions" (
  	"order" integer NOT NULL,
  	"parent_id" integer NOT NULL,
  	"value" "enum_projects_regions",
  	"id" serial PRIMARY KEY NOT NULL
  );
  
  CREATE TABLE "projects_sites" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"name" varchar
  );
  
  CREATE TABLE "projects_photos" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"photo_id" integer,
  	"caption" varchar
  );
  
  CREATE TABLE "projects" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"title" varchar,
  	"generate_slug" boolean DEFAULT true,
  	"slug" varchar,
  	"client" varchar,
  	"place" varchar,
  	"year" numeric,
  	"year_label" varchar,
  	"sector" "enum_projects_sector",
  	"scope" jsonb,
  	"figure_value" varchar,
  	"figure_suffix" varchar,
  	"figure_label" varchar,
  	"flagship" boolean DEFAULT false,
  	"featured_on_home" boolean DEFAULT false,
  	"programme" boolean DEFAULT false,
  	"internal_notes" varchar,
  	"meta_title" varchar,
  	"meta_description" varchar,
  	"meta_image_id" integer,
  	"rule_override_active" boolean DEFAULT false,
  	"rule_override_note" varchar,
  	"rule_override_by_id" integer,
  	"rule_override_at" timestamp(3) with time zone,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"_status" "enum_projects_status" DEFAULT 'draft'
  );
  
  CREATE TABLE "projects_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"businesses_id" integer
  );
  
  CREATE TABLE "_projects_v_version_regions" (
  	"order" integer NOT NULL,
  	"parent_id" integer NOT NULL,
  	"value" "enum__projects_v_version_regions",
  	"id" serial PRIMARY KEY NOT NULL
  );
  
  CREATE TABLE "_projects_v_version_sites" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"name" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_projects_v_version_photos" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"photo_id" integer,
  	"caption" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_projects_v" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"parent_id" integer,
  	"version_title" varchar,
  	"version_generate_slug" boolean DEFAULT true,
  	"version_slug" varchar,
  	"version_client" varchar,
  	"version_place" varchar,
  	"version_year" numeric,
  	"version_year_label" varchar,
  	"version_sector" "enum__projects_v_version_sector",
  	"version_scope" jsonb,
  	"version_figure_value" varchar,
  	"version_figure_suffix" varchar,
  	"version_figure_label" varchar,
  	"version_flagship" boolean DEFAULT false,
  	"version_featured_on_home" boolean DEFAULT false,
  	"version_programme" boolean DEFAULT false,
  	"version_internal_notes" varchar,
  	"version_meta_title" varchar,
  	"version_meta_description" varchar,
  	"version_meta_image_id" integer,
  	"version_rule_override_active" boolean DEFAULT false,
  	"version_rule_override_note" varchar,
  	"version_rule_override_by_id" integer,
  	"version_rule_override_at" timestamp(3) with time zone,
  	"version_updated_at" timestamp(3) with time zone,
  	"version_created_at" timestamp(3) with time zone,
  	"version__status" "enum__projects_v_version_status" DEFAULT 'draft',
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"latest" boolean,
  	"autosave" boolean
  );
  
  CREATE TABLE "_projects_v_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"businesses_id" integer
  );
  
  CREATE TABLE "case_studies_facts" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"label" varchar,
  	"value" varchar
  );
  
  CREATE TABLE "case_studies_numbers" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"value" varchar,
  	"suffix" varchar,
  	"label" varchar
  );
  
  CREATE TABLE "case_studies_stages" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"label" varchar,
  	"text" varchar
  );
  
  CREATE TABLE "case_studies" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"title" varchar,
  	"generate_slug" boolean DEFAULT true,
  	"slug" varchar,
  	"business_id" integer,
  	"tab_label" varchar,
  	"image_id" integer,
  	"intro" jsonb,
  	"related_project_id" integer,
  	"order" numeric DEFAULT 100,
  	"meta_title" varchar,
  	"meta_description" varchar,
  	"meta_image_id" integer,
  	"rule_override_active" boolean DEFAULT false,
  	"rule_override_note" varchar,
  	"rule_override_by_id" integer,
  	"rule_override_at" timestamp(3) with time zone,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"_status" "enum_case_studies_status" DEFAULT 'draft'
  );
  
  CREATE TABLE "_case_studies_v_version_facts" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"label" varchar,
  	"value" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_case_studies_v_version_numbers" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"value" varchar,
  	"suffix" varchar,
  	"label" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_case_studies_v_version_stages" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"label" varchar,
  	"text" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_case_studies_v" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"parent_id" integer,
  	"version_title" varchar,
  	"version_generate_slug" boolean DEFAULT true,
  	"version_slug" varchar,
  	"version_business_id" integer,
  	"version_tab_label" varchar,
  	"version_image_id" integer,
  	"version_intro" jsonb,
  	"version_related_project_id" integer,
  	"version_order" numeric DEFAULT 100,
  	"version_meta_title" varchar,
  	"version_meta_description" varchar,
  	"version_meta_image_id" integer,
  	"version_rule_override_active" boolean DEFAULT false,
  	"version_rule_override_note" varchar,
  	"version_rule_override_by_id" integer,
  	"version_rule_override_at" timestamp(3) with time zone,
  	"version_updated_at" timestamp(3) with time zone,
  	"version_created_at" timestamp(3) with time zone,
  	"version__status" "enum__case_studies_v_version_status" DEFAULT 'draft',
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"latest" boolean,
  	"autosave" boolean
  );
  
  CREATE TABLE "documents" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"title" varchar,
  	"project_id" integer,
  	"type" "enum_documents_type" DEFAULT 'work-order',
  	"issuer" varchar,
  	"issued_month" timestamp(3) with time zone,
  	"page_count" numeric,
  	"redaction_checked" boolean DEFAULT false,
  	"redaction_checked_by_id" integer,
  	"redaction_checked_at" timestamp(3) with time zone,
  	"internal_notes" varchar,
  	"prefix" varchar DEFAULT 'documents',
  	"_objectkey" varchar,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"_status" "enum_documents_status" DEFAULT 'draft',
  	"url" varchar,
  	"thumbnail_u_r_l" varchar,
  	"filename" varchar,
  	"mime_type" varchar,
  	"filesize" numeric,
  	"width" numeric,
  	"height" numeric,
  	"focal_x" numeric,
  	"focal_y" numeric
  );
  
  CREATE TABLE "_documents_v" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"parent_id" integer,
  	"version_title" varchar,
  	"version_project_id" integer,
  	"version_type" "enum__documents_v_version_type" DEFAULT 'work-order',
  	"version_issuer" varchar,
  	"version_issued_month" timestamp(3) with time zone,
  	"version_page_count" numeric,
  	"version_redaction_checked" boolean DEFAULT false,
  	"version_redaction_checked_by_id" integer,
  	"version_redaction_checked_at" timestamp(3) with time zone,
  	"version_internal_notes" varchar,
  	"version_prefix" varchar DEFAULT 'documents',
  	"version__objectkey" varchar,
  	"version_updated_at" timestamp(3) with time zone,
  	"version_created_at" timestamp(3) with time zone,
  	"version__status" "enum__documents_v_version_status" DEFAULT 'draft',
  	"version_url" varchar,
  	"version_thumbnail_u_r_l" varchar,
  	"version_filename" varchar,
  	"version_mime_type" varchar,
  	"version_filesize" numeric,
  	"version_width" numeric,
  	"version_height" numeric,
  	"version_focal_x" numeric,
  	"version_focal_y" numeric,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"latest" boolean
  );
  
  CREATE TABLE "clients" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"name" varchar NOT NULL,
  	"logo_id" integer,
  	"wordmark_only" boolean DEFAULT false,
  	"wide" boolean DEFAULT false,
  	"show_in_banner" boolean DEFAULT false,
  	"full_name" varchar,
  	"order" numeric DEFAULT 100,
  	"internal_notes" varchar,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "people" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"name" varchar,
  	"title" varchar,
  	"is_leader" boolean DEFAULT false,
  	"photo_id" integer,
  	"quote" varchar,
  	"consent_to_publish" boolean DEFAULT false,
  	"consent_note" varchar,
  	"needs_confirmation" boolean DEFAULT false,
  	"order" numeric DEFAULT 100,
  	"internal_notes" varchar,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"_status" "enum_people_status" DEFAULT 'draft'
  );
  
  CREATE TABLE "people_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"units_id" integer
  );
  
  CREATE TABLE "_people_v" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"parent_id" integer,
  	"version_name" varchar,
  	"version_title" varchar,
  	"version_is_leader" boolean DEFAULT false,
  	"version_photo_id" integer,
  	"version_quote" varchar,
  	"version_consent_to_publish" boolean DEFAULT false,
  	"version_consent_note" varchar,
  	"version_needs_confirmation" boolean DEFAULT false,
  	"version_order" numeric DEFAULT 100,
  	"version_internal_notes" varchar,
  	"version_updated_at" timestamp(3) with time zone,
  	"version_created_at" timestamp(3) with time zone,
  	"version__status" "enum__people_v_version_status" DEFAULT 'draft',
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"latest" boolean
  );
  
  CREATE TABLE "_people_v_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"units_id" integer
  );
  
  CREATE TABLE "units" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"name" varchar NOT NULL,
  	"short_name" varchar NOT NULL,
  	"slug" varchar NOT NULL,
  	"group" "enum_units_group" DEFAULT 'biz' NOT NULL,
  	"business_id" integer,
  	"logo_id" integer,
  	"accent_colour" varchar,
  	"description" varchar,
  	"head_id" integer,
  	"head_title" varchar,
  	"staff_count" numeric,
  	"staff_label" varchar,
  	"order" numeric DEFAULT 100,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "milestones" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"year" varchar NOT NULL,
  	"sort_year" numeric NOT NULL,
  	"sort_month" numeric,
  	"title" varchar NOT NULL,
  	"text" varchar NOT NULL,
  	"business_id" integer,
  	"major" boolean DEFAULT false,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "recognitions" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"issuer_id" integer,
  	"title" varchar,
  	"period" varchar,
  	"sort_date" timestamp(3) with time zone,
  	"image_id" integer,
  	"description" varchar,
  	"order" numeric DEFAULT 100,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"_status" "enum_recognitions_status" DEFAULT 'draft'
  );
  
  CREATE TABLE "_recognitions_v" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"parent_id" integer,
  	"version_issuer_id" integer,
  	"version_title" varchar,
  	"version_period" varchar,
  	"version_sort_date" timestamp(3) with time zone,
  	"version_image_id" integer,
  	"version_description" varchar,
  	"version_order" numeric DEFAULT 100,
  	"version_updated_at" timestamp(3) with time zone,
  	"version_created_at" timestamp(3) with time zone,
  	"version__status" "enum__recognitions_v_version_status" DEFAULT 'draft',
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"latest" boolean
  );
  
  CREATE TABLE "issuers" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"label" varchar NOT NULL,
  	"key" varchar NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "districts" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"name" varchar NOT NULL,
  	"code" varchar NOT NULL,
  	"province" "enum_districts_province" NOT NULL,
  	"centroid_x" numeric NOT NULL,
  	"centroid_y" numeric NOT NULL,
  	"path" varchar NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "locations_highlights" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"text" varchar NOT NULL
  );
  
  CREATE TABLE "locations" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"name" varchar NOT NULL,
  	"abroad" boolean DEFAULT false,
  	"country" varchar,
  	"province" "enum_locations_province",
  	"order" numeric DEFAULT 100,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "locations_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"districts_id" integer,
  	"businesses_id" integer
  );
  
  CREATE TABLE "sdgs" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"number" numeric NOT NULL,
  	"name" varchar NOT NULL,
  	"colour" varchar NOT NULL,
  	"icon_id" integer,
  	"show_on_home" boolean DEFAULT false,
  	"order" numeric DEFAULT 100,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "faqs" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"question" varchar NOT NULL,
  	"answer" jsonb NOT NULL,
  	"page" "enum_faqs_page" DEFAULT 'contact' NOT NULL,
  	"order" numeric DEFAULT 100,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "jobs" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"title" varchar,
  	"business_id" integer,
  	"location" varchar,
  	"type" "enum_jobs_type" DEFAULT 'full-time',
  	"open" boolean DEFAULT true,
  	"closes" timestamp(3) with time zone,
  	"description" jsonb,
  	"internal_notes" varchar,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"_status" "enum_jobs_status" DEFAULT 'draft'
  );
  
  CREATE TABLE "_jobs_v" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"parent_id" integer,
  	"version_title" varchar,
  	"version_business_id" integer,
  	"version_location" varchar,
  	"version_type" "enum__jobs_v_version_type" DEFAULT 'full-time',
  	"version_open" boolean DEFAULT true,
  	"version_closes" timestamp(3) with time zone,
  	"version_description" jsonb,
  	"version_internal_notes" varchar,
  	"version_updated_at" timestamp(3) with time zone,
  	"version_created_at" timestamp(3) with time zone,
  	"version__status" "enum__jobs_v_version_status" DEFAULT 'draft',
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"latest" boolean
  );
  
  CREATE TABLE "rooms_highlights" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"text" varchar NOT NULL
  );
  
  CREATE TABLE "rooms_suitable_for" (
  	"order" integer NOT NULL,
  	"parent_id" integer NOT NULL,
  	"value" "enum_rooms_suitable_for",
  	"id" serial PRIMARY KEY NOT NULL
  );
  
  CREATE TABLE "rooms_photos" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"photo_id" integer NOT NULL
  );
  
  CREATE TABLE "rooms" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"name" varchar NOT NULL,
  	"slug" varchar NOT NULL,
  	"count" numeric,
  	"location" varchar,
  	"strap" varchar,
  	"description" varchar NOT NULL,
  	"ideal_for" varchar,
  	"order" numeric DEFAULT 100,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "facilities" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"name" varchar NOT NULL,
  	"caption" varchar,
  	"icon" "enum_facilities_icon" NOT NULL,
  	"order" numeric DEFAULT 100,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "differentiators" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"title" varchar NOT NULL,
  	"text" varchar NOT NULL,
  	"icon" "enum_differentiators_icon" NOT NULL,
  	"order" numeric DEFAULT 100,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "experiences_images" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"image_id" integer NOT NULL
  );
  
  CREATE TABLE "experiences" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"name" varchar NOT NULL,
  	"description" varchar NOT NULL,
  	"order" numeric DEFAULT 100,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "packages_bullets" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"text" varchar NOT NULL
  );
  
  CREATE TABLE "packages" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"name" varchar NOT NULL,
  	"summary" varchar,
  	"enquire" boolean DEFAULT true,
  	"order" numeric DEFAULT 100,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "reviews" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"quote" varchar,
  	"name" varchar,
  	"role" varchar,
  	"review_date" timestamp(3) with time zone,
  	"source" varchar,
  	"consent_given" boolean DEFAULT false,
  	"consent_note" varchar,
  	"order" numeric DEFAULT 100,
  	"internal_notes" varchar,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"_status" "enum_reviews_status" DEFAULT 'draft'
  );
  
  CREATE TABLE "_reviews_v" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"parent_id" integer,
  	"version_quote" varchar,
  	"version_name" varchar,
  	"version_role" varchar,
  	"version_review_date" timestamp(3) with time zone,
  	"version_source" varchar,
  	"version_consent_given" boolean DEFAULT false,
  	"version_consent_note" varchar,
  	"version_order" numeric DEFAULT 100,
  	"version_internal_notes" varchar,
  	"version_updated_at" timestamp(3) with time zone,
  	"version_created_at" timestamp(3) with time zone,
  	"version__status" "enum__reviews_v_version_status" DEFAULT 'draft',
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"latest" boolean
  );
  
  CREATE TABLE "kalam_places" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"name" varchar NOT NULL,
  	"description" varchar,
  	"image_id" integer NOT NULL,
  	"order" numeric DEFAULT 100,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "kalam_distances" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"place" varchar NOT NULL,
  	"km" numeric NOT NULL,
  	"minutes" numeric NOT NULL,
  	"order" numeric DEFAULT 100,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "farms" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"name" varchar NOT NULL,
  	"tag" varchar,
  	"place" varchar,
  	"image_id" integer NOT NULL,
  	"sheds" numeric NOT NULL,
  	"shed_size_ft" varchar,
  	"birds_per_flock" numeric NOT NULL,
  	"flocks_per_year" numeric NOT NULL,
  	"solar_kw" numeric,
  	"solar_note" varchar,
  	"since" numeric,
  	"description" varchar,
  	"order" numeric DEFAULT 100,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "biosecurity_zones_checks" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"text" varchar NOT NULL
  );
  
  CREATE TABLE "biosecurity_zones" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"name" varchar NOT NULL,
  	"description" varchar NOT NULL,
  	"order" numeric DEFAULT 100,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "environment_items" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"title" varchar NOT NULL,
  	"text" varchar NOT NULL,
  	"icon" "enum_environment_items_icon" NOT NULL,
  	"order" numeric DEFAULT 100,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "cycle_steps" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"title" varchar NOT NULL,
  	"timing" varchar,
  	"text" varchar NOT NULL,
  	"order" numeric DEFAULT 100,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "enquiries" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"status" "enum_enquiries_status" DEFAULT 'new' NOT NULL,
  	"name" varchar NOT NULL,
  	"organisation" varchar,
  	"email" varchar NOT NULL,
  	"phone" varchar,
  	"business" "enum_enquiries_business" NOT NULL,
  	"type" "enum_enquiries_type" NOT NULL,
  	"message" varchar NOT NULL,
  	"hotel_check_in" timestamp(3) with time zone,
  	"hotel_check_out" timestamp(3) with time zone,
  	"hotel_guests" numeric,
  	"hotel_room_type" varchar,
  	"estimate" varchar,
  	"consent_given" boolean DEFAULT false NOT NULL,
  	"consent_at" timestamp(3) with time zone NOT NULL,
  	"delivery_state" "enum_enquiries_delivery_state" DEFAULT 'pending',
  	"delivery_attempts" numeric DEFAULT 0,
  	"delivery_last_error" varchar,
  	"delivery_sent_at" timestamp(3) with time zone,
  	"source_ip_hash" varchar,
  	"source_user_agent" varchar,
  	"source_page" varchar,
  	"internal_notes" varchar,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "applications" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"status" "enum_applications_status" DEFAULT 'new' NOT NULL,
  	"name" varchar NOT NULL,
  	"email" varchar NOT NULL,
  	"phone" varchar,
  	"job_id" integer,
  	"job_title" varchar,
  	"cover_note" varchar,
  	"cv_filename" varchar,
  	"cv_mime_type" varchar,
  	"cv_size" numeric,
  	"cv_storage_key" varchar,
  	"consent_given" boolean DEFAULT false NOT NULL,
  	"consent_at" timestamp(3) with time zone NOT NULL,
  	"delivery_state" "enum_applications_delivery_state" DEFAULT 'pending',
  	"delivery_last_error" varchar,
  	"source_ip_hash" varchar,
  	"source_user_agent" varchar,
  	"internal_notes" varchar,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "stats_items" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"key" varchar NOT NULL,
  	"label" varchar NOT NULL,
  	"value" numeric NOT NULL,
  	"unit" varchar,
  	"display" varchar NOT NULL,
  	"source" varchar NOT NULL,
  	"needs_confirmation" boolean DEFAULT false
  );
  
  CREATE TABLE "stats" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"rule_override_active" boolean DEFAULT false,
  	"rule_override_note" varchar,
  	"rule_override_by_id" integer,
  	"rule_override_at" timestamp(3) with time zone,
  	"updated_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone
  );
  
  CREATE TABLE "solar_estimator_presets" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"key" varchar NOT NULL,
  	"label" varchar NOT NULL,
  	"monthly_kwh" numeric NOT NULL,
  	"is_default" boolean DEFAULT false
  );
  
  CREATE TABLE "solar_estimator_covers" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"label" varchar NOT NULL,
  	"fraction" numeric NOT NULL,
  	"is_default" boolean DEFAULT false
  );
  
  CREATE TABLE "solar_estimator" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"yield_kwh_per_kw_year" numeric DEFAULT 1450 NOT NULL,
  	"panel_kw" numeric DEFAULT 0.585 NOT NULL,
  	"area_m2_per_kw" numeric DEFAULT 5.5 NOT NULL,
  	"co2_tonnes_per_kw_year" numeric DEFAULT 1.115 NOT NULL,
  	"tree_tonnes_per_year" numeric DEFAULT 0.022 NOT NULL,
  	"slider_min" numeric DEFAULT 200 NOT NULL,
  	"slider_max" numeric DEFAULT 60000 NOT NULL,
  	"slider_step" numeric DEFAULT 100 NOT NULL,
  	"input_min" numeric DEFAULT 50 NOT NULL,
  	"input_max" numeric DEFAULT 500000 NOT NULL,
  	"note_text" varchar DEFAULT 'Based on about {yield} kWh a year per kW in Khyber Pakhtunkhwa.' NOT NULL,
  	"updated_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone
  );
  
  CREATE TABLE "home_slides" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"image_id" integer,
  	"title" varchar,
  	"caption" varchar
  );
  
  CREATE TABLE "home_numbers" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"figure_stat" varchar,
  	"figure_label" varchar
  );
  
  CREATE TABLE "home_spotlight_figures" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"figure_stat" varchar,
  	"figure_label" varchar
  );
  
  CREATE TABLE "home" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"hero_eyebrow" varchar,
  	"hero_title" varchar,
  	"hero_lead" varchar,
  	"hero_primary_button_label" varchar,
  	"hero_primary_button_href" varchar,
  	"hero_secondary_button_label" varchar,
  	"hero_secondary_button_href" varchar,
  	"businesses_eyebrow" varchar,
  	"businesses_heading" varchar,
  	"businesses_lead" varchar,
  	"numbers_heading_eyebrow" varchar,
  	"numbers_heading_heading" varchar,
  	"numbers_heading_lead" varchar,
  	"who_eyebrow" varchar,
  	"who_heading" varchar,
  	"who_lead" varchar,
  	"who_image_id" integer,
  	"who_link_label" varchar,
  	"who_link_href" varchar,
  	"projects_eyebrow" varchar,
  	"projects_heading" varchar,
  	"projects_lead" varchar,
  	"spotlight_eyebrow" varchar,
  	"spotlight_heading" varchar,
  	"spotlight_text" varchar,
  	"spotlight_image_id" integer,
  	"spotlight_button_label" varchar,
  	"spotlight_button_href" varchar,
  	"ventures_eyebrow" varchar,
  	"ventures_heading" varchar,
  	"ventures_lead" varchar,
  	"recognition_eyebrow" varchar,
  	"recognition_heading" varchar,
  	"recognition_lead" varchar,
  	"clients_eyebrow" varchar,
  	"clients_heading" varchar,
  	"clients_lead" varchar,
  	"sdgs_eyebrow" varchar,
  	"sdgs_heading" varchar,
  	"sdgs_lead" varchar,
  	"cta_heading" varchar,
  	"cta_text" varchar,
  	"cta_button_label" varchar,
  	"cta_button_href" varchar,
  	"meta_title" varchar,
  	"meta_description" varchar,
  	"meta_image_id" integer,
  	"_status" "enum_home_status" DEFAULT 'draft',
  	"updated_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone
  );
  
  CREATE TABLE "_home_v_version_slides" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"image_id" integer,
  	"title" varchar,
  	"caption" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_home_v_version_numbers" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"figure_stat" varchar,
  	"figure_label" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_home_v_version_spotlight_figures" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"figure_stat" varchar,
  	"figure_label" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_home_v" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"version_hero_eyebrow" varchar,
  	"version_hero_title" varchar,
  	"version_hero_lead" varchar,
  	"version_hero_primary_button_label" varchar,
  	"version_hero_primary_button_href" varchar,
  	"version_hero_secondary_button_label" varchar,
  	"version_hero_secondary_button_href" varchar,
  	"version_businesses_eyebrow" varchar,
  	"version_businesses_heading" varchar,
  	"version_businesses_lead" varchar,
  	"version_numbers_heading_eyebrow" varchar,
  	"version_numbers_heading_heading" varchar,
  	"version_numbers_heading_lead" varchar,
  	"version_who_eyebrow" varchar,
  	"version_who_heading" varchar,
  	"version_who_lead" varchar,
  	"version_who_image_id" integer,
  	"version_who_link_label" varchar,
  	"version_who_link_href" varchar,
  	"version_projects_eyebrow" varchar,
  	"version_projects_heading" varchar,
  	"version_projects_lead" varchar,
  	"version_spotlight_eyebrow" varchar,
  	"version_spotlight_heading" varchar,
  	"version_spotlight_text" varchar,
  	"version_spotlight_image_id" integer,
  	"version_spotlight_button_label" varchar,
  	"version_spotlight_button_href" varchar,
  	"version_ventures_eyebrow" varchar,
  	"version_ventures_heading" varchar,
  	"version_ventures_lead" varchar,
  	"version_recognition_eyebrow" varchar,
  	"version_recognition_heading" varchar,
  	"version_recognition_lead" varchar,
  	"version_clients_eyebrow" varchar,
  	"version_clients_heading" varchar,
  	"version_clients_lead" varchar,
  	"version_sdgs_eyebrow" varchar,
  	"version_sdgs_heading" varchar,
  	"version_sdgs_lead" varchar,
  	"version_cta_heading" varchar,
  	"version_cta_text" varchar,
  	"version_cta_button_label" varchar,
  	"version_cta_button_href" varchar,
  	"version_meta_title" varchar,
  	"version_meta_description" varchar,
  	"version_meta_image_id" integer,
  	"version__status" "enum__home_v_version_status" DEFAULT 'draft',
  	"version_updated_at" timestamp(3) with time zone,
  	"version_created_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"latest" boolean,
  	"autosave" boolean
  );
  
  CREATE TABLE "about_figures" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"figure_stat" varchar,
  	"figure_label" varchar
  );
  
  CREATE TABLE "about_who_mission" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"text" varchar
  );
  
  CREATE TABLE "about_values" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"icon" "enum_about_values_icon",
  	"title" varchar,
  	"text" varchar,
  	"example" varchar,
  	"show_on_home" boolean DEFAULT false
  );
  
  CREATE TABLE "about_provinces" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"province" "enum_about_provinces_province",
  	"summary" varchar
  );
  
  CREATE TABLE "about_impact" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"figure_stat" varchar,
  	"figure_label" varchar,
  	"business_id" integer
  );
  
  CREATE TABLE "about_sdg_contributions" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"sdg_id" integer,
  	"text" varchar,
  	"business_id" integer
  );
  
  CREATE TABLE "about" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"hero_eyebrow" varchar,
  	"hero_title" varchar,
  	"hero_lead" varchar,
  	"hero_primary_button_label" varchar,
  	"hero_primary_button_href" varchar,
  	"hero_secondary_button_label" varchar,
  	"hero_secondary_button_href" varchar,
  	"who_eyebrow" varchar,
  	"who_heading" varchar,
  	"who_vision" varchar,
  	"who_mission_heading" varchar,
  	"values_section_eyebrow" varchar,
  	"values_section_heading" varchar,
  	"values_section_lead" varchar,
  	"businesses_eyebrow" varchar,
  	"businesses_heading" varchar,
  	"businesses_lead" varchar,
  	"journey_eyebrow" varchar,
  	"journey_heading" varchar,
  	"journey_lead" varchar,
  	"outreach_eyebrow" varchar,
  	"outreach_heading" varchar,
  	"outreach_lead" varchar,
  	"impact_section_eyebrow" varchar,
  	"impact_section_heading" varchar,
  	"impact_section_lead" varchar,
  	"default_sdg_id" integer,
  	"cta_heading" varchar,
  	"cta_text" varchar,
  	"cta_button_label" varchar,
  	"cta_button_href" varchar,
  	"meta_title" varchar,
  	"meta_description" varchar,
  	"meta_image_id" integer,
  	"_status" "enum_about_status" DEFAULT 'draft',
  	"updated_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone
  );
  
  CREATE TABLE "_about_v_version_figures" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"figure_stat" varchar,
  	"figure_label" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_about_v_version_who_mission" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"text" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_about_v_version_values" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"icon" "enum__about_v_version_values_icon",
  	"title" varchar,
  	"text" varchar,
  	"example" varchar,
  	"show_on_home" boolean DEFAULT false,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_about_v_version_provinces" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"province" "enum__about_v_version_provinces_province",
  	"summary" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_about_v_version_impact" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"figure_stat" varchar,
  	"figure_label" varchar,
  	"business_id" integer,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_about_v_version_sdg_contributions" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"sdg_id" integer,
  	"text" varchar,
  	"business_id" integer,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_about_v" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"version_hero_eyebrow" varchar,
  	"version_hero_title" varchar,
  	"version_hero_lead" varchar,
  	"version_hero_primary_button_label" varchar,
  	"version_hero_primary_button_href" varchar,
  	"version_hero_secondary_button_label" varchar,
  	"version_hero_secondary_button_href" varchar,
  	"version_who_eyebrow" varchar,
  	"version_who_heading" varchar,
  	"version_who_vision" varchar,
  	"version_who_mission_heading" varchar,
  	"version_values_section_eyebrow" varchar,
  	"version_values_section_heading" varchar,
  	"version_values_section_lead" varchar,
  	"version_businesses_eyebrow" varchar,
  	"version_businesses_heading" varchar,
  	"version_businesses_lead" varchar,
  	"version_journey_eyebrow" varchar,
  	"version_journey_heading" varchar,
  	"version_journey_lead" varchar,
  	"version_outreach_eyebrow" varchar,
  	"version_outreach_heading" varchar,
  	"version_outreach_lead" varchar,
  	"version_impact_section_eyebrow" varchar,
  	"version_impact_section_heading" varchar,
  	"version_impact_section_lead" varchar,
  	"version_default_sdg_id" integer,
  	"version_cta_heading" varchar,
  	"version_cta_text" varchar,
  	"version_cta_button_label" varchar,
  	"version_cta_button_href" varchar,
  	"version_meta_title" varchar,
  	"version_meta_description" varchar,
  	"version_meta_image_id" integer,
  	"version__status" "enum__about_v_version_status" DEFAULT 'draft',
  	"version_updated_at" timestamp(3) with time zone,
  	"version_created_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"latest" boolean,
  	"autosave" boolean
  );
  
  CREATE TABLE "team_page_figures" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"figure_stat" varchar,
  	"figure_label" varchar
  );
  
  CREATE TABLE "team_page" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"hero_eyebrow" varchar,
  	"hero_title" varchar,
  	"hero_lead" varchar,
  	"hero_primary_button_label" varchar,
  	"hero_primary_button_href" varchar,
  	"hero_secondary_button_label" varchar,
  	"hero_secondary_button_href" varchar,
  	"leadership_eyebrow" varchar,
  	"leadership_heading" varchar,
  	"leadership_lead" varchar,
  	"director_id" integer,
  	"ceo_id" integer,
  	"organogram_eyebrow" varchar,
  	"organogram_heading" varchar,
  	"organogram_lead" varchar,
  	"everyone_eyebrow" varchar,
  	"everyone_heading" varchar,
  	"everyone_lead" varchar,
  	"join_heading" varchar,
  	"join_text" varchar,
  	"join_button_label" varchar,
  	"join_button_href" varchar,
  	"meta_title" varchar,
  	"meta_description" varchar,
  	"meta_image_id" integer,
  	"_status" "enum_team_page_status" DEFAULT 'draft',
  	"updated_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone
  );
  
  CREATE TABLE "_team_page_v_version_figures" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"figure_stat" varchar,
  	"figure_label" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_team_page_v" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"version_hero_eyebrow" varchar,
  	"version_hero_title" varchar,
  	"version_hero_lead" varchar,
  	"version_hero_primary_button_label" varchar,
  	"version_hero_primary_button_href" varchar,
  	"version_hero_secondary_button_label" varchar,
  	"version_hero_secondary_button_href" varchar,
  	"version_leadership_eyebrow" varchar,
  	"version_leadership_heading" varchar,
  	"version_leadership_lead" varchar,
  	"version_director_id" integer,
  	"version_ceo_id" integer,
  	"version_organogram_eyebrow" varchar,
  	"version_organogram_heading" varchar,
  	"version_organogram_lead" varchar,
  	"version_everyone_eyebrow" varchar,
  	"version_everyone_heading" varchar,
  	"version_everyone_lead" varchar,
  	"version_join_heading" varchar,
  	"version_join_text" varchar,
  	"version_join_button_label" varchar,
  	"version_join_button_href" varchar,
  	"version_meta_title" varchar,
  	"version_meta_description" varchar,
  	"version_meta_image_id" integer,
  	"version__status" "enum__team_page_v_version_status" DEFAULT 'draft',
  	"version_updated_at" timestamp(3) with time zone,
  	"version_created_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"latest" boolean,
  	"autosave" boolean
  );
  
  CREATE TABLE "contact_page_guidance" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"business" "enum_contact_page_guidance_business",
  	"text" varchar
  );
  
  CREATE TABLE "contact_page" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"hero_eyebrow" varchar,
  	"hero_title" varchar,
  	"hero_lead" varchar,
  	"hero_primary_button_label" varchar,
  	"hero_primary_button_href" varchar,
  	"hero_secondary_button_label" varchar,
  	"hero_secondary_button_href" varchar,
  	"quick_cards_call_label" varchar,
  	"quick_cards_email_label" varchar,
  	"quick_cards_visit_label" varchar,
  	"quick_cards_directions_label" varchar,
  	"form_eyebrow" varchar,
  	"form_heading" varchar,
  	"form_lead" varchar,
  	"success_message" varchar,
  	"error_message" varchar,
  	"social_eyebrow" varchar,
  	"social_heading" varchar,
  	"social_lead" varchar,
  	"hotel_eyebrow" varchar,
  	"hotel_heading" varchar,
  	"hotel_lead" varchar,
  	"faq_eyebrow" varchar,
  	"faq_heading" varchar,
  	"faq_lead" varchar,
  	"meta_title" varchar,
  	"meta_description" varchar,
  	"meta_image_id" integer,
  	"_status" "enum_contact_page_status" DEFAULT 'draft',
  	"updated_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone
  );
  
  CREATE TABLE "_contact_page_v_version_guidance" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"business" "enum__contact_page_v_version_guidance_business",
  	"text" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_contact_page_v" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"version_hero_eyebrow" varchar,
  	"version_hero_title" varchar,
  	"version_hero_lead" varchar,
  	"version_hero_primary_button_label" varchar,
  	"version_hero_primary_button_href" varchar,
  	"version_hero_secondary_button_label" varchar,
  	"version_hero_secondary_button_href" varchar,
  	"version_quick_cards_call_label" varchar,
  	"version_quick_cards_email_label" varchar,
  	"version_quick_cards_visit_label" varchar,
  	"version_quick_cards_directions_label" varchar,
  	"version_form_eyebrow" varchar,
  	"version_form_heading" varchar,
  	"version_form_lead" varchar,
  	"version_success_message" varchar,
  	"version_error_message" varchar,
  	"version_social_eyebrow" varchar,
  	"version_social_heading" varchar,
  	"version_social_lead" varchar,
  	"version_hotel_eyebrow" varchar,
  	"version_hotel_heading" varchar,
  	"version_hotel_lead" varchar,
  	"version_faq_eyebrow" varchar,
  	"version_faq_heading" varchar,
  	"version_faq_lead" varchar,
  	"version_meta_title" varchar,
  	"version_meta_description" varchar,
  	"version_meta_image_id" integer,
  	"version__status" "enum__contact_page_v_version_status" DEFAULT 'draft',
  	"version_updated_at" timestamp(3) with time zone,
  	"version_created_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"latest" boolean,
  	"autosave" boolean
  );
  
  CREATE TABLE "projects_page_figures" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"figure_stat" varchar,
  	"figure_label" varchar
  );
  
  CREATE TABLE "projects_page" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"hero_eyebrow" varchar,
  	"hero_title" varchar,
  	"hero_lead" varchar,
  	"hero_primary_button_label" varchar,
  	"hero_primary_button_href" varchar,
  	"hero_secondary_button_label" varchar,
  	"hero_secondary_button_href" varchar,
  	"clients_eyebrow" varchar,
  	"clients_heading" varchar,
  	"clients_lead" varchar,
  	"case_studies_eyebrow" varchar,
  	"case_studies_heading" varchar,
  	"case_studies_lead" varchar,
  	"explorer_eyebrow" varchar,
  	"explorer_heading" varchar,
  	"explorer_lead" varchar,
  	"documents_eyebrow" varchar,
  	"documents_heading" varchar,
  	"documents_lead" varchar,
  	"growth_eyebrow" varchar,
  	"growth_heading" varchar,
  	"growth_lead" varchar,
  	"growth_caveat" varchar,
  	"recognition_eyebrow" varchar,
  	"recognition_heading" varchar,
  	"recognition_lead" varchar,
  	"cta_heading" varchar,
  	"cta_text" varchar,
  	"cta_button_label" varchar,
  	"cta_button_href" varchar,
  	"meta_title" varchar,
  	"meta_description" varchar,
  	"meta_image_id" integer,
  	"_status" "enum_projects_page_status" DEFAULT 'draft',
  	"updated_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone
  );
  
  CREATE TABLE "_projects_page_v_version_figures" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"figure_stat" varchar,
  	"figure_label" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_projects_page_v" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"version_hero_eyebrow" varchar,
  	"version_hero_title" varchar,
  	"version_hero_lead" varchar,
  	"version_hero_primary_button_label" varchar,
  	"version_hero_primary_button_href" varchar,
  	"version_hero_secondary_button_label" varchar,
  	"version_hero_secondary_button_href" varchar,
  	"version_clients_eyebrow" varchar,
  	"version_clients_heading" varchar,
  	"version_clients_lead" varchar,
  	"version_case_studies_eyebrow" varchar,
  	"version_case_studies_heading" varchar,
  	"version_case_studies_lead" varchar,
  	"version_explorer_eyebrow" varchar,
  	"version_explorer_heading" varchar,
  	"version_explorer_lead" varchar,
  	"version_documents_eyebrow" varchar,
  	"version_documents_heading" varchar,
  	"version_documents_lead" varchar,
  	"version_growth_eyebrow" varchar,
  	"version_growth_heading" varchar,
  	"version_growth_lead" varchar,
  	"version_growth_caveat" varchar,
  	"version_recognition_eyebrow" varchar,
  	"version_recognition_heading" varchar,
  	"version_recognition_lead" varchar,
  	"version_cta_heading" varchar,
  	"version_cta_text" varchar,
  	"version_cta_button_label" varchar,
  	"version_cta_button_href" varchar,
  	"version_meta_title" varchar,
  	"version_meta_description" varchar,
  	"version_meta_image_id" integer,
  	"version__status" "enum__projects_page_v_version_status" DEFAULT 'draft',
  	"version_updated_at" timestamp(3) with time zone,
  	"version_created_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"latest" boolean,
  	"autosave" boolean
  );
  
  CREATE TABLE "careers_page" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"hero_eyebrow" varchar,
  	"hero_title" varchar,
  	"hero_lead" varchar,
  	"hero_primary_button_label" varchar,
  	"hero_primary_button_href" varchar,
  	"hero_secondary_button_label" varchar,
  	"hero_secondary_button_href" varchar,
  	"intro" jsonb,
  	"roles_eyebrow" varchar,
  	"roles_heading" varchar,
  	"roles_lead" varchar,
  	"no_roles_text" varchar,
  	"apply_eyebrow" varchar,
  	"apply_heading" varchar,
  	"apply_lead" varchar,
  	"cta_heading" varchar,
  	"cta_text" varchar,
  	"cta_button_label" varchar,
  	"cta_button_href" varchar,
  	"meta_title" varchar,
  	"meta_description" varchar,
  	"meta_image_id" integer,
  	"_status" "enum_careers_page_status" DEFAULT 'draft',
  	"updated_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone
  );
  
  CREATE TABLE "_careers_page_v" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"version_hero_eyebrow" varchar,
  	"version_hero_title" varchar,
  	"version_hero_lead" varchar,
  	"version_hero_primary_button_label" varchar,
  	"version_hero_primary_button_href" varchar,
  	"version_hero_secondary_button_label" varchar,
  	"version_hero_secondary_button_href" varchar,
  	"version_intro" jsonb,
  	"version_roles_eyebrow" varchar,
  	"version_roles_heading" varchar,
  	"version_roles_lead" varchar,
  	"version_no_roles_text" varchar,
  	"version_apply_eyebrow" varchar,
  	"version_apply_heading" varchar,
  	"version_apply_lead" varchar,
  	"version_cta_heading" varchar,
  	"version_cta_text" varchar,
  	"version_cta_button_label" varchar,
  	"version_cta_button_href" varchar,
  	"version_meta_title" varchar,
  	"version_meta_description" varchar,
  	"version_meta_image_id" integer,
  	"version__status" "enum__careers_page_v_version_status" DEFAULT 'draft',
  	"version_updated_at" timestamp(3) with time zone,
  	"version_created_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"latest" boolean,
  	"autosave" boolean
  );
  
  CREATE TABLE "privacy_page" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"title" varchar,
  	"updated" timestamp(3) with time zone,
  	"body" jsonb,
  	"meta_title" varchar,
  	"meta_description" varchar,
  	"meta_image_id" integer,
  	"_status" "enum_privacy_page_status" DEFAULT 'draft',
  	"updated_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone
  );
  
  CREATE TABLE "_privacy_page_v" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"version_title" varchar,
  	"version_updated" timestamp(3) with time zone,
  	"version_body" jsonb,
  	"version_meta_title" varchar,
  	"version_meta_description" varchar,
  	"version_meta_image_id" integer,
  	"version__status" "enum__privacy_page_v_version_status" DEFAULT 'draft',
  	"version_updated_at" timestamp(3) with time zone,
  	"version_created_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"latest" boolean,
  	"autosave" boolean
  );
  
  ALTER TABLE "payload_locked_documents_rels" ADD COLUMN "businesses_id" integer;
  ALTER TABLE "payload_locked_documents_rels" ADD COLUMN "projects_id" integer;
  ALTER TABLE "payload_locked_documents_rels" ADD COLUMN "case_studies_id" integer;
  ALTER TABLE "payload_locked_documents_rels" ADD COLUMN "documents_id" integer;
  ALTER TABLE "payload_locked_documents_rels" ADD COLUMN "clients_id" integer;
  ALTER TABLE "payload_locked_documents_rels" ADD COLUMN "people_id" integer;
  ALTER TABLE "payload_locked_documents_rels" ADD COLUMN "units_id" integer;
  ALTER TABLE "payload_locked_documents_rels" ADD COLUMN "milestones_id" integer;
  ALTER TABLE "payload_locked_documents_rels" ADD COLUMN "recognitions_id" integer;
  ALTER TABLE "payload_locked_documents_rels" ADD COLUMN "issuers_id" integer;
  ALTER TABLE "payload_locked_documents_rels" ADD COLUMN "districts_id" integer;
  ALTER TABLE "payload_locked_documents_rels" ADD COLUMN "locations_id" integer;
  ALTER TABLE "payload_locked_documents_rels" ADD COLUMN "sdgs_id" integer;
  ALTER TABLE "payload_locked_documents_rels" ADD COLUMN "faqs_id" integer;
  ALTER TABLE "payload_locked_documents_rels" ADD COLUMN "jobs_id" integer;
  ALTER TABLE "payload_locked_documents_rels" ADD COLUMN "rooms_id" integer;
  ALTER TABLE "payload_locked_documents_rels" ADD COLUMN "facilities_id" integer;
  ALTER TABLE "payload_locked_documents_rels" ADD COLUMN "differentiators_id" integer;
  ALTER TABLE "payload_locked_documents_rels" ADD COLUMN "experiences_id" integer;
  ALTER TABLE "payload_locked_documents_rels" ADD COLUMN "packages_id" integer;
  ALTER TABLE "payload_locked_documents_rels" ADD COLUMN "reviews_id" integer;
  ALTER TABLE "payload_locked_documents_rels" ADD COLUMN "kalam_places_id" integer;
  ALTER TABLE "payload_locked_documents_rels" ADD COLUMN "kalam_distances_id" integer;
  ALTER TABLE "payload_locked_documents_rels" ADD COLUMN "farms_id" integer;
  ALTER TABLE "payload_locked_documents_rels" ADD COLUMN "biosecurity_zones_id" integer;
  ALTER TABLE "payload_locked_documents_rels" ADD COLUMN "environment_items_id" integer;
  ALTER TABLE "payload_locked_documents_rels" ADD COLUMN "cycle_steps_id" integer;
  ALTER TABLE "payload_locked_documents_rels" ADD COLUMN "enquiries_id" integer;
  ALTER TABLE "payload_locked_documents_rels" ADD COLUMN "applications_id" integer;
  ALTER TABLE "site_settings" ADD COLUMN "office_hours" varchar;
  ALTER TABLE "site_settings" ADD COLUMN "whatsapp" varchar;
  ALTER TABLE "site_settings" ADD COLUMN "directions_url" varchar;
  ALTER TABLE "businesses_hero_figs" ADD CONSTRAINT "businesses_hero_figs_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."businesses"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "businesses_hero_photos" ADD CONSTRAINT "businesses_hero_photos_photo_id_media_id_fk" FOREIGN KEY ("photo_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "businesses_hero_photos" ADD CONSTRAINT "businesses_hero_photos_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."businesses"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "businesses_overview_body" ADD CONSTRAINT "businesses_overview_body_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."businesses"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "businesses_overview_partners" ADD CONSTRAINT "businesses_overview_partners_client_id_clients_id_fk" FOREIGN KEY ("client_id") REFERENCES "public"."clients"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "businesses_overview_partners" ADD CONSTRAINT "businesses_overview_partners_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."businesses"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "businesses_overview_serve" ADD CONSTRAINT "businesses_overview_serve_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."businesses"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "businesses_services_delivers" ADD CONSTRAINT "businesses_services_delivers_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."businesses_services"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "businesses_services_examples" ADD CONSTRAINT "businesses_services_examples_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."businesses_services"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "businesses_services" ADD CONSTRAINT "businesses_services_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."businesses"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "businesses_steps_bullets" ADD CONSTRAINT "businesses_steps_bullets_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."businesses_steps"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "businesses_steps" ADD CONSTRAINT "businesses_steps_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."businesses"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "businesses_flag_nums" ADD CONSTRAINT "businesses_flag_nums_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."businesses"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "businesses_flag_bars" ADD CONSTRAINT "businesses_flag_bars_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."businesses"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "businesses_own_sites_photos" ADD CONSTRAINT "businesses_own_sites_photos_photo_id_media_id_fk" FOREIGN KEY ("photo_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "businesses_own_sites_photos" ADD CONSTRAINT "businesses_own_sites_photos_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."businesses_own_sites"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "businesses_own_sites" ADD CONSTRAINT "businesses_own_sites_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."businesses"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "businesses_gallery" ADD CONSTRAINT "businesses_gallery_image_id_media_id_fk" FOREIGN KEY ("image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "businesses_gallery" ADD CONSTRAINT "businesses_gallery_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."businesses"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "businesses_map_types" ADD CONSTRAINT "businesses_map_types_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."businesses"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "businesses_map_sites_items" ADD CONSTRAINT "businesses_map_sites_items_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."businesses_map_sites"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "businesses_map_sites" ADD CONSTRAINT "businesses_map_sites_location_id_locations_id_fk" FOREIGN KEY ("location_id") REFERENCES "public"."locations"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "businesses_map_sites" ADD CONSTRAINT "businesses_map_sites_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."businesses"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "businesses_impact" ADD CONSTRAINT "businesses_impact_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."businesses"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "businesses_sdgs" ADD CONSTRAINT "businesses_sdgs_sdg_id_sdgs_id_fk" FOREIGN KEY ("sdg_id") REFERENCES "public"."sdgs"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "businesses_sdgs" ADD CONSTRAINT "businesses_sdgs_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."businesses"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "businesses_om_contracts" ADD CONSTRAINT "businesses_om_contracts_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."businesses"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "businesses_om_story" ADD CONSTRAINT "businesses_om_story_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."businesses"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "businesses_om_gantt" ADD CONSTRAINT "businesses_om_gantt_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."businesses"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "businesses_om_stations_facts" ADD CONSTRAINT "businesses_om_stations_facts_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."businesses_om_stations"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "businesses_om_stations" ADD CONSTRAINT "businesses_om_stations_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."businesses"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "businesses_om_route_facts" ADD CONSTRAINT "businesses_om_route_facts_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."businesses"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "businesses_farm_pillars" ADD CONSTRAINT "businesses_farm_pillars_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."businesses"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "businesses_farm_between_flocks" ADD CONSTRAINT "businesses_farm_between_flocks_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."businesses"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "businesses" ADD CONSTRAINT "businesses_logo_light_id_media_id_fk" FOREIGN KEY ("logo_light_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "businesses" ADD CONSTRAINT "businesses_logo_dark_id_media_id_fk" FOREIGN KEY ("logo_dark_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "businesses" ADD CONSTRAINT "businesses_card_image_id_media_id_fk" FOREIGN KEY ("card_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "businesses" ADD CONSTRAINT "businesses_head_id_people_id_fk" FOREIGN KEY ("head_id") REFERENCES "public"."people"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "businesses" ADD CONSTRAINT "businesses_meta_image_id_media_id_fk" FOREIGN KEY ("meta_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "businesses" ADD CONSTRAINT "businesses_rule_override_by_id_users_id_fk" FOREIGN KEY ("rule_override_by_id") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "businesses_rels" ADD CONSTRAINT "businesses_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."businesses"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "businesses_rels" ADD CONSTRAINT "businesses_rels_projects_fk" FOREIGN KEY ("projects_id") REFERENCES "public"."projects"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "businesses_rels" ADD CONSTRAINT "businesses_rels_milestones_fk" FOREIGN KEY ("milestones_id") REFERENCES "public"."milestones"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "businesses_rels" ADD CONSTRAINT "businesses_rels_people_fk" FOREIGN KEY ("people_id") REFERENCES "public"."people"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_businesses_v_version_hero_figs" ADD CONSTRAINT "_businesses_v_version_hero_figs_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_businesses_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_businesses_v_version_hero_photos" ADD CONSTRAINT "_businesses_v_version_hero_photos_photo_id_media_id_fk" FOREIGN KEY ("photo_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_businesses_v_version_hero_photos" ADD CONSTRAINT "_businesses_v_version_hero_photos_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_businesses_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_businesses_v_version_overview_body" ADD CONSTRAINT "_businesses_v_version_overview_body_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_businesses_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_businesses_v_version_overview_partners" ADD CONSTRAINT "_businesses_v_version_overview_partners_client_id_clients_id_fk" FOREIGN KEY ("client_id") REFERENCES "public"."clients"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_businesses_v_version_overview_partners" ADD CONSTRAINT "_businesses_v_version_overview_partners_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_businesses_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_businesses_v_version_overview_serve" ADD CONSTRAINT "_businesses_v_version_overview_serve_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_businesses_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_businesses_v_version_services_delivers" ADD CONSTRAINT "_businesses_v_version_services_delivers_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_businesses_v_version_services"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_businesses_v_version_services_examples" ADD CONSTRAINT "_businesses_v_version_services_examples_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_businesses_v_version_services"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_businesses_v_version_services" ADD CONSTRAINT "_businesses_v_version_services_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_businesses_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_businesses_v_version_steps_bullets" ADD CONSTRAINT "_businesses_v_version_steps_bullets_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_businesses_v_version_steps"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_businesses_v_version_steps" ADD CONSTRAINT "_businesses_v_version_steps_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_businesses_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_businesses_v_version_flag_nums" ADD CONSTRAINT "_businesses_v_version_flag_nums_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_businesses_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_businesses_v_version_flag_bars" ADD CONSTRAINT "_businesses_v_version_flag_bars_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_businesses_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_businesses_v_version_own_sites_photos" ADD CONSTRAINT "_businesses_v_version_own_sites_photos_photo_id_media_id_fk" FOREIGN KEY ("photo_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_businesses_v_version_own_sites_photos" ADD CONSTRAINT "_businesses_v_version_own_sites_photos_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_businesses_v_version_own_sites"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_businesses_v_version_own_sites" ADD CONSTRAINT "_businesses_v_version_own_sites_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_businesses_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_businesses_v_version_gallery" ADD CONSTRAINT "_businesses_v_version_gallery_image_id_media_id_fk" FOREIGN KEY ("image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_businesses_v_version_gallery" ADD CONSTRAINT "_businesses_v_version_gallery_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_businesses_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_businesses_v_version_map_types" ADD CONSTRAINT "_businesses_v_version_map_types_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_businesses_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_businesses_v_version_map_sites_items" ADD CONSTRAINT "_businesses_v_version_map_sites_items_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_businesses_v_version_map_sites"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_businesses_v_version_map_sites" ADD CONSTRAINT "_businesses_v_version_map_sites_location_id_locations_id_fk" FOREIGN KEY ("location_id") REFERENCES "public"."locations"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_businesses_v_version_map_sites" ADD CONSTRAINT "_businesses_v_version_map_sites_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_businesses_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_businesses_v_version_impact" ADD CONSTRAINT "_businesses_v_version_impact_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_businesses_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_businesses_v_version_sdgs" ADD CONSTRAINT "_businesses_v_version_sdgs_sdg_id_sdgs_id_fk" FOREIGN KEY ("sdg_id") REFERENCES "public"."sdgs"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_businesses_v_version_sdgs" ADD CONSTRAINT "_businesses_v_version_sdgs_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_businesses_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_businesses_v_version_om_contracts" ADD CONSTRAINT "_businesses_v_version_om_contracts_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_businesses_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_businesses_v_version_om_story" ADD CONSTRAINT "_businesses_v_version_om_story_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_businesses_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_businesses_v_version_om_gantt" ADD CONSTRAINT "_businesses_v_version_om_gantt_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_businesses_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_businesses_v_version_om_stations_facts" ADD CONSTRAINT "_businesses_v_version_om_stations_facts_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_businesses_v_version_om_stations"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_businesses_v_version_om_stations" ADD CONSTRAINT "_businesses_v_version_om_stations_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_businesses_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_businesses_v_version_om_route_facts" ADD CONSTRAINT "_businesses_v_version_om_route_facts_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_businesses_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_businesses_v_version_farm_pillars" ADD CONSTRAINT "_businesses_v_version_farm_pillars_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_businesses_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_businesses_v_version_farm_between_flocks" ADD CONSTRAINT "_businesses_v_version_farm_between_flocks_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_businesses_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_businesses_v" ADD CONSTRAINT "_businesses_v_parent_id_businesses_id_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."businesses"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_businesses_v" ADD CONSTRAINT "_businesses_v_version_logo_light_id_media_id_fk" FOREIGN KEY ("version_logo_light_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_businesses_v" ADD CONSTRAINT "_businesses_v_version_logo_dark_id_media_id_fk" FOREIGN KEY ("version_logo_dark_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_businesses_v" ADD CONSTRAINT "_businesses_v_version_card_image_id_media_id_fk" FOREIGN KEY ("version_card_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_businesses_v" ADD CONSTRAINT "_businesses_v_version_head_id_people_id_fk" FOREIGN KEY ("version_head_id") REFERENCES "public"."people"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_businesses_v" ADD CONSTRAINT "_businesses_v_version_meta_image_id_media_id_fk" FOREIGN KEY ("version_meta_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_businesses_v" ADD CONSTRAINT "_businesses_v_version_rule_override_by_id_users_id_fk" FOREIGN KEY ("version_rule_override_by_id") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_businesses_v_rels" ADD CONSTRAINT "_businesses_v_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."_businesses_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_businesses_v_rels" ADD CONSTRAINT "_businesses_v_rels_projects_fk" FOREIGN KEY ("projects_id") REFERENCES "public"."projects"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_businesses_v_rels" ADD CONSTRAINT "_businesses_v_rels_milestones_fk" FOREIGN KEY ("milestones_id") REFERENCES "public"."milestones"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_businesses_v_rels" ADD CONSTRAINT "_businesses_v_rels_people_fk" FOREIGN KEY ("people_id") REFERENCES "public"."people"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "projects_regions" ADD CONSTRAINT "projects_regions_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."projects"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "projects_sites" ADD CONSTRAINT "projects_sites_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."projects"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "projects_photos" ADD CONSTRAINT "projects_photos_photo_id_media_id_fk" FOREIGN KEY ("photo_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "projects_photos" ADD CONSTRAINT "projects_photos_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."projects"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "projects" ADD CONSTRAINT "projects_meta_image_id_media_id_fk" FOREIGN KEY ("meta_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "projects" ADD CONSTRAINT "projects_rule_override_by_id_users_id_fk" FOREIGN KEY ("rule_override_by_id") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "projects_rels" ADD CONSTRAINT "projects_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."projects"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "projects_rels" ADD CONSTRAINT "projects_rels_businesses_fk" FOREIGN KEY ("businesses_id") REFERENCES "public"."businesses"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_projects_v_version_regions" ADD CONSTRAINT "_projects_v_version_regions_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."_projects_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_projects_v_version_sites" ADD CONSTRAINT "_projects_v_version_sites_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_projects_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_projects_v_version_photos" ADD CONSTRAINT "_projects_v_version_photos_photo_id_media_id_fk" FOREIGN KEY ("photo_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_projects_v_version_photos" ADD CONSTRAINT "_projects_v_version_photos_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_projects_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_projects_v" ADD CONSTRAINT "_projects_v_parent_id_projects_id_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."projects"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_projects_v" ADD CONSTRAINT "_projects_v_version_meta_image_id_media_id_fk" FOREIGN KEY ("version_meta_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_projects_v" ADD CONSTRAINT "_projects_v_version_rule_override_by_id_users_id_fk" FOREIGN KEY ("version_rule_override_by_id") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_projects_v_rels" ADD CONSTRAINT "_projects_v_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."_projects_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_projects_v_rels" ADD CONSTRAINT "_projects_v_rels_businesses_fk" FOREIGN KEY ("businesses_id") REFERENCES "public"."businesses"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "case_studies_facts" ADD CONSTRAINT "case_studies_facts_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."case_studies"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "case_studies_numbers" ADD CONSTRAINT "case_studies_numbers_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."case_studies"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "case_studies_stages" ADD CONSTRAINT "case_studies_stages_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."case_studies"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "case_studies" ADD CONSTRAINT "case_studies_business_id_businesses_id_fk" FOREIGN KEY ("business_id") REFERENCES "public"."businesses"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "case_studies" ADD CONSTRAINT "case_studies_image_id_media_id_fk" FOREIGN KEY ("image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "case_studies" ADD CONSTRAINT "case_studies_related_project_id_projects_id_fk" FOREIGN KEY ("related_project_id") REFERENCES "public"."projects"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "case_studies" ADD CONSTRAINT "case_studies_meta_image_id_media_id_fk" FOREIGN KEY ("meta_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "case_studies" ADD CONSTRAINT "case_studies_rule_override_by_id_users_id_fk" FOREIGN KEY ("rule_override_by_id") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_case_studies_v_version_facts" ADD CONSTRAINT "_case_studies_v_version_facts_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_case_studies_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_case_studies_v_version_numbers" ADD CONSTRAINT "_case_studies_v_version_numbers_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_case_studies_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_case_studies_v_version_stages" ADD CONSTRAINT "_case_studies_v_version_stages_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_case_studies_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_case_studies_v" ADD CONSTRAINT "_case_studies_v_parent_id_case_studies_id_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."case_studies"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_case_studies_v" ADD CONSTRAINT "_case_studies_v_version_business_id_businesses_id_fk" FOREIGN KEY ("version_business_id") REFERENCES "public"."businesses"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_case_studies_v" ADD CONSTRAINT "_case_studies_v_version_image_id_media_id_fk" FOREIGN KEY ("version_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_case_studies_v" ADD CONSTRAINT "_case_studies_v_version_related_project_id_projects_id_fk" FOREIGN KEY ("version_related_project_id") REFERENCES "public"."projects"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_case_studies_v" ADD CONSTRAINT "_case_studies_v_version_meta_image_id_media_id_fk" FOREIGN KEY ("version_meta_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_case_studies_v" ADD CONSTRAINT "_case_studies_v_version_rule_override_by_id_users_id_fk" FOREIGN KEY ("version_rule_override_by_id") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "documents" ADD CONSTRAINT "documents_project_id_projects_id_fk" FOREIGN KEY ("project_id") REFERENCES "public"."projects"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "documents" ADD CONSTRAINT "documents_redaction_checked_by_id_users_id_fk" FOREIGN KEY ("redaction_checked_by_id") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_documents_v" ADD CONSTRAINT "_documents_v_parent_id_documents_id_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."documents"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_documents_v" ADD CONSTRAINT "_documents_v_version_project_id_projects_id_fk" FOREIGN KEY ("version_project_id") REFERENCES "public"."projects"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_documents_v" ADD CONSTRAINT "_documents_v_version_redaction_checked_by_id_users_id_fk" FOREIGN KEY ("version_redaction_checked_by_id") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "clients" ADD CONSTRAINT "clients_logo_id_media_id_fk" FOREIGN KEY ("logo_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "people" ADD CONSTRAINT "people_photo_id_media_id_fk" FOREIGN KEY ("photo_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "people_rels" ADD CONSTRAINT "people_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."people"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "people_rels" ADD CONSTRAINT "people_rels_units_fk" FOREIGN KEY ("units_id") REFERENCES "public"."units"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_people_v" ADD CONSTRAINT "_people_v_parent_id_people_id_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."people"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_people_v" ADD CONSTRAINT "_people_v_version_photo_id_media_id_fk" FOREIGN KEY ("version_photo_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_people_v_rels" ADD CONSTRAINT "_people_v_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."_people_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_people_v_rels" ADD CONSTRAINT "_people_v_rels_units_fk" FOREIGN KEY ("units_id") REFERENCES "public"."units"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "units" ADD CONSTRAINT "units_business_id_businesses_id_fk" FOREIGN KEY ("business_id") REFERENCES "public"."businesses"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "units" ADD CONSTRAINT "units_logo_id_media_id_fk" FOREIGN KEY ("logo_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "units" ADD CONSTRAINT "units_head_id_people_id_fk" FOREIGN KEY ("head_id") REFERENCES "public"."people"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "milestones" ADD CONSTRAINT "milestones_business_id_businesses_id_fk" FOREIGN KEY ("business_id") REFERENCES "public"."businesses"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "recognitions" ADD CONSTRAINT "recognitions_issuer_id_issuers_id_fk" FOREIGN KEY ("issuer_id") REFERENCES "public"."issuers"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "recognitions" ADD CONSTRAINT "recognitions_image_id_media_id_fk" FOREIGN KEY ("image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_recognitions_v" ADD CONSTRAINT "_recognitions_v_parent_id_recognitions_id_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."recognitions"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_recognitions_v" ADD CONSTRAINT "_recognitions_v_version_issuer_id_issuers_id_fk" FOREIGN KEY ("version_issuer_id") REFERENCES "public"."issuers"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_recognitions_v" ADD CONSTRAINT "_recognitions_v_version_image_id_media_id_fk" FOREIGN KEY ("version_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "locations_highlights" ADD CONSTRAINT "locations_highlights_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."locations"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "locations_rels" ADD CONSTRAINT "locations_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."locations"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "locations_rels" ADD CONSTRAINT "locations_rels_districts_fk" FOREIGN KEY ("districts_id") REFERENCES "public"."districts"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "locations_rels" ADD CONSTRAINT "locations_rels_businesses_fk" FOREIGN KEY ("businesses_id") REFERENCES "public"."businesses"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "sdgs" ADD CONSTRAINT "sdgs_icon_id_media_id_fk" FOREIGN KEY ("icon_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "jobs" ADD CONSTRAINT "jobs_business_id_businesses_id_fk" FOREIGN KEY ("business_id") REFERENCES "public"."businesses"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_jobs_v" ADD CONSTRAINT "_jobs_v_parent_id_jobs_id_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."jobs"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_jobs_v" ADD CONSTRAINT "_jobs_v_version_business_id_businesses_id_fk" FOREIGN KEY ("version_business_id") REFERENCES "public"."businesses"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "rooms_highlights" ADD CONSTRAINT "rooms_highlights_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."rooms"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "rooms_suitable_for" ADD CONSTRAINT "rooms_suitable_for_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."rooms"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "rooms_photos" ADD CONSTRAINT "rooms_photos_photo_id_media_id_fk" FOREIGN KEY ("photo_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "rooms_photos" ADD CONSTRAINT "rooms_photos_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."rooms"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "experiences_images" ADD CONSTRAINT "experiences_images_image_id_media_id_fk" FOREIGN KEY ("image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "experiences_images" ADD CONSTRAINT "experiences_images_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."experiences"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "packages_bullets" ADD CONSTRAINT "packages_bullets_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."packages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_reviews_v" ADD CONSTRAINT "_reviews_v_parent_id_reviews_id_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."reviews"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "kalam_places" ADD CONSTRAINT "kalam_places_image_id_media_id_fk" FOREIGN KEY ("image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "farms" ADD CONSTRAINT "farms_image_id_media_id_fk" FOREIGN KEY ("image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "biosecurity_zones_checks" ADD CONSTRAINT "biosecurity_zones_checks_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."biosecurity_zones"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "applications" ADD CONSTRAINT "applications_job_id_jobs_id_fk" FOREIGN KEY ("job_id") REFERENCES "public"."jobs"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "stats_items" ADD CONSTRAINT "stats_items_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."stats"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "stats" ADD CONSTRAINT "stats_rule_override_by_id_users_id_fk" FOREIGN KEY ("rule_override_by_id") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "solar_estimator_presets" ADD CONSTRAINT "solar_estimator_presets_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."solar_estimator"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "solar_estimator_covers" ADD CONSTRAINT "solar_estimator_covers_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."solar_estimator"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "home_slides" ADD CONSTRAINT "home_slides_image_id_media_id_fk" FOREIGN KEY ("image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "home_slides" ADD CONSTRAINT "home_slides_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."home"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "home_numbers" ADD CONSTRAINT "home_numbers_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."home"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "home_spotlight_figures" ADD CONSTRAINT "home_spotlight_figures_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."home"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "home" ADD CONSTRAINT "home_who_image_id_media_id_fk" FOREIGN KEY ("who_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "home" ADD CONSTRAINT "home_spotlight_image_id_media_id_fk" FOREIGN KEY ("spotlight_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "home" ADD CONSTRAINT "home_meta_image_id_media_id_fk" FOREIGN KEY ("meta_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_home_v_version_slides" ADD CONSTRAINT "_home_v_version_slides_image_id_media_id_fk" FOREIGN KEY ("image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_home_v_version_slides" ADD CONSTRAINT "_home_v_version_slides_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_home_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_home_v_version_numbers" ADD CONSTRAINT "_home_v_version_numbers_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_home_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_home_v_version_spotlight_figures" ADD CONSTRAINT "_home_v_version_spotlight_figures_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_home_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_home_v" ADD CONSTRAINT "_home_v_version_who_image_id_media_id_fk" FOREIGN KEY ("version_who_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_home_v" ADD CONSTRAINT "_home_v_version_spotlight_image_id_media_id_fk" FOREIGN KEY ("version_spotlight_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_home_v" ADD CONSTRAINT "_home_v_version_meta_image_id_media_id_fk" FOREIGN KEY ("version_meta_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "about_figures" ADD CONSTRAINT "about_figures_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."about"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "about_who_mission" ADD CONSTRAINT "about_who_mission_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."about"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "about_values" ADD CONSTRAINT "about_values_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."about"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "about_provinces" ADD CONSTRAINT "about_provinces_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."about"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "about_impact" ADD CONSTRAINT "about_impact_business_id_businesses_id_fk" FOREIGN KEY ("business_id") REFERENCES "public"."businesses"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "about_impact" ADD CONSTRAINT "about_impact_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."about"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "about_sdg_contributions" ADD CONSTRAINT "about_sdg_contributions_sdg_id_sdgs_id_fk" FOREIGN KEY ("sdg_id") REFERENCES "public"."sdgs"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "about_sdg_contributions" ADD CONSTRAINT "about_sdg_contributions_business_id_businesses_id_fk" FOREIGN KEY ("business_id") REFERENCES "public"."businesses"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "about_sdg_contributions" ADD CONSTRAINT "about_sdg_contributions_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."about"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "about" ADD CONSTRAINT "about_default_sdg_id_sdgs_id_fk" FOREIGN KEY ("default_sdg_id") REFERENCES "public"."sdgs"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "about" ADD CONSTRAINT "about_meta_image_id_media_id_fk" FOREIGN KEY ("meta_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_about_v_version_figures" ADD CONSTRAINT "_about_v_version_figures_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_about_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_about_v_version_who_mission" ADD CONSTRAINT "_about_v_version_who_mission_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_about_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_about_v_version_values" ADD CONSTRAINT "_about_v_version_values_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_about_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_about_v_version_provinces" ADD CONSTRAINT "_about_v_version_provinces_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_about_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_about_v_version_impact" ADD CONSTRAINT "_about_v_version_impact_business_id_businesses_id_fk" FOREIGN KEY ("business_id") REFERENCES "public"."businesses"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_about_v_version_impact" ADD CONSTRAINT "_about_v_version_impact_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_about_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_about_v_version_sdg_contributions" ADD CONSTRAINT "_about_v_version_sdg_contributions_sdg_id_sdgs_id_fk" FOREIGN KEY ("sdg_id") REFERENCES "public"."sdgs"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_about_v_version_sdg_contributions" ADD CONSTRAINT "_about_v_version_sdg_contributions_business_id_businesses_id_fk" FOREIGN KEY ("business_id") REFERENCES "public"."businesses"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_about_v_version_sdg_contributions" ADD CONSTRAINT "_about_v_version_sdg_contributions_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_about_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_about_v" ADD CONSTRAINT "_about_v_version_default_sdg_id_sdgs_id_fk" FOREIGN KEY ("version_default_sdg_id") REFERENCES "public"."sdgs"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_about_v" ADD CONSTRAINT "_about_v_version_meta_image_id_media_id_fk" FOREIGN KEY ("version_meta_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "team_page_figures" ADD CONSTRAINT "team_page_figures_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."team_page"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "team_page" ADD CONSTRAINT "team_page_director_id_people_id_fk" FOREIGN KEY ("director_id") REFERENCES "public"."people"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "team_page" ADD CONSTRAINT "team_page_ceo_id_people_id_fk" FOREIGN KEY ("ceo_id") REFERENCES "public"."people"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "team_page" ADD CONSTRAINT "team_page_meta_image_id_media_id_fk" FOREIGN KEY ("meta_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_team_page_v_version_figures" ADD CONSTRAINT "_team_page_v_version_figures_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_team_page_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_team_page_v" ADD CONSTRAINT "_team_page_v_version_director_id_people_id_fk" FOREIGN KEY ("version_director_id") REFERENCES "public"."people"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_team_page_v" ADD CONSTRAINT "_team_page_v_version_ceo_id_people_id_fk" FOREIGN KEY ("version_ceo_id") REFERENCES "public"."people"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_team_page_v" ADD CONSTRAINT "_team_page_v_version_meta_image_id_media_id_fk" FOREIGN KEY ("version_meta_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "contact_page_guidance" ADD CONSTRAINT "contact_page_guidance_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."contact_page"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "contact_page" ADD CONSTRAINT "contact_page_meta_image_id_media_id_fk" FOREIGN KEY ("meta_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_contact_page_v_version_guidance" ADD CONSTRAINT "_contact_page_v_version_guidance_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_contact_page_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_contact_page_v" ADD CONSTRAINT "_contact_page_v_version_meta_image_id_media_id_fk" FOREIGN KEY ("version_meta_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "projects_page_figures" ADD CONSTRAINT "projects_page_figures_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."projects_page"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "projects_page" ADD CONSTRAINT "projects_page_meta_image_id_media_id_fk" FOREIGN KEY ("meta_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_projects_page_v_version_figures" ADD CONSTRAINT "_projects_page_v_version_figures_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_projects_page_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_projects_page_v" ADD CONSTRAINT "_projects_page_v_version_meta_image_id_media_id_fk" FOREIGN KEY ("version_meta_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "careers_page" ADD CONSTRAINT "careers_page_meta_image_id_media_id_fk" FOREIGN KEY ("meta_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_careers_page_v" ADD CONSTRAINT "_careers_page_v_version_meta_image_id_media_id_fk" FOREIGN KEY ("version_meta_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "privacy_page" ADD CONSTRAINT "privacy_page_meta_image_id_media_id_fk" FOREIGN KEY ("meta_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_privacy_page_v" ADD CONSTRAINT "_privacy_page_v_version_meta_image_id_media_id_fk" FOREIGN KEY ("version_meta_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  CREATE INDEX "businesses_hero_figs_order_idx" ON "businesses_hero_figs" USING btree ("_order");
  CREATE INDEX "businesses_hero_figs_parent_id_idx" ON "businesses_hero_figs" USING btree ("_parent_id");
  CREATE INDEX "businesses_hero_photos_order_idx" ON "businesses_hero_photos" USING btree ("_order");
  CREATE INDEX "businesses_hero_photos_parent_id_idx" ON "businesses_hero_photos" USING btree ("_parent_id");
  CREATE INDEX "businesses_hero_photos_photo_idx" ON "businesses_hero_photos" USING btree ("photo_id");
  CREATE INDEX "businesses_overview_body_order_idx" ON "businesses_overview_body" USING btree ("_order");
  CREATE INDEX "businesses_overview_body_parent_id_idx" ON "businesses_overview_body" USING btree ("_parent_id");
  CREATE INDEX "businesses_overview_partners_order_idx" ON "businesses_overview_partners" USING btree ("_order");
  CREATE INDEX "businesses_overview_partners_parent_id_idx" ON "businesses_overview_partners" USING btree ("_parent_id");
  CREATE INDEX "businesses_overview_partners_client_idx" ON "businesses_overview_partners" USING btree ("client_id");
  CREATE INDEX "businesses_overview_serve_order_idx" ON "businesses_overview_serve" USING btree ("_order");
  CREATE INDEX "businesses_overview_serve_parent_id_idx" ON "businesses_overview_serve" USING btree ("_parent_id");
  CREATE INDEX "businesses_services_delivers_order_idx" ON "businesses_services_delivers" USING btree ("_order");
  CREATE INDEX "businesses_services_delivers_parent_id_idx" ON "businesses_services_delivers" USING btree ("_parent_id");
  CREATE INDEX "businesses_services_examples_order_idx" ON "businesses_services_examples" USING btree ("_order");
  CREATE INDEX "businesses_services_examples_parent_id_idx" ON "businesses_services_examples" USING btree ("_parent_id");
  CREATE INDEX "businesses_services_order_idx" ON "businesses_services" USING btree ("_order");
  CREATE INDEX "businesses_services_parent_id_idx" ON "businesses_services" USING btree ("_parent_id");
  CREATE INDEX "businesses_steps_bullets_order_idx" ON "businesses_steps_bullets" USING btree ("_order");
  CREATE INDEX "businesses_steps_bullets_parent_id_idx" ON "businesses_steps_bullets" USING btree ("_parent_id");
  CREATE INDEX "businesses_steps_order_idx" ON "businesses_steps" USING btree ("_order");
  CREATE INDEX "businesses_steps_parent_id_idx" ON "businesses_steps" USING btree ("_parent_id");
  CREATE INDEX "businesses_flag_nums_order_idx" ON "businesses_flag_nums" USING btree ("_order");
  CREATE INDEX "businesses_flag_nums_parent_id_idx" ON "businesses_flag_nums" USING btree ("_parent_id");
  CREATE INDEX "businesses_flag_bars_order_idx" ON "businesses_flag_bars" USING btree ("_order");
  CREATE INDEX "businesses_flag_bars_parent_id_idx" ON "businesses_flag_bars" USING btree ("_parent_id");
  CREATE INDEX "businesses_own_sites_photos_order_idx" ON "businesses_own_sites_photos" USING btree ("_order");
  CREATE INDEX "businesses_own_sites_photos_parent_id_idx" ON "businesses_own_sites_photos" USING btree ("_parent_id");
  CREATE INDEX "businesses_own_sites_photos_photo_idx" ON "businesses_own_sites_photos" USING btree ("photo_id");
  CREATE INDEX "businesses_own_sites_order_idx" ON "businesses_own_sites" USING btree ("_order");
  CREATE INDEX "businesses_own_sites_parent_id_idx" ON "businesses_own_sites" USING btree ("_parent_id");
  CREATE INDEX "businesses_gallery_order_idx" ON "businesses_gallery" USING btree ("_order");
  CREATE INDEX "businesses_gallery_parent_id_idx" ON "businesses_gallery" USING btree ("_parent_id");
  CREATE INDEX "businesses_gallery_image_idx" ON "businesses_gallery" USING btree ("image_id");
  CREATE INDEX "businesses_map_types_order_idx" ON "businesses_map_types" USING btree ("_order");
  CREATE INDEX "businesses_map_types_parent_id_idx" ON "businesses_map_types" USING btree ("_parent_id");
  CREATE INDEX "businesses_map_sites_items_order_idx" ON "businesses_map_sites_items" USING btree ("_order");
  CREATE INDEX "businesses_map_sites_items_parent_id_idx" ON "businesses_map_sites_items" USING btree ("_parent_id");
  CREATE INDEX "businesses_map_sites_order_idx" ON "businesses_map_sites" USING btree ("_order");
  CREATE INDEX "businesses_map_sites_parent_id_idx" ON "businesses_map_sites" USING btree ("_parent_id");
  CREATE INDEX "businesses_map_sites_location_idx" ON "businesses_map_sites" USING btree ("location_id");
  CREATE INDEX "businesses_impact_order_idx" ON "businesses_impact" USING btree ("_order");
  CREATE INDEX "businesses_impact_parent_id_idx" ON "businesses_impact" USING btree ("_parent_id");
  CREATE INDEX "businesses_sdgs_order_idx" ON "businesses_sdgs" USING btree ("_order");
  CREATE INDEX "businesses_sdgs_parent_id_idx" ON "businesses_sdgs" USING btree ("_parent_id");
  CREATE INDEX "businesses_sdgs_sdg_idx" ON "businesses_sdgs" USING btree ("sdg_id");
  CREATE INDEX "businesses_om_contracts_order_idx" ON "businesses_om_contracts" USING btree ("_order");
  CREATE INDEX "businesses_om_contracts_parent_id_idx" ON "businesses_om_contracts" USING btree ("_parent_id");
  CREATE INDEX "businesses_om_story_order_idx" ON "businesses_om_story" USING btree ("_order");
  CREATE INDEX "businesses_om_story_parent_id_idx" ON "businesses_om_story" USING btree ("_parent_id");
  CREATE INDEX "businesses_om_gantt_order_idx" ON "businesses_om_gantt" USING btree ("_order");
  CREATE INDEX "businesses_om_gantt_parent_id_idx" ON "businesses_om_gantt" USING btree ("_parent_id");
  CREATE INDEX "businesses_om_stations_facts_order_idx" ON "businesses_om_stations_facts" USING btree ("_order");
  CREATE INDEX "businesses_om_stations_facts_parent_id_idx" ON "businesses_om_stations_facts" USING btree ("_parent_id");
  CREATE INDEX "businesses_om_stations_order_idx" ON "businesses_om_stations" USING btree ("_order");
  CREATE INDEX "businesses_om_stations_parent_id_idx" ON "businesses_om_stations" USING btree ("_parent_id");
  CREATE INDEX "businesses_om_route_facts_order_idx" ON "businesses_om_route_facts" USING btree ("_order");
  CREATE INDEX "businesses_om_route_facts_parent_id_idx" ON "businesses_om_route_facts" USING btree ("_parent_id");
  CREATE INDEX "businesses_farm_pillars_order_idx" ON "businesses_farm_pillars" USING btree ("_order");
  CREATE INDEX "businesses_farm_pillars_parent_id_idx" ON "businesses_farm_pillars" USING btree ("_parent_id");
  CREATE INDEX "businesses_farm_between_flocks_order_idx" ON "businesses_farm_between_flocks" USING btree ("_order");
  CREATE INDEX "businesses_farm_between_flocks_parent_id_idx" ON "businesses_farm_between_flocks" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "businesses_kind_idx" ON "businesses" USING btree ("kind");
  CREATE INDEX "businesses_logo_light_idx" ON "businesses" USING btree ("logo_light_id");
  CREATE INDEX "businesses_logo_dark_idx" ON "businesses" USING btree ("logo_dark_id");
  CREATE INDEX "businesses_card_image_idx" ON "businesses" USING btree ("card_image_id");
  CREATE INDEX "businesses_head_idx" ON "businesses" USING btree ("head_id");
  CREATE INDEX "businesses_meta_meta_image_idx" ON "businesses" USING btree ("meta_image_id");
  CREATE UNIQUE INDEX "businesses_slug_idx" ON "businesses" USING btree ("slug");
  CREATE INDEX "businesses_order_idx" ON "businesses" USING btree ("order");
  CREATE INDEX "businesses_rule_override_rule_override_by_idx" ON "businesses" USING btree ("rule_override_by_id");
  CREATE INDEX "businesses_updated_at_idx" ON "businesses" USING btree ("updated_at");
  CREATE INDEX "businesses_created_at_idx" ON "businesses" USING btree ("created_at");
  CREATE INDEX "businesses__status_idx" ON "businesses" USING btree ("_status");
  CREATE INDEX "businesses_rels_order_idx" ON "businesses_rels" USING btree ("order");
  CREATE INDEX "businesses_rels_parent_idx" ON "businesses_rels" USING btree ("parent_id");
  CREATE INDEX "businesses_rels_path_idx" ON "businesses_rels" USING btree ("path");
  CREATE INDEX "businesses_rels_projects_id_idx" ON "businesses_rels" USING btree ("projects_id");
  CREATE INDEX "businesses_rels_milestones_id_idx" ON "businesses_rels" USING btree ("milestones_id");
  CREATE INDEX "businesses_rels_people_id_idx" ON "businesses_rels" USING btree ("people_id");
  CREATE INDEX "_businesses_v_version_hero_figs_order_idx" ON "_businesses_v_version_hero_figs" USING btree ("_order");
  CREATE INDEX "_businesses_v_version_hero_figs_parent_id_idx" ON "_businesses_v_version_hero_figs" USING btree ("_parent_id");
  CREATE INDEX "_businesses_v_version_hero_photos_order_idx" ON "_businesses_v_version_hero_photos" USING btree ("_order");
  CREATE INDEX "_businesses_v_version_hero_photos_parent_id_idx" ON "_businesses_v_version_hero_photos" USING btree ("_parent_id");
  CREATE INDEX "_businesses_v_version_hero_photos_photo_idx" ON "_businesses_v_version_hero_photos" USING btree ("photo_id");
  CREATE INDEX "_businesses_v_version_overview_body_order_idx" ON "_businesses_v_version_overview_body" USING btree ("_order");
  CREATE INDEX "_businesses_v_version_overview_body_parent_id_idx" ON "_businesses_v_version_overview_body" USING btree ("_parent_id");
  CREATE INDEX "_businesses_v_version_overview_partners_order_idx" ON "_businesses_v_version_overview_partners" USING btree ("_order");
  CREATE INDEX "_businesses_v_version_overview_partners_parent_id_idx" ON "_businesses_v_version_overview_partners" USING btree ("_parent_id");
  CREATE INDEX "_businesses_v_version_overview_partners_client_idx" ON "_businesses_v_version_overview_partners" USING btree ("client_id");
  CREATE INDEX "_businesses_v_version_overview_serve_order_idx" ON "_businesses_v_version_overview_serve" USING btree ("_order");
  CREATE INDEX "_businesses_v_version_overview_serve_parent_id_idx" ON "_businesses_v_version_overview_serve" USING btree ("_parent_id");
  CREATE INDEX "_businesses_v_version_services_delivers_order_idx" ON "_businesses_v_version_services_delivers" USING btree ("_order");
  CREATE INDEX "_businesses_v_version_services_delivers_parent_id_idx" ON "_businesses_v_version_services_delivers" USING btree ("_parent_id");
  CREATE INDEX "_businesses_v_version_services_examples_order_idx" ON "_businesses_v_version_services_examples" USING btree ("_order");
  CREATE INDEX "_businesses_v_version_services_examples_parent_id_idx" ON "_businesses_v_version_services_examples" USING btree ("_parent_id");
  CREATE INDEX "_businesses_v_version_services_order_idx" ON "_businesses_v_version_services" USING btree ("_order");
  CREATE INDEX "_businesses_v_version_services_parent_id_idx" ON "_businesses_v_version_services" USING btree ("_parent_id");
  CREATE INDEX "_businesses_v_version_steps_bullets_order_idx" ON "_businesses_v_version_steps_bullets" USING btree ("_order");
  CREATE INDEX "_businesses_v_version_steps_bullets_parent_id_idx" ON "_businesses_v_version_steps_bullets" USING btree ("_parent_id");
  CREATE INDEX "_businesses_v_version_steps_order_idx" ON "_businesses_v_version_steps" USING btree ("_order");
  CREATE INDEX "_businesses_v_version_steps_parent_id_idx" ON "_businesses_v_version_steps" USING btree ("_parent_id");
  CREATE INDEX "_businesses_v_version_flag_nums_order_idx" ON "_businesses_v_version_flag_nums" USING btree ("_order");
  CREATE INDEX "_businesses_v_version_flag_nums_parent_id_idx" ON "_businesses_v_version_flag_nums" USING btree ("_parent_id");
  CREATE INDEX "_businesses_v_version_flag_bars_order_idx" ON "_businesses_v_version_flag_bars" USING btree ("_order");
  CREATE INDEX "_businesses_v_version_flag_bars_parent_id_idx" ON "_businesses_v_version_flag_bars" USING btree ("_parent_id");
  CREATE INDEX "_businesses_v_version_own_sites_photos_order_idx" ON "_businesses_v_version_own_sites_photos" USING btree ("_order");
  CREATE INDEX "_businesses_v_version_own_sites_photos_parent_id_idx" ON "_businesses_v_version_own_sites_photos" USING btree ("_parent_id");
  CREATE INDEX "_businesses_v_version_own_sites_photos_photo_idx" ON "_businesses_v_version_own_sites_photos" USING btree ("photo_id");
  CREATE INDEX "_businesses_v_version_own_sites_order_idx" ON "_businesses_v_version_own_sites" USING btree ("_order");
  CREATE INDEX "_businesses_v_version_own_sites_parent_id_idx" ON "_businesses_v_version_own_sites" USING btree ("_parent_id");
  CREATE INDEX "_businesses_v_version_gallery_order_idx" ON "_businesses_v_version_gallery" USING btree ("_order");
  CREATE INDEX "_businesses_v_version_gallery_parent_id_idx" ON "_businesses_v_version_gallery" USING btree ("_parent_id");
  CREATE INDEX "_businesses_v_version_gallery_image_idx" ON "_businesses_v_version_gallery" USING btree ("image_id");
  CREATE INDEX "_businesses_v_version_map_types_order_idx" ON "_businesses_v_version_map_types" USING btree ("_order");
  CREATE INDEX "_businesses_v_version_map_types_parent_id_idx" ON "_businesses_v_version_map_types" USING btree ("_parent_id");
  CREATE INDEX "_businesses_v_version_map_sites_items_order_idx" ON "_businesses_v_version_map_sites_items" USING btree ("_order");
  CREATE INDEX "_businesses_v_version_map_sites_items_parent_id_idx" ON "_businesses_v_version_map_sites_items" USING btree ("_parent_id");
  CREATE INDEX "_businesses_v_version_map_sites_order_idx" ON "_businesses_v_version_map_sites" USING btree ("_order");
  CREATE INDEX "_businesses_v_version_map_sites_parent_id_idx" ON "_businesses_v_version_map_sites" USING btree ("_parent_id");
  CREATE INDEX "_businesses_v_version_map_sites_location_idx" ON "_businesses_v_version_map_sites" USING btree ("location_id");
  CREATE INDEX "_businesses_v_version_impact_order_idx" ON "_businesses_v_version_impact" USING btree ("_order");
  CREATE INDEX "_businesses_v_version_impact_parent_id_idx" ON "_businesses_v_version_impact" USING btree ("_parent_id");
  CREATE INDEX "_businesses_v_version_sdgs_order_idx" ON "_businesses_v_version_sdgs" USING btree ("_order");
  CREATE INDEX "_businesses_v_version_sdgs_parent_id_idx" ON "_businesses_v_version_sdgs" USING btree ("_parent_id");
  CREATE INDEX "_businesses_v_version_sdgs_sdg_idx" ON "_businesses_v_version_sdgs" USING btree ("sdg_id");
  CREATE INDEX "_businesses_v_version_om_contracts_order_idx" ON "_businesses_v_version_om_contracts" USING btree ("_order");
  CREATE INDEX "_businesses_v_version_om_contracts_parent_id_idx" ON "_businesses_v_version_om_contracts" USING btree ("_parent_id");
  CREATE INDEX "_businesses_v_version_om_story_order_idx" ON "_businesses_v_version_om_story" USING btree ("_order");
  CREATE INDEX "_businesses_v_version_om_story_parent_id_idx" ON "_businesses_v_version_om_story" USING btree ("_parent_id");
  CREATE INDEX "_businesses_v_version_om_gantt_order_idx" ON "_businesses_v_version_om_gantt" USING btree ("_order");
  CREATE INDEX "_businesses_v_version_om_gantt_parent_id_idx" ON "_businesses_v_version_om_gantt" USING btree ("_parent_id");
  CREATE INDEX "_businesses_v_version_om_stations_facts_order_idx" ON "_businesses_v_version_om_stations_facts" USING btree ("_order");
  CREATE INDEX "_businesses_v_version_om_stations_facts_parent_id_idx" ON "_businesses_v_version_om_stations_facts" USING btree ("_parent_id");
  CREATE INDEX "_businesses_v_version_om_stations_order_idx" ON "_businesses_v_version_om_stations" USING btree ("_order");
  CREATE INDEX "_businesses_v_version_om_stations_parent_id_idx" ON "_businesses_v_version_om_stations" USING btree ("_parent_id");
  CREATE INDEX "_businesses_v_version_om_route_facts_order_idx" ON "_businesses_v_version_om_route_facts" USING btree ("_order");
  CREATE INDEX "_businesses_v_version_om_route_facts_parent_id_idx" ON "_businesses_v_version_om_route_facts" USING btree ("_parent_id");
  CREATE INDEX "_businesses_v_version_farm_pillars_order_idx" ON "_businesses_v_version_farm_pillars" USING btree ("_order");
  CREATE INDEX "_businesses_v_version_farm_pillars_parent_id_idx" ON "_businesses_v_version_farm_pillars" USING btree ("_parent_id");
  CREATE INDEX "_businesses_v_version_farm_between_flocks_order_idx" ON "_businesses_v_version_farm_between_flocks" USING btree ("_order");
  CREATE INDEX "_businesses_v_version_farm_between_flocks_parent_id_idx" ON "_businesses_v_version_farm_between_flocks" USING btree ("_parent_id");
  CREATE INDEX "_businesses_v_parent_idx" ON "_businesses_v" USING btree ("parent_id");
  CREATE INDEX "_businesses_v_version_version_kind_idx" ON "_businesses_v" USING btree ("version_kind");
  CREATE INDEX "_businesses_v_version_version_logo_light_idx" ON "_businesses_v" USING btree ("version_logo_light_id");
  CREATE INDEX "_businesses_v_version_version_logo_dark_idx" ON "_businesses_v" USING btree ("version_logo_dark_id");
  CREATE INDEX "_businesses_v_version_version_card_image_idx" ON "_businesses_v" USING btree ("version_card_image_id");
  CREATE INDEX "_businesses_v_version_version_head_idx" ON "_businesses_v" USING btree ("version_head_id");
  CREATE INDEX "_businesses_v_version_meta_version_meta_image_idx" ON "_businesses_v" USING btree ("version_meta_image_id");
  CREATE INDEX "_businesses_v_version_version_slug_idx" ON "_businesses_v" USING btree ("version_slug");
  CREATE INDEX "_businesses_v_version_version_order_idx" ON "_businesses_v" USING btree ("version_order");
  CREATE INDEX "_businesses_v_version_rule_override_version_rule_overrid_idx" ON "_businesses_v" USING btree ("version_rule_override_by_id");
  CREATE INDEX "_businesses_v_version_version_updated_at_idx" ON "_businesses_v" USING btree ("version_updated_at");
  CREATE INDEX "_businesses_v_version_version_created_at_idx" ON "_businesses_v" USING btree ("version_created_at");
  CREATE INDEX "_businesses_v_version_version__status_idx" ON "_businesses_v" USING btree ("version__status");
  CREATE INDEX "_businesses_v_created_at_idx" ON "_businesses_v" USING btree ("created_at");
  CREATE INDEX "_businesses_v_updated_at_idx" ON "_businesses_v" USING btree ("updated_at");
  CREATE INDEX "_businesses_v_latest_idx" ON "_businesses_v" USING btree ("latest");
  CREATE INDEX "_businesses_v_autosave_idx" ON "_businesses_v" USING btree ("autosave");
  CREATE INDEX "_businesses_v_rels_order_idx" ON "_businesses_v_rels" USING btree ("order");
  CREATE INDEX "_businesses_v_rels_parent_idx" ON "_businesses_v_rels" USING btree ("parent_id");
  CREATE INDEX "_businesses_v_rels_path_idx" ON "_businesses_v_rels" USING btree ("path");
  CREATE INDEX "_businesses_v_rels_projects_id_idx" ON "_businesses_v_rels" USING btree ("projects_id");
  CREATE INDEX "_businesses_v_rels_milestones_id_idx" ON "_businesses_v_rels" USING btree ("milestones_id");
  CREATE INDEX "_businesses_v_rels_people_id_idx" ON "_businesses_v_rels" USING btree ("people_id");
  CREATE INDEX "projects_regions_order_idx" ON "projects_regions" USING btree ("order");
  CREATE INDEX "projects_regions_parent_idx" ON "projects_regions" USING btree ("parent_id");
  CREATE INDEX "projects_sites_order_idx" ON "projects_sites" USING btree ("_order");
  CREATE INDEX "projects_sites_parent_id_idx" ON "projects_sites" USING btree ("_parent_id");
  CREATE INDEX "projects_photos_order_idx" ON "projects_photos" USING btree ("_order");
  CREATE INDEX "projects_photos_parent_id_idx" ON "projects_photos" USING btree ("_parent_id");
  CREATE INDEX "projects_photos_photo_idx" ON "projects_photos" USING btree ("photo_id");
  CREATE UNIQUE INDEX "projects_slug_idx" ON "projects" USING btree ("slug");
  CREATE INDEX "projects_meta_meta_image_idx" ON "projects" USING btree ("meta_image_id");
  CREATE INDEX "projects_rule_override_rule_override_by_idx" ON "projects" USING btree ("rule_override_by_id");
  CREATE INDEX "projects_updated_at_idx" ON "projects" USING btree ("updated_at");
  CREATE INDEX "projects_created_at_idx" ON "projects" USING btree ("created_at");
  CREATE INDEX "projects__status_idx" ON "projects" USING btree ("_status");
  CREATE INDEX "projects_rels_order_idx" ON "projects_rels" USING btree ("order");
  CREATE INDEX "projects_rels_parent_idx" ON "projects_rels" USING btree ("parent_id");
  CREATE INDEX "projects_rels_path_idx" ON "projects_rels" USING btree ("path");
  CREATE INDEX "projects_rels_businesses_id_idx" ON "projects_rels" USING btree ("businesses_id");
  CREATE INDEX "_projects_v_version_regions_order_idx" ON "_projects_v_version_regions" USING btree ("order");
  CREATE INDEX "_projects_v_version_regions_parent_idx" ON "_projects_v_version_regions" USING btree ("parent_id");
  CREATE INDEX "_projects_v_version_sites_order_idx" ON "_projects_v_version_sites" USING btree ("_order");
  CREATE INDEX "_projects_v_version_sites_parent_id_idx" ON "_projects_v_version_sites" USING btree ("_parent_id");
  CREATE INDEX "_projects_v_version_photos_order_idx" ON "_projects_v_version_photos" USING btree ("_order");
  CREATE INDEX "_projects_v_version_photos_parent_id_idx" ON "_projects_v_version_photos" USING btree ("_parent_id");
  CREATE INDEX "_projects_v_version_photos_photo_idx" ON "_projects_v_version_photos" USING btree ("photo_id");
  CREATE INDEX "_projects_v_parent_idx" ON "_projects_v" USING btree ("parent_id");
  CREATE INDEX "_projects_v_version_version_slug_idx" ON "_projects_v" USING btree ("version_slug");
  CREATE INDEX "_projects_v_version_meta_version_meta_image_idx" ON "_projects_v" USING btree ("version_meta_image_id");
  CREATE INDEX "_projects_v_version_rule_override_version_rule_override__idx" ON "_projects_v" USING btree ("version_rule_override_by_id");
  CREATE INDEX "_projects_v_version_version_updated_at_idx" ON "_projects_v" USING btree ("version_updated_at");
  CREATE INDEX "_projects_v_version_version_created_at_idx" ON "_projects_v" USING btree ("version_created_at");
  CREATE INDEX "_projects_v_version_version__status_idx" ON "_projects_v" USING btree ("version__status");
  CREATE INDEX "_projects_v_created_at_idx" ON "_projects_v" USING btree ("created_at");
  CREATE INDEX "_projects_v_updated_at_idx" ON "_projects_v" USING btree ("updated_at");
  CREATE INDEX "_projects_v_latest_idx" ON "_projects_v" USING btree ("latest");
  CREATE INDEX "_projects_v_autosave_idx" ON "_projects_v" USING btree ("autosave");
  CREATE INDEX "_projects_v_rels_order_idx" ON "_projects_v_rels" USING btree ("order");
  CREATE INDEX "_projects_v_rels_parent_idx" ON "_projects_v_rels" USING btree ("parent_id");
  CREATE INDEX "_projects_v_rels_path_idx" ON "_projects_v_rels" USING btree ("path");
  CREATE INDEX "_projects_v_rels_businesses_id_idx" ON "_projects_v_rels" USING btree ("businesses_id");
  CREATE INDEX "case_studies_facts_order_idx" ON "case_studies_facts" USING btree ("_order");
  CREATE INDEX "case_studies_facts_parent_id_idx" ON "case_studies_facts" USING btree ("_parent_id");
  CREATE INDEX "case_studies_numbers_order_idx" ON "case_studies_numbers" USING btree ("_order");
  CREATE INDEX "case_studies_numbers_parent_id_idx" ON "case_studies_numbers" USING btree ("_parent_id");
  CREATE INDEX "case_studies_stages_order_idx" ON "case_studies_stages" USING btree ("_order");
  CREATE INDEX "case_studies_stages_parent_id_idx" ON "case_studies_stages" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "case_studies_slug_idx" ON "case_studies" USING btree ("slug");
  CREATE INDEX "case_studies_business_idx" ON "case_studies" USING btree ("business_id");
  CREATE INDEX "case_studies_image_idx" ON "case_studies" USING btree ("image_id");
  CREATE INDEX "case_studies_related_project_idx" ON "case_studies" USING btree ("related_project_id");
  CREATE INDEX "case_studies_order_idx" ON "case_studies" USING btree ("order");
  CREATE INDEX "case_studies_meta_meta_image_idx" ON "case_studies" USING btree ("meta_image_id");
  CREATE INDEX "case_studies_rule_override_rule_override_by_idx" ON "case_studies" USING btree ("rule_override_by_id");
  CREATE INDEX "case_studies_updated_at_idx" ON "case_studies" USING btree ("updated_at");
  CREATE INDEX "case_studies_created_at_idx" ON "case_studies" USING btree ("created_at");
  CREATE INDEX "case_studies__status_idx" ON "case_studies" USING btree ("_status");
  CREATE INDEX "_case_studies_v_version_facts_order_idx" ON "_case_studies_v_version_facts" USING btree ("_order");
  CREATE INDEX "_case_studies_v_version_facts_parent_id_idx" ON "_case_studies_v_version_facts" USING btree ("_parent_id");
  CREATE INDEX "_case_studies_v_version_numbers_order_idx" ON "_case_studies_v_version_numbers" USING btree ("_order");
  CREATE INDEX "_case_studies_v_version_numbers_parent_id_idx" ON "_case_studies_v_version_numbers" USING btree ("_parent_id");
  CREATE INDEX "_case_studies_v_version_stages_order_idx" ON "_case_studies_v_version_stages" USING btree ("_order");
  CREATE INDEX "_case_studies_v_version_stages_parent_id_idx" ON "_case_studies_v_version_stages" USING btree ("_parent_id");
  CREATE INDEX "_case_studies_v_parent_idx" ON "_case_studies_v" USING btree ("parent_id");
  CREATE INDEX "_case_studies_v_version_version_slug_idx" ON "_case_studies_v" USING btree ("version_slug");
  CREATE INDEX "_case_studies_v_version_version_business_idx" ON "_case_studies_v" USING btree ("version_business_id");
  CREATE INDEX "_case_studies_v_version_version_image_idx" ON "_case_studies_v" USING btree ("version_image_id");
  CREATE INDEX "_case_studies_v_version_version_related_project_idx" ON "_case_studies_v" USING btree ("version_related_project_id");
  CREATE INDEX "_case_studies_v_version_version_order_idx" ON "_case_studies_v" USING btree ("version_order");
  CREATE INDEX "_case_studies_v_version_meta_version_meta_image_idx" ON "_case_studies_v" USING btree ("version_meta_image_id");
  CREATE INDEX "_case_studies_v_version_rule_override_version_rule_overr_idx" ON "_case_studies_v" USING btree ("version_rule_override_by_id");
  CREATE INDEX "_case_studies_v_version_version_updated_at_idx" ON "_case_studies_v" USING btree ("version_updated_at");
  CREATE INDEX "_case_studies_v_version_version_created_at_idx" ON "_case_studies_v" USING btree ("version_created_at");
  CREATE INDEX "_case_studies_v_version_version__status_idx" ON "_case_studies_v" USING btree ("version__status");
  CREATE INDEX "_case_studies_v_created_at_idx" ON "_case_studies_v" USING btree ("created_at");
  CREATE INDEX "_case_studies_v_updated_at_idx" ON "_case_studies_v" USING btree ("updated_at");
  CREATE INDEX "_case_studies_v_latest_idx" ON "_case_studies_v" USING btree ("latest");
  CREATE INDEX "_case_studies_v_autosave_idx" ON "_case_studies_v" USING btree ("autosave");
  CREATE INDEX "documents_project_idx" ON "documents" USING btree ("project_id");
  CREATE INDEX "documents_redaction_checked_by_idx" ON "documents" USING btree ("redaction_checked_by_id");
  CREATE INDEX "documents_updated_at_idx" ON "documents" USING btree ("updated_at");
  CREATE INDEX "documents_created_at_idx" ON "documents" USING btree ("created_at");
  CREATE INDEX "documents__status_idx" ON "documents" USING btree ("_status");
  CREATE UNIQUE INDEX "documents_filename_idx" ON "documents" USING btree ("filename");
  CREATE INDEX "_documents_v_parent_idx" ON "_documents_v" USING btree ("parent_id");
  CREATE INDEX "_documents_v_version_version_project_idx" ON "_documents_v" USING btree ("version_project_id");
  CREATE INDEX "_documents_v_version_version_redaction_checked_by_idx" ON "_documents_v" USING btree ("version_redaction_checked_by_id");
  CREATE INDEX "_documents_v_version_version_updated_at_idx" ON "_documents_v" USING btree ("version_updated_at");
  CREATE INDEX "_documents_v_version_version_created_at_idx" ON "_documents_v" USING btree ("version_created_at");
  CREATE INDEX "_documents_v_version_version__status_idx" ON "_documents_v" USING btree ("version__status");
  CREATE INDEX "_documents_v_version_version_filename_idx" ON "_documents_v" USING btree ("version_filename");
  CREATE INDEX "_documents_v_created_at_idx" ON "_documents_v" USING btree ("created_at");
  CREATE INDEX "_documents_v_updated_at_idx" ON "_documents_v" USING btree ("updated_at");
  CREATE INDEX "_documents_v_latest_idx" ON "_documents_v" USING btree ("latest");
  CREATE INDEX "clients_logo_idx" ON "clients" USING btree ("logo_id");
  CREATE INDEX "clients_order_idx" ON "clients" USING btree ("order");
  CREATE INDEX "clients_updated_at_idx" ON "clients" USING btree ("updated_at");
  CREATE INDEX "clients_created_at_idx" ON "clients" USING btree ("created_at");
  CREATE INDEX "people_photo_idx" ON "people" USING btree ("photo_id");
  CREATE INDEX "people_order_idx" ON "people" USING btree ("order");
  CREATE INDEX "people_updated_at_idx" ON "people" USING btree ("updated_at");
  CREATE INDEX "people_created_at_idx" ON "people" USING btree ("created_at");
  CREATE INDEX "people__status_idx" ON "people" USING btree ("_status");
  CREATE INDEX "people_rels_order_idx" ON "people_rels" USING btree ("order");
  CREATE INDEX "people_rels_parent_idx" ON "people_rels" USING btree ("parent_id");
  CREATE INDEX "people_rels_path_idx" ON "people_rels" USING btree ("path");
  CREATE INDEX "people_rels_units_id_idx" ON "people_rels" USING btree ("units_id");
  CREATE INDEX "_people_v_parent_idx" ON "_people_v" USING btree ("parent_id");
  CREATE INDEX "_people_v_version_version_photo_idx" ON "_people_v" USING btree ("version_photo_id");
  CREATE INDEX "_people_v_version_version_order_idx" ON "_people_v" USING btree ("version_order");
  CREATE INDEX "_people_v_version_version_updated_at_idx" ON "_people_v" USING btree ("version_updated_at");
  CREATE INDEX "_people_v_version_version_created_at_idx" ON "_people_v" USING btree ("version_created_at");
  CREATE INDEX "_people_v_version_version__status_idx" ON "_people_v" USING btree ("version__status");
  CREATE INDEX "_people_v_created_at_idx" ON "_people_v" USING btree ("created_at");
  CREATE INDEX "_people_v_updated_at_idx" ON "_people_v" USING btree ("updated_at");
  CREATE INDEX "_people_v_latest_idx" ON "_people_v" USING btree ("latest");
  CREATE INDEX "_people_v_rels_order_idx" ON "_people_v_rels" USING btree ("order");
  CREATE INDEX "_people_v_rels_parent_idx" ON "_people_v_rels" USING btree ("parent_id");
  CREATE INDEX "_people_v_rels_path_idx" ON "_people_v_rels" USING btree ("path");
  CREATE INDEX "_people_v_rels_units_id_idx" ON "_people_v_rels" USING btree ("units_id");
  CREATE UNIQUE INDEX "units_slug_idx" ON "units" USING btree ("slug");
  CREATE INDEX "units_business_idx" ON "units" USING btree ("business_id");
  CREATE INDEX "units_logo_idx" ON "units" USING btree ("logo_id");
  CREATE INDEX "units_head_idx" ON "units" USING btree ("head_id");
  CREATE INDEX "units_order_idx" ON "units" USING btree ("order");
  CREATE INDEX "units_updated_at_idx" ON "units" USING btree ("updated_at");
  CREATE INDEX "units_created_at_idx" ON "units" USING btree ("created_at");
  CREATE INDEX "milestones_business_idx" ON "milestones" USING btree ("business_id");
  CREATE INDEX "milestones_updated_at_idx" ON "milestones" USING btree ("updated_at");
  CREATE INDEX "milestones_created_at_idx" ON "milestones" USING btree ("created_at");
  CREATE INDEX "recognitions_issuer_idx" ON "recognitions" USING btree ("issuer_id");
  CREATE INDEX "recognitions_image_idx" ON "recognitions" USING btree ("image_id");
  CREATE INDEX "recognitions_order_idx" ON "recognitions" USING btree ("order");
  CREATE INDEX "recognitions_updated_at_idx" ON "recognitions" USING btree ("updated_at");
  CREATE INDEX "recognitions_created_at_idx" ON "recognitions" USING btree ("created_at");
  CREATE INDEX "recognitions__status_idx" ON "recognitions" USING btree ("_status");
  CREATE INDEX "_recognitions_v_parent_idx" ON "_recognitions_v" USING btree ("parent_id");
  CREATE INDEX "_recognitions_v_version_version_issuer_idx" ON "_recognitions_v" USING btree ("version_issuer_id");
  CREATE INDEX "_recognitions_v_version_version_image_idx" ON "_recognitions_v" USING btree ("version_image_id");
  CREATE INDEX "_recognitions_v_version_version_order_idx" ON "_recognitions_v" USING btree ("version_order");
  CREATE INDEX "_recognitions_v_version_version_updated_at_idx" ON "_recognitions_v" USING btree ("version_updated_at");
  CREATE INDEX "_recognitions_v_version_version_created_at_idx" ON "_recognitions_v" USING btree ("version_created_at");
  CREATE INDEX "_recognitions_v_version_version__status_idx" ON "_recognitions_v" USING btree ("version__status");
  CREATE INDEX "_recognitions_v_created_at_idx" ON "_recognitions_v" USING btree ("created_at");
  CREATE INDEX "_recognitions_v_updated_at_idx" ON "_recognitions_v" USING btree ("updated_at");
  CREATE INDEX "_recognitions_v_latest_idx" ON "_recognitions_v" USING btree ("latest");
  CREATE UNIQUE INDEX "issuers_key_idx" ON "issuers" USING btree ("key");
  CREATE INDEX "issuers_updated_at_idx" ON "issuers" USING btree ("updated_at");
  CREATE INDEX "issuers_created_at_idx" ON "issuers" USING btree ("created_at");
  CREATE UNIQUE INDEX "districts_code_idx" ON "districts" USING btree ("code");
  CREATE INDEX "districts_updated_at_idx" ON "districts" USING btree ("updated_at");
  CREATE INDEX "districts_created_at_idx" ON "districts" USING btree ("created_at");
  CREATE INDEX "locations_highlights_order_idx" ON "locations_highlights" USING btree ("_order");
  CREATE INDEX "locations_highlights_parent_id_idx" ON "locations_highlights" USING btree ("_parent_id");
  CREATE INDEX "locations_order_idx" ON "locations" USING btree ("order");
  CREATE INDEX "locations_updated_at_idx" ON "locations" USING btree ("updated_at");
  CREATE INDEX "locations_created_at_idx" ON "locations" USING btree ("created_at");
  CREATE INDEX "locations_rels_order_idx" ON "locations_rels" USING btree ("order");
  CREATE INDEX "locations_rels_parent_idx" ON "locations_rels" USING btree ("parent_id");
  CREATE INDEX "locations_rels_path_idx" ON "locations_rels" USING btree ("path");
  CREATE INDEX "locations_rels_districts_id_idx" ON "locations_rels" USING btree ("districts_id");
  CREATE INDEX "locations_rels_businesses_id_idx" ON "locations_rels" USING btree ("businesses_id");
  CREATE UNIQUE INDEX "sdgs_number_idx" ON "sdgs" USING btree ("number");
  CREATE INDEX "sdgs_icon_idx" ON "sdgs" USING btree ("icon_id");
  CREATE INDEX "sdgs_order_idx" ON "sdgs" USING btree ("order");
  CREATE INDEX "sdgs_updated_at_idx" ON "sdgs" USING btree ("updated_at");
  CREATE INDEX "sdgs_created_at_idx" ON "sdgs" USING btree ("created_at");
  CREATE INDEX "faqs_order_idx" ON "faqs" USING btree ("order");
  CREATE INDEX "faqs_updated_at_idx" ON "faqs" USING btree ("updated_at");
  CREATE INDEX "faqs_created_at_idx" ON "faqs" USING btree ("created_at");
  CREATE INDEX "jobs_business_idx" ON "jobs" USING btree ("business_id");
  CREATE INDEX "jobs_updated_at_idx" ON "jobs" USING btree ("updated_at");
  CREATE INDEX "jobs_created_at_idx" ON "jobs" USING btree ("created_at");
  CREATE INDEX "jobs__status_idx" ON "jobs" USING btree ("_status");
  CREATE INDEX "_jobs_v_parent_idx" ON "_jobs_v" USING btree ("parent_id");
  CREATE INDEX "_jobs_v_version_version_business_idx" ON "_jobs_v" USING btree ("version_business_id");
  CREATE INDEX "_jobs_v_version_version_updated_at_idx" ON "_jobs_v" USING btree ("version_updated_at");
  CREATE INDEX "_jobs_v_version_version_created_at_idx" ON "_jobs_v" USING btree ("version_created_at");
  CREATE INDEX "_jobs_v_version_version__status_idx" ON "_jobs_v" USING btree ("version__status");
  CREATE INDEX "_jobs_v_created_at_idx" ON "_jobs_v" USING btree ("created_at");
  CREATE INDEX "_jobs_v_updated_at_idx" ON "_jobs_v" USING btree ("updated_at");
  CREATE INDEX "_jobs_v_latest_idx" ON "_jobs_v" USING btree ("latest");
  CREATE INDEX "rooms_highlights_order_idx" ON "rooms_highlights" USING btree ("_order");
  CREATE INDEX "rooms_highlights_parent_id_idx" ON "rooms_highlights" USING btree ("_parent_id");
  CREATE INDEX "rooms_suitable_for_order_idx" ON "rooms_suitable_for" USING btree ("order");
  CREATE INDEX "rooms_suitable_for_parent_idx" ON "rooms_suitable_for" USING btree ("parent_id");
  CREATE INDEX "rooms_photos_order_idx" ON "rooms_photos" USING btree ("_order");
  CREATE INDEX "rooms_photos_parent_id_idx" ON "rooms_photos" USING btree ("_parent_id");
  CREATE INDEX "rooms_photos_photo_idx" ON "rooms_photos" USING btree ("photo_id");
  CREATE UNIQUE INDEX "rooms_slug_idx" ON "rooms" USING btree ("slug");
  CREATE INDEX "rooms_order_idx" ON "rooms" USING btree ("order");
  CREATE INDEX "rooms_updated_at_idx" ON "rooms" USING btree ("updated_at");
  CREATE INDEX "rooms_created_at_idx" ON "rooms" USING btree ("created_at");
  CREATE INDEX "facilities_order_idx" ON "facilities" USING btree ("order");
  CREATE INDEX "facilities_updated_at_idx" ON "facilities" USING btree ("updated_at");
  CREATE INDEX "facilities_created_at_idx" ON "facilities" USING btree ("created_at");
  CREATE INDEX "differentiators_order_idx" ON "differentiators" USING btree ("order");
  CREATE INDEX "differentiators_updated_at_idx" ON "differentiators" USING btree ("updated_at");
  CREATE INDEX "differentiators_created_at_idx" ON "differentiators" USING btree ("created_at");
  CREATE INDEX "experiences_images_order_idx" ON "experiences_images" USING btree ("_order");
  CREATE INDEX "experiences_images_parent_id_idx" ON "experiences_images" USING btree ("_parent_id");
  CREATE INDEX "experiences_images_image_idx" ON "experiences_images" USING btree ("image_id");
  CREATE INDEX "experiences_order_idx" ON "experiences" USING btree ("order");
  CREATE INDEX "experiences_updated_at_idx" ON "experiences" USING btree ("updated_at");
  CREATE INDEX "experiences_created_at_idx" ON "experiences" USING btree ("created_at");
  CREATE INDEX "packages_bullets_order_idx" ON "packages_bullets" USING btree ("_order");
  CREATE INDEX "packages_bullets_parent_id_idx" ON "packages_bullets" USING btree ("_parent_id");
  CREATE INDEX "packages_order_idx" ON "packages" USING btree ("order");
  CREATE INDEX "packages_updated_at_idx" ON "packages" USING btree ("updated_at");
  CREATE INDEX "packages_created_at_idx" ON "packages" USING btree ("created_at");
  CREATE INDEX "reviews_order_idx" ON "reviews" USING btree ("order");
  CREATE INDEX "reviews_updated_at_idx" ON "reviews" USING btree ("updated_at");
  CREATE INDEX "reviews_created_at_idx" ON "reviews" USING btree ("created_at");
  CREATE INDEX "reviews__status_idx" ON "reviews" USING btree ("_status");
  CREATE INDEX "_reviews_v_parent_idx" ON "_reviews_v" USING btree ("parent_id");
  CREATE INDEX "_reviews_v_version_version_order_idx" ON "_reviews_v" USING btree ("version_order");
  CREATE INDEX "_reviews_v_version_version_updated_at_idx" ON "_reviews_v" USING btree ("version_updated_at");
  CREATE INDEX "_reviews_v_version_version_created_at_idx" ON "_reviews_v" USING btree ("version_created_at");
  CREATE INDEX "_reviews_v_version_version__status_idx" ON "_reviews_v" USING btree ("version__status");
  CREATE INDEX "_reviews_v_created_at_idx" ON "_reviews_v" USING btree ("created_at");
  CREATE INDEX "_reviews_v_updated_at_idx" ON "_reviews_v" USING btree ("updated_at");
  CREATE INDEX "_reviews_v_latest_idx" ON "_reviews_v" USING btree ("latest");
  CREATE INDEX "kalam_places_image_idx" ON "kalam_places" USING btree ("image_id");
  CREATE INDEX "kalam_places_order_idx" ON "kalam_places" USING btree ("order");
  CREATE INDEX "kalam_places_updated_at_idx" ON "kalam_places" USING btree ("updated_at");
  CREATE INDEX "kalam_places_created_at_idx" ON "kalam_places" USING btree ("created_at");
  CREATE INDEX "kalam_distances_order_idx" ON "kalam_distances" USING btree ("order");
  CREATE INDEX "kalam_distances_updated_at_idx" ON "kalam_distances" USING btree ("updated_at");
  CREATE INDEX "kalam_distances_created_at_idx" ON "kalam_distances" USING btree ("created_at");
  CREATE INDEX "farms_image_idx" ON "farms" USING btree ("image_id");
  CREATE INDEX "farms_order_idx" ON "farms" USING btree ("order");
  CREATE INDEX "farms_updated_at_idx" ON "farms" USING btree ("updated_at");
  CREATE INDEX "farms_created_at_idx" ON "farms" USING btree ("created_at");
  CREATE INDEX "biosecurity_zones_checks_order_idx" ON "biosecurity_zones_checks" USING btree ("_order");
  CREATE INDEX "biosecurity_zones_checks_parent_id_idx" ON "biosecurity_zones_checks" USING btree ("_parent_id");
  CREATE INDEX "biosecurity_zones_order_idx" ON "biosecurity_zones" USING btree ("order");
  CREATE INDEX "biosecurity_zones_updated_at_idx" ON "biosecurity_zones" USING btree ("updated_at");
  CREATE INDEX "biosecurity_zones_created_at_idx" ON "biosecurity_zones" USING btree ("created_at");
  CREATE INDEX "environment_items_order_idx" ON "environment_items" USING btree ("order");
  CREATE INDEX "environment_items_updated_at_idx" ON "environment_items" USING btree ("updated_at");
  CREATE INDEX "environment_items_created_at_idx" ON "environment_items" USING btree ("created_at");
  CREATE INDEX "cycle_steps_order_idx" ON "cycle_steps" USING btree ("order");
  CREATE INDEX "cycle_steps_updated_at_idx" ON "cycle_steps" USING btree ("updated_at");
  CREATE INDEX "cycle_steps_created_at_idx" ON "cycle_steps" USING btree ("created_at");
  CREATE INDEX "enquiries_status_idx" ON "enquiries" USING btree ("status");
  CREATE INDEX "enquiries_updated_at_idx" ON "enquiries" USING btree ("updated_at");
  CREATE INDEX "enquiries_created_at_idx" ON "enquiries" USING btree ("created_at");
  CREATE INDEX "applications_status_idx" ON "applications" USING btree ("status");
  CREATE INDEX "applications_job_idx" ON "applications" USING btree ("job_id");
  CREATE INDEX "applications_updated_at_idx" ON "applications" USING btree ("updated_at");
  CREATE INDEX "applications_created_at_idx" ON "applications" USING btree ("created_at");
  CREATE INDEX "stats_items_order_idx" ON "stats_items" USING btree ("_order");
  CREATE INDEX "stats_items_parent_id_idx" ON "stats_items" USING btree ("_parent_id");
  CREATE INDEX "stats_rule_override_rule_override_by_idx" ON "stats" USING btree ("rule_override_by_id");
  CREATE INDEX "solar_estimator_presets_order_idx" ON "solar_estimator_presets" USING btree ("_order");
  CREATE INDEX "solar_estimator_presets_parent_id_idx" ON "solar_estimator_presets" USING btree ("_parent_id");
  CREATE INDEX "solar_estimator_covers_order_idx" ON "solar_estimator_covers" USING btree ("_order");
  CREATE INDEX "solar_estimator_covers_parent_id_idx" ON "solar_estimator_covers" USING btree ("_parent_id");
  CREATE INDEX "home_slides_order_idx" ON "home_slides" USING btree ("_order");
  CREATE INDEX "home_slides_parent_id_idx" ON "home_slides" USING btree ("_parent_id");
  CREATE INDEX "home_slides_image_idx" ON "home_slides" USING btree ("image_id");
  CREATE INDEX "home_numbers_order_idx" ON "home_numbers" USING btree ("_order");
  CREATE INDEX "home_numbers_parent_id_idx" ON "home_numbers" USING btree ("_parent_id");
  CREATE INDEX "home_spotlight_figures_order_idx" ON "home_spotlight_figures" USING btree ("_order");
  CREATE INDEX "home_spotlight_figures_parent_id_idx" ON "home_spotlight_figures" USING btree ("_parent_id");
  CREATE INDEX "home_who_image_idx" ON "home" USING btree ("who_image_id");
  CREATE INDEX "home_spotlight_spotlight_image_idx" ON "home" USING btree ("spotlight_image_id");
  CREATE INDEX "home_meta_meta_image_idx" ON "home" USING btree ("meta_image_id");
  CREATE INDEX "home__status_idx" ON "home" USING btree ("_status");
  CREATE INDEX "_home_v_version_slides_order_idx" ON "_home_v_version_slides" USING btree ("_order");
  CREATE INDEX "_home_v_version_slides_parent_id_idx" ON "_home_v_version_slides" USING btree ("_parent_id");
  CREATE INDEX "_home_v_version_slides_image_idx" ON "_home_v_version_slides" USING btree ("image_id");
  CREATE INDEX "_home_v_version_numbers_order_idx" ON "_home_v_version_numbers" USING btree ("_order");
  CREATE INDEX "_home_v_version_numbers_parent_id_idx" ON "_home_v_version_numbers" USING btree ("_parent_id");
  CREATE INDEX "_home_v_version_spotlight_figures_order_idx" ON "_home_v_version_spotlight_figures" USING btree ("_order");
  CREATE INDEX "_home_v_version_spotlight_figures_parent_id_idx" ON "_home_v_version_spotlight_figures" USING btree ("_parent_id");
  CREATE INDEX "_home_v_version_version_who_image_idx" ON "_home_v" USING btree ("version_who_image_id");
  CREATE INDEX "_home_v_version_spotlight_version_spotlight_image_idx" ON "_home_v" USING btree ("version_spotlight_image_id");
  CREATE INDEX "_home_v_version_meta_version_meta_image_idx" ON "_home_v" USING btree ("version_meta_image_id");
  CREATE INDEX "_home_v_version_version__status_idx" ON "_home_v" USING btree ("version__status");
  CREATE INDEX "_home_v_created_at_idx" ON "_home_v" USING btree ("created_at");
  CREATE INDEX "_home_v_updated_at_idx" ON "_home_v" USING btree ("updated_at");
  CREATE INDEX "_home_v_latest_idx" ON "_home_v" USING btree ("latest");
  CREATE INDEX "_home_v_autosave_idx" ON "_home_v" USING btree ("autosave");
  CREATE INDEX "about_figures_order_idx" ON "about_figures" USING btree ("_order");
  CREATE INDEX "about_figures_parent_id_idx" ON "about_figures" USING btree ("_parent_id");
  CREATE INDEX "about_who_mission_order_idx" ON "about_who_mission" USING btree ("_order");
  CREATE INDEX "about_who_mission_parent_id_idx" ON "about_who_mission" USING btree ("_parent_id");
  CREATE INDEX "about_values_order_idx" ON "about_values" USING btree ("_order");
  CREATE INDEX "about_values_parent_id_idx" ON "about_values" USING btree ("_parent_id");
  CREATE INDEX "about_provinces_order_idx" ON "about_provinces" USING btree ("_order");
  CREATE INDEX "about_provinces_parent_id_idx" ON "about_provinces" USING btree ("_parent_id");
  CREATE INDEX "about_impact_order_idx" ON "about_impact" USING btree ("_order");
  CREATE INDEX "about_impact_parent_id_idx" ON "about_impact" USING btree ("_parent_id");
  CREATE INDEX "about_impact_business_idx" ON "about_impact" USING btree ("business_id");
  CREATE INDEX "about_sdg_contributions_order_idx" ON "about_sdg_contributions" USING btree ("_order");
  CREATE INDEX "about_sdg_contributions_parent_id_idx" ON "about_sdg_contributions" USING btree ("_parent_id");
  CREATE INDEX "about_sdg_contributions_sdg_idx" ON "about_sdg_contributions" USING btree ("sdg_id");
  CREATE INDEX "about_sdg_contributions_business_idx" ON "about_sdg_contributions" USING btree ("business_id");
  CREATE INDEX "about_default_sdg_idx" ON "about" USING btree ("default_sdg_id");
  CREATE INDEX "about_meta_meta_image_idx" ON "about" USING btree ("meta_image_id");
  CREATE INDEX "about__status_idx" ON "about" USING btree ("_status");
  CREATE INDEX "_about_v_version_figures_order_idx" ON "_about_v_version_figures" USING btree ("_order");
  CREATE INDEX "_about_v_version_figures_parent_id_idx" ON "_about_v_version_figures" USING btree ("_parent_id");
  CREATE INDEX "_about_v_version_who_mission_order_idx" ON "_about_v_version_who_mission" USING btree ("_order");
  CREATE INDEX "_about_v_version_who_mission_parent_id_idx" ON "_about_v_version_who_mission" USING btree ("_parent_id");
  CREATE INDEX "_about_v_version_values_order_idx" ON "_about_v_version_values" USING btree ("_order");
  CREATE INDEX "_about_v_version_values_parent_id_idx" ON "_about_v_version_values" USING btree ("_parent_id");
  CREATE INDEX "_about_v_version_provinces_order_idx" ON "_about_v_version_provinces" USING btree ("_order");
  CREATE INDEX "_about_v_version_provinces_parent_id_idx" ON "_about_v_version_provinces" USING btree ("_parent_id");
  CREATE INDEX "_about_v_version_impact_order_idx" ON "_about_v_version_impact" USING btree ("_order");
  CREATE INDEX "_about_v_version_impact_parent_id_idx" ON "_about_v_version_impact" USING btree ("_parent_id");
  CREATE INDEX "_about_v_version_impact_business_idx" ON "_about_v_version_impact" USING btree ("business_id");
  CREATE INDEX "_about_v_version_sdg_contributions_order_idx" ON "_about_v_version_sdg_contributions" USING btree ("_order");
  CREATE INDEX "_about_v_version_sdg_contributions_parent_id_idx" ON "_about_v_version_sdg_contributions" USING btree ("_parent_id");
  CREATE INDEX "_about_v_version_sdg_contributions_sdg_idx" ON "_about_v_version_sdg_contributions" USING btree ("sdg_id");
  CREATE INDEX "_about_v_version_sdg_contributions_business_idx" ON "_about_v_version_sdg_contributions" USING btree ("business_id");
  CREATE INDEX "_about_v_version_version_default_sdg_idx" ON "_about_v" USING btree ("version_default_sdg_id");
  CREATE INDEX "_about_v_version_meta_version_meta_image_idx" ON "_about_v" USING btree ("version_meta_image_id");
  CREATE INDEX "_about_v_version_version__status_idx" ON "_about_v" USING btree ("version__status");
  CREATE INDEX "_about_v_created_at_idx" ON "_about_v" USING btree ("created_at");
  CREATE INDEX "_about_v_updated_at_idx" ON "_about_v" USING btree ("updated_at");
  CREATE INDEX "_about_v_latest_idx" ON "_about_v" USING btree ("latest");
  CREATE INDEX "_about_v_autosave_idx" ON "_about_v" USING btree ("autosave");
  CREATE INDEX "team_page_figures_order_idx" ON "team_page_figures" USING btree ("_order");
  CREATE INDEX "team_page_figures_parent_id_idx" ON "team_page_figures" USING btree ("_parent_id");
  CREATE INDEX "team_page_director_idx" ON "team_page" USING btree ("director_id");
  CREATE INDEX "team_page_ceo_idx" ON "team_page" USING btree ("ceo_id");
  CREATE INDEX "team_page_meta_meta_image_idx" ON "team_page" USING btree ("meta_image_id");
  CREATE INDEX "team_page__status_idx" ON "team_page" USING btree ("_status");
  CREATE INDEX "_team_page_v_version_figures_order_idx" ON "_team_page_v_version_figures" USING btree ("_order");
  CREATE INDEX "_team_page_v_version_figures_parent_id_idx" ON "_team_page_v_version_figures" USING btree ("_parent_id");
  CREATE INDEX "_team_page_v_version_version_director_idx" ON "_team_page_v" USING btree ("version_director_id");
  CREATE INDEX "_team_page_v_version_version_ceo_idx" ON "_team_page_v" USING btree ("version_ceo_id");
  CREATE INDEX "_team_page_v_version_meta_version_meta_image_idx" ON "_team_page_v" USING btree ("version_meta_image_id");
  CREATE INDEX "_team_page_v_version_version__status_idx" ON "_team_page_v" USING btree ("version__status");
  CREATE INDEX "_team_page_v_created_at_idx" ON "_team_page_v" USING btree ("created_at");
  CREATE INDEX "_team_page_v_updated_at_idx" ON "_team_page_v" USING btree ("updated_at");
  CREATE INDEX "_team_page_v_latest_idx" ON "_team_page_v" USING btree ("latest");
  CREATE INDEX "_team_page_v_autosave_idx" ON "_team_page_v" USING btree ("autosave");
  CREATE INDEX "contact_page_guidance_order_idx" ON "contact_page_guidance" USING btree ("_order");
  CREATE INDEX "contact_page_guidance_parent_id_idx" ON "contact_page_guidance" USING btree ("_parent_id");
  CREATE INDEX "contact_page_meta_meta_image_idx" ON "contact_page" USING btree ("meta_image_id");
  CREATE INDEX "contact_page__status_idx" ON "contact_page" USING btree ("_status");
  CREATE INDEX "_contact_page_v_version_guidance_order_idx" ON "_contact_page_v_version_guidance" USING btree ("_order");
  CREATE INDEX "_contact_page_v_version_guidance_parent_id_idx" ON "_contact_page_v_version_guidance" USING btree ("_parent_id");
  CREATE INDEX "_contact_page_v_version_meta_version_meta_image_idx" ON "_contact_page_v" USING btree ("version_meta_image_id");
  CREATE INDEX "_contact_page_v_version_version__status_idx" ON "_contact_page_v" USING btree ("version__status");
  CREATE INDEX "_contact_page_v_created_at_idx" ON "_contact_page_v" USING btree ("created_at");
  CREATE INDEX "_contact_page_v_updated_at_idx" ON "_contact_page_v" USING btree ("updated_at");
  CREATE INDEX "_contact_page_v_latest_idx" ON "_contact_page_v" USING btree ("latest");
  CREATE INDEX "_contact_page_v_autosave_idx" ON "_contact_page_v" USING btree ("autosave");
  CREATE INDEX "projects_page_figures_order_idx" ON "projects_page_figures" USING btree ("_order");
  CREATE INDEX "projects_page_figures_parent_id_idx" ON "projects_page_figures" USING btree ("_parent_id");
  CREATE INDEX "projects_page_meta_meta_image_idx" ON "projects_page" USING btree ("meta_image_id");
  CREATE INDEX "projects_page__status_idx" ON "projects_page" USING btree ("_status");
  CREATE INDEX "_projects_page_v_version_figures_order_idx" ON "_projects_page_v_version_figures" USING btree ("_order");
  CREATE INDEX "_projects_page_v_version_figures_parent_id_idx" ON "_projects_page_v_version_figures" USING btree ("_parent_id");
  CREATE INDEX "_projects_page_v_version_meta_version_meta_image_idx" ON "_projects_page_v" USING btree ("version_meta_image_id");
  CREATE INDEX "_projects_page_v_version_version__status_idx" ON "_projects_page_v" USING btree ("version__status");
  CREATE INDEX "_projects_page_v_created_at_idx" ON "_projects_page_v" USING btree ("created_at");
  CREATE INDEX "_projects_page_v_updated_at_idx" ON "_projects_page_v" USING btree ("updated_at");
  CREATE INDEX "_projects_page_v_latest_idx" ON "_projects_page_v" USING btree ("latest");
  CREATE INDEX "_projects_page_v_autosave_idx" ON "_projects_page_v" USING btree ("autosave");
  CREATE INDEX "careers_page_meta_meta_image_idx" ON "careers_page" USING btree ("meta_image_id");
  CREATE INDEX "careers_page__status_idx" ON "careers_page" USING btree ("_status");
  CREATE INDEX "_careers_page_v_version_meta_version_meta_image_idx" ON "_careers_page_v" USING btree ("version_meta_image_id");
  CREATE INDEX "_careers_page_v_version_version__status_idx" ON "_careers_page_v" USING btree ("version__status");
  CREATE INDEX "_careers_page_v_created_at_idx" ON "_careers_page_v" USING btree ("created_at");
  CREATE INDEX "_careers_page_v_updated_at_idx" ON "_careers_page_v" USING btree ("updated_at");
  CREATE INDEX "_careers_page_v_latest_idx" ON "_careers_page_v" USING btree ("latest");
  CREATE INDEX "_careers_page_v_autosave_idx" ON "_careers_page_v" USING btree ("autosave");
  CREATE INDEX "privacy_page_meta_meta_image_idx" ON "privacy_page" USING btree ("meta_image_id");
  CREATE INDEX "privacy_page__status_idx" ON "privacy_page" USING btree ("_status");
  CREATE INDEX "_privacy_page_v_version_meta_version_meta_image_idx" ON "_privacy_page_v" USING btree ("version_meta_image_id");
  CREATE INDEX "_privacy_page_v_version_version__status_idx" ON "_privacy_page_v" USING btree ("version__status");
  CREATE INDEX "_privacy_page_v_created_at_idx" ON "_privacy_page_v" USING btree ("created_at");
  CREATE INDEX "_privacy_page_v_updated_at_idx" ON "_privacy_page_v" USING btree ("updated_at");
  CREATE INDEX "_privacy_page_v_latest_idx" ON "_privacy_page_v" USING btree ("latest");
  CREATE INDEX "_privacy_page_v_autosave_idx" ON "_privacy_page_v" USING btree ("autosave");
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_businesses_fk" FOREIGN KEY ("businesses_id") REFERENCES "public"."businesses"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_projects_fk" FOREIGN KEY ("projects_id") REFERENCES "public"."projects"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_case_studies_fk" FOREIGN KEY ("case_studies_id") REFERENCES "public"."case_studies"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_documents_fk" FOREIGN KEY ("documents_id") REFERENCES "public"."documents"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_clients_fk" FOREIGN KEY ("clients_id") REFERENCES "public"."clients"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_people_fk" FOREIGN KEY ("people_id") REFERENCES "public"."people"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_units_fk" FOREIGN KEY ("units_id") REFERENCES "public"."units"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_milestones_fk" FOREIGN KEY ("milestones_id") REFERENCES "public"."milestones"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_recognitions_fk" FOREIGN KEY ("recognitions_id") REFERENCES "public"."recognitions"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_issuers_fk" FOREIGN KEY ("issuers_id") REFERENCES "public"."issuers"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_districts_fk" FOREIGN KEY ("districts_id") REFERENCES "public"."districts"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_locations_fk" FOREIGN KEY ("locations_id") REFERENCES "public"."locations"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_sdgs_fk" FOREIGN KEY ("sdgs_id") REFERENCES "public"."sdgs"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_faqs_fk" FOREIGN KEY ("faqs_id") REFERENCES "public"."faqs"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_jobs_fk" FOREIGN KEY ("jobs_id") REFERENCES "public"."jobs"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_rooms_fk" FOREIGN KEY ("rooms_id") REFERENCES "public"."rooms"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_facilities_fk" FOREIGN KEY ("facilities_id") REFERENCES "public"."facilities"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_differentiators_fk" FOREIGN KEY ("differentiators_id") REFERENCES "public"."differentiators"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_experiences_fk" FOREIGN KEY ("experiences_id") REFERENCES "public"."experiences"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_packages_fk" FOREIGN KEY ("packages_id") REFERENCES "public"."packages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_reviews_fk" FOREIGN KEY ("reviews_id") REFERENCES "public"."reviews"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_kalam_places_fk" FOREIGN KEY ("kalam_places_id") REFERENCES "public"."kalam_places"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_kalam_distances_fk" FOREIGN KEY ("kalam_distances_id") REFERENCES "public"."kalam_distances"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_farms_fk" FOREIGN KEY ("farms_id") REFERENCES "public"."farms"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_biosecurity_zones_fk" FOREIGN KEY ("biosecurity_zones_id") REFERENCES "public"."biosecurity_zones"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_environment_items_fk" FOREIGN KEY ("environment_items_id") REFERENCES "public"."environment_items"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_cycle_steps_fk" FOREIGN KEY ("cycle_steps_id") REFERENCES "public"."cycle_steps"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_enquiries_fk" FOREIGN KEY ("enquiries_id") REFERENCES "public"."enquiries"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_applications_fk" FOREIGN KEY ("applications_id") REFERENCES "public"."applications"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "payload_locked_documents_rels_businesses_id_idx" ON "payload_locked_documents_rels" USING btree ("businesses_id");
  CREATE INDEX "payload_locked_documents_rels_projects_id_idx" ON "payload_locked_documents_rels" USING btree ("projects_id");
  CREATE INDEX "payload_locked_documents_rels_case_studies_id_idx" ON "payload_locked_documents_rels" USING btree ("case_studies_id");
  CREATE INDEX "payload_locked_documents_rels_documents_id_idx" ON "payload_locked_documents_rels" USING btree ("documents_id");
  CREATE INDEX "payload_locked_documents_rels_clients_id_idx" ON "payload_locked_documents_rels" USING btree ("clients_id");
  CREATE INDEX "payload_locked_documents_rels_people_id_idx" ON "payload_locked_documents_rels" USING btree ("people_id");
  CREATE INDEX "payload_locked_documents_rels_units_id_idx" ON "payload_locked_documents_rels" USING btree ("units_id");
  CREATE INDEX "payload_locked_documents_rels_milestones_id_idx" ON "payload_locked_documents_rels" USING btree ("milestones_id");
  CREATE INDEX "payload_locked_documents_rels_recognitions_id_idx" ON "payload_locked_documents_rels" USING btree ("recognitions_id");
  CREATE INDEX "payload_locked_documents_rels_issuers_id_idx" ON "payload_locked_documents_rels" USING btree ("issuers_id");
  CREATE INDEX "payload_locked_documents_rels_districts_id_idx" ON "payload_locked_documents_rels" USING btree ("districts_id");
  CREATE INDEX "payload_locked_documents_rels_locations_id_idx" ON "payload_locked_documents_rels" USING btree ("locations_id");
  CREATE INDEX "payload_locked_documents_rels_sdgs_id_idx" ON "payload_locked_documents_rels" USING btree ("sdgs_id");
  CREATE INDEX "payload_locked_documents_rels_faqs_id_idx" ON "payload_locked_documents_rels" USING btree ("faqs_id");
  CREATE INDEX "payload_locked_documents_rels_jobs_id_idx" ON "payload_locked_documents_rels" USING btree ("jobs_id");
  CREATE INDEX "payload_locked_documents_rels_rooms_id_idx" ON "payload_locked_documents_rels" USING btree ("rooms_id");
  CREATE INDEX "payload_locked_documents_rels_facilities_id_idx" ON "payload_locked_documents_rels" USING btree ("facilities_id");
  CREATE INDEX "payload_locked_documents_rels_differentiators_id_idx" ON "payload_locked_documents_rels" USING btree ("differentiators_id");
  CREATE INDEX "payload_locked_documents_rels_experiences_id_idx" ON "payload_locked_documents_rels" USING btree ("experiences_id");
  CREATE INDEX "payload_locked_documents_rels_packages_id_idx" ON "payload_locked_documents_rels" USING btree ("packages_id");
  CREATE INDEX "payload_locked_documents_rels_reviews_id_idx" ON "payload_locked_documents_rels" USING btree ("reviews_id");
  CREATE INDEX "payload_locked_documents_rels_kalam_places_id_idx" ON "payload_locked_documents_rels" USING btree ("kalam_places_id");
  CREATE INDEX "payload_locked_documents_rels_kalam_distances_id_idx" ON "payload_locked_documents_rels" USING btree ("kalam_distances_id");
  CREATE INDEX "payload_locked_documents_rels_farms_id_idx" ON "payload_locked_documents_rels" USING btree ("farms_id");
  CREATE INDEX "payload_locked_documents_rels_biosecurity_zones_id_idx" ON "payload_locked_documents_rels" USING btree ("biosecurity_zones_id");
  CREATE INDEX "payload_locked_documents_rels_environment_items_id_idx" ON "payload_locked_documents_rels" USING btree ("environment_items_id");
  CREATE INDEX "payload_locked_documents_rels_cycle_steps_id_idx" ON "payload_locked_documents_rels" USING btree ("cycle_steps_id");
  CREATE INDEX "payload_locked_documents_rels_enquiries_id_idx" ON "payload_locked_documents_rels" USING btree ("enquiries_id");
  CREATE INDEX "payload_locked_documents_rels_applications_id_idx" ON "payload_locked_documents_rels" USING btree ("applications_id");`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "businesses_hero_figs" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "businesses_hero_photos" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "businesses_overview_body" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "businesses_overview_partners" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "businesses_overview_serve" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "businesses_services_delivers" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "businesses_services_examples" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "businesses_services" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "businesses_steps_bullets" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "businesses_steps" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "businesses_flag_nums" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "businesses_flag_bars" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "businesses_own_sites_photos" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "businesses_own_sites" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "businesses_gallery" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "businesses_map_types" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "businesses_map_sites_items" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "businesses_map_sites" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "businesses_impact" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "businesses_sdgs" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "businesses_om_contracts" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "businesses_om_story" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "businesses_om_gantt" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "businesses_om_stations_facts" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "businesses_om_stations" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "businesses_om_route_facts" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "businesses_farm_pillars" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "businesses_farm_between_flocks" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "businesses" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "businesses_rels" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_businesses_v_version_hero_figs" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_businesses_v_version_hero_photos" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_businesses_v_version_overview_body" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_businesses_v_version_overview_partners" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_businesses_v_version_overview_serve" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_businesses_v_version_services_delivers" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_businesses_v_version_services_examples" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_businesses_v_version_services" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_businesses_v_version_steps_bullets" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_businesses_v_version_steps" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_businesses_v_version_flag_nums" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_businesses_v_version_flag_bars" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_businesses_v_version_own_sites_photos" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_businesses_v_version_own_sites" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_businesses_v_version_gallery" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_businesses_v_version_map_types" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_businesses_v_version_map_sites_items" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_businesses_v_version_map_sites" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_businesses_v_version_impact" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_businesses_v_version_sdgs" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_businesses_v_version_om_contracts" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_businesses_v_version_om_story" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_businesses_v_version_om_gantt" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_businesses_v_version_om_stations_facts" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_businesses_v_version_om_stations" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_businesses_v_version_om_route_facts" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_businesses_v_version_farm_pillars" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_businesses_v_version_farm_between_flocks" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_businesses_v" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_businesses_v_rels" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "projects_regions" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "projects_sites" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "projects_photos" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "projects" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "projects_rels" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_projects_v_version_regions" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_projects_v_version_sites" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_projects_v_version_photos" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_projects_v" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_projects_v_rels" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "case_studies_facts" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "case_studies_numbers" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "case_studies_stages" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "case_studies" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_case_studies_v_version_facts" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_case_studies_v_version_numbers" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_case_studies_v_version_stages" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_case_studies_v" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "documents" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_documents_v" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "clients" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "people" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "people_rels" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_people_v" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_people_v_rels" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "units" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "milestones" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "recognitions" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_recognitions_v" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "issuers" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "districts" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "locations_highlights" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "locations" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "locations_rels" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "sdgs" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "faqs" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "jobs" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_jobs_v" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "rooms_highlights" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "rooms_suitable_for" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "rooms_photos" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "rooms" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "facilities" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "differentiators" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "experiences_images" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "experiences" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "packages_bullets" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "packages" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "reviews" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_reviews_v" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "kalam_places" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "kalam_distances" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "farms" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "biosecurity_zones_checks" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "biosecurity_zones" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "environment_items" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "cycle_steps" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "enquiries" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "applications" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "stats_items" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "stats" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "solar_estimator_presets" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "solar_estimator_covers" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "solar_estimator" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "home_slides" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "home_numbers" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "home_spotlight_figures" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "home" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_home_v_version_slides" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_home_v_version_numbers" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_home_v_version_spotlight_figures" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_home_v" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "about_figures" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "about_who_mission" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "about_values" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "about_provinces" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "about_impact" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "about_sdg_contributions" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "about" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_about_v_version_figures" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_about_v_version_who_mission" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_about_v_version_values" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_about_v_version_provinces" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_about_v_version_impact" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_about_v_version_sdg_contributions" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_about_v" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "team_page_figures" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "team_page" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_team_page_v_version_figures" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_team_page_v" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "contact_page_guidance" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "contact_page" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_contact_page_v_version_guidance" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_contact_page_v" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "projects_page_figures" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "projects_page" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_projects_page_v_version_figures" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_projects_page_v" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "careers_page" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_careers_page_v" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "privacy_page" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_privacy_page_v" DISABLE ROW LEVEL SECURITY;
  DROP TABLE "businesses_hero_figs" CASCADE;
  DROP TABLE "businesses_hero_photos" CASCADE;
  DROP TABLE "businesses_overview_body" CASCADE;
  DROP TABLE "businesses_overview_partners" CASCADE;
  DROP TABLE "businesses_overview_serve" CASCADE;
  DROP TABLE "businesses_services_delivers" CASCADE;
  DROP TABLE "businesses_services_examples" CASCADE;
  DROP TABLE "businesses_services" CASCADE;
  DROP TABLE "businesses_steps_bullets" CASCADE;
  DROP TABLE "businesses_steps" CASCADE;
  DROP TABLE "businesses_flag_nums" CASCADE;
  DROP TABLE "businesses_flag_bars" CASCADE;
  DROP TABLE "businesses_own_sites_photos" CASCADE;
  DROP TABLE "businesses_own_sites" CASCADE;
  DROP TABLE "businesses_gallery" CASCADE;
  DROP TABLE "businesses_map_types" CASCADE;
  DROP TABLE "businesses_map_sites_items" CASCADE;
  DROP TABLE "businesses_map_sites" CASCADE;
  DROP TABLE "businesses_impact" CASCADE;
  DROP TABLE "businesses_sdgs" CASCADE;
  DROP TABLE "businesses_om_contracts" CASCADE;
  DROP TABLE "businesses_om_story" CASCADE;
  DROP TABLE "businesses_om_gantt" CASCADE;
  DROP TABLE "businesses_om_stations_facts" CASCADE;
  DROP TABLE "businesses_om_stations" CASCADE;
  DROP TABLE "businesses_om_route_facts" CASCADE;
  DROP TABLE "businesses_farm_pillars" CASCADE;
  DROP TABLE "businesses_farm_between_flocks" CASCADE;
  DROP TABLE "businesses" CASCADE;
  DROP TABLE "businesses_rels" CASCADE;
  DROP TABLE "_businesses_v_version_hero_figs" CASCADE;
  DROP TABLE "_businesses_v_version_hero_photos" CASCADE;
  DROP TABLE "_businesses_v_version_overview_body" CASCADE;
  DROP TABLE "_businesses_v_version_overview_partners" CASCADE;
  DROP TABLE "_businesses_v_version_overview_serve" CASCADE;
  DROP TABLE "_businesses_v_version_services_delivers" CASCADE;
  DROP TABLE "_businesses_v_version_services_examples" CASCADE;
  DROP TABLE "_businesses_v_version_services" CASCADE;
  DROP TABLE "_businesses_v_version_steps_bullets" CASCADE;
  DROP TABLE "_businesses_v_version_steps" CASCADE;
  DROP TABLE "_businesses_v_version_flag_nums" CASCADE;
  DROP TABLE "_businesses_v_version_flag_bars" CASCADE;
  DROP TABLE "_businesses_v_version_own_sites_photos" CASCADE;
  DROP TABLE "_businesses_v_version_own_sites" CASCADE;
  DROP TABLE "_businesses_v_version_gallery" CASCADE;
  DROP TABLE "_businesses_v_version_map_types" CASCADE;
  DROP TABLE "_businesses_v_version_map_sites_items" CASCADE;
  DROP TABLE "_businesses_v_version_map_sites" CASCADE;
  DROP TABLE "_businesses_v_version_impact" CASCADE;
  DROP TABLE "_businesses_v_version_sdgs" CASCADE;
  DROP TABLE "_businesses_v_version_om_contracts" CASCADE;
  DROP TABLE "_businesses_v_version_om_story" CASCADE;
  DROP TABLE "_businesses_v_version_om_gantt" CASCADE;
  DROP TABLE "_businesses_v_version_om_stations_facts" CASCADE;
  DROP TABLE "_businesses_v_version_om_stations" CASCADE;
  DROP TABLE "_businesses_v_version_om_route_facts" CASCADE;
  DROP TABLE "_businesses_v_version_farm_pillars" CASCADE;
  DROP TABLE "_businesses_v_version_farm_between_flocks" CASCADE;
  DROP TABLE "_businesses_v" CASCADE;
  DROP TABLE "_businesses_v_rels" CASCADE;
  DROP TABLE "projects_regions" CASCADE;
  DROP TABLE "projects_sites" CASCADE;
  DROP TABLE "projects_photos" CASCADE;
  DROP TABLE "projects" CASCADE;
  DROP TABLE "projects_rels" CASCADE;
  DROP TABLE "_projects_v_version_regions" CASCADE;
  DROP TABLE "_projects_v_version_sites" CASCADE;
  DROP TABLE "_projects_v_version_photos" CASCADE;
  DROP TABLE "_projects_v" CASCADE;
  DROP TABLE "_projects_v_rels" CASCADE;
  DROP TABLE "case_studies_facts" CASCADE;
  DROP TABLE "case_studies_numbers" CASCADE;
  DROP TABLE "case_studies_stages" CASCADE;
  DROP TABLE "case_studies" CASCADE;
  DROP TABLE "_case_studies_v_version_facts" CASCADE;
  DROP TABLE "_case_studies_v_version_numbers" CASCADE;
  DROP TABLE "_case_studies_v_version_stages" CASCADE;
  DROP TABLE "_case_studies_v" CASCADE;
  DROP TABLE "documents" CASCADE;
  DROP TABLE "_documents_v" CASCADE;
  DROP TABLE "clients" CASCADE;
  DROP TABLE "people" CASCADE;
  DROP TABLE "people_rels" CASCADE;
  DROP TABLE "_people_v" CASCADE;
  DROP TABLE "_people_v_rels" CASCADE;
  DROP TABLE "units" CASCADE;
  DROP TABLE "milestones" CASCADE;
  DROP TABLE "recognitions" CASCADE;
  DROP TABLE "_recognitions_v" CASCADE;
  DROP TABLE "issuers" CASCADE;
  DROP TABLE "districts" CASCADE;
  DROP TABLE "locations_highlights" CASCADE;
  DROP TABLE "locations" CASCADE;
  DROP TABLE "locations_rels" CASCADE;
  DROP TABLE "sdgs" CASCADE;
  DROP TABLE "faqs" CASCADE;
  DROP TABLE "jobs" CASCADE;
  DROP TABLE "_jobs_v" CASCADE;
  DROP TABLE "rooms_highlights" CASCADE;
  DROP TABLE "rooms_suitable_for" CASCADE;
  DROP TABLE "rooms_photos" CASCADE;
  DROP TABLE "rooms" CASCADE;
  DROP TABLE "facilities" CASCADE;
  DROP TABLE "differentiators" CASCADE;
  DROP TABLE "experiences_images" CASCADE;
  DROP TABLE "experiences" CASCADE;
  DROP TABLE "packages_bullets" CASCADE;
  DROP TABLE "packages" CASCADE;
  DROP TABLE "reviews" CASCADE;
  DROP TABLE "_reviews_v" CASCADE;
  DROP TABLE "kalam_places" CASCADE;
  DROP TABLE "kalam_distances" CASCADE;
  DROP TABLE "farms" CASCADE;
  DROP TABLE "biosecurity_zones_checks" CASCADE;
  DROP TABLE "biosecurity_zones" CASCADE;
  DROP TABLE "environment_items" CASCADE;
  DROP TABLE "cycle_steps" CASCADE;
  DROP TABLE "enquiries" CASCADE;
  DROP TABLE "applications" CASCADE;
  DROP TABLE "stats_items" CASCADE;
  DROP TABLE "stats" CASCADE;
  DROP TABLE "solar_estimator_presets" CASCADE;
  DROP TABLE "solar_estimator_covers" CASCADE;
  DROP TABLE "solar_estimator" CASCADE;
  DROP TABLE "home_slides" CASCADE;
  DROP TABLE "home_numbers" CASCADE;
  DROP TABLE "home_spotlight_figures" CASCADE;
  DROP TABLE "home" CASCADE;
  DROP TABLE "_home_v_version_slides" CASCADE;
  DROP TABLE "_home_v_version_numbers" CASCADE;
  DROP TABLE "_home_v_version_spotlight_figures" CASCADE;
  DROP TABLE "_home_v" CASCADE;
  DROP TABLE "about_figures" CASCADE;
  DROP TABLE "about_who_mission" CASCADE;
  DROP TABLE "about_values" CASCADE;
  DROP TABLE "about_provinces" CASCADE;
  DROP TABLE "about_impact" CASCADE;
  DROP TABLE "about_sdg_contributions" CASCADE;
  DROP TABLE "about" CASCADE;
  DROP TABLE "_about_v_version_figures" CASCADE;
  DROP TABLE "_about_v_version_who_mission" CASCADE;
  DROP TABLE "_about_v_version_values" CASCADE;
  DROP TABLE "_about_v_version_provinces" CASCADE;
  DROP TABLE "_about_v_version_impact" CASCADE;
  DROP TABLE "_about_v_version_sdg_contributions" CASCADE;
  DROP TABLE "_about_v" CASCADE;
  DROP TABLE "team_page_figures" CASCADE;
  DROP TABLE "team_page" CASCADE;
  DROP TABLE "_team_page_v_version_figures" CASCADE;
  DROP TABLE "_team_page_v" CASCADE;
  DROP TABLE "contact_page_guidance" CASCADE;
  DROP TABLE "contact_page" CASCADE;
  DROP TABLE "_contact_page_v_version_guidance" CASCADE;
  DROP TABLE "_contact_page_v" CASCADE;
  DROP TABLE "projects_page_figures" CASCADE;
  DROP TABLE "projects_page" CASCADE;
  DROP TABLE "_projects_page_v_version_figures" CASCADE;
  DROP TABLE "_projects_page_v" CASCADE;
  DROP TABLE "careers_page" CASCADE;
  DROP TABLE "_careers_page_v" CASCADE;
  DROP TABLE "privacy_page" CASCADE;
  DROP TABLE "_privacy_page_v" CASCADE;
  ALTER TABLE "payload_locked_documents_rels" DROP CONSTRAINT "payload_locked_documents_rels_businesses_fk";
  
  ALTER TABLE "payload_locked_documents_rels" DROP CONSTRAINT "payload_locked_documents_rels_projects_fk";
  
  ALTER TABLE "payload_locked_documents_rels" DROP CONSTRAINT "payload_locked_documents_rels_case_studies_fk";
  
  ALTER TABLE "payload_locked_documents_rels" DROP CONSTRAINT "payload_locked_documents_rels_documents_fk";
  
  ALTER TABLE "payload_locked_documents_rels" DROP CONSTRAINT "payload_locked_documents_rels_clients_fk";
  
  ALTER TABLE "payload_locked_documents_rels" DROP CONSTRAINT "payload_locked_documents_rels_people_fk";
  
  ALTER TABLE "payload_locked_documents_rels" DROP CONSTRAINT "payload_locked_documents_rels_units_fk";
  
  ALTER TABLE "payload_locked_documents_rels" DROP CONSTRAINT "payload_locked_documents_rels_milestones_fk";
  
  ALTER TABLE "payload_locked_documents_rels" DROP CONSTRAINT "payload_locked_documents_rels_recognitions_fk";
  
  ALTER TABLE "payload_locked_documents_rels" DROP CONSTRAINT "payload_locked_documents_rels_issuers_fk";
  
  ALTER TABLE "payload_locked_documents_rels" DROP CONSTRAINT "payload_locked_documents_rels_districts_fk";
  
  ALTER TABLE "payload_locked_documents_rels" DROP CONSTRAINT "payload_locked_documents_rels_locations_fk";
  
  ALTER TABLE "payload_locked_documents_rels" DROP CONSTRAINT "payload_locked_documents_rels_sdgs_fk";
  
  ALTER TABLE "payload_locked_documents_rels" DROP CONSTRAINT "payload_locked_documents_rels_faqs_fk";
  
  ALTER TABLE "payload_locked_documents_rels" DROP CONSTRAINT "payload_locked_documents_rels_jobs_fk";
  
  ALTER TABLE "payload_locked_documents_rels" DROP CONSTRAINT "payload_locked_documents_rels_rooms_fk";
  
  ALTER TABLE "payload_locked_documents_rels" DROP CONSTRAINT "payload_locked_documents_rels_facilities_fk";
  
  ALTER TABLE "payload_locked_documents_rels" DROP CONSTRAINT "payload_locked_documents_rels_differentiators_fk";
  
  ALTER TABLE "payload_locked_documents_rels" DROP CONSTRAINT "payload_locked_documents_rels_experiences_fk";
  
  ALTER TABLE "payload_locked_documents_rels" DROP CONSTRAINT "payload_locked_documents_rels_packages_fk";
  
  ALTER TABLE "payload_locked_documents_rels" DROP CONSTRAINT "payload_locked_documents_rels_reviews_fk";
  
  ALTER TABLE "payload_locked_documents_rels" DROP CONSTRAINT "payload_locked_documents_rels_kalam_places_fk";
  
  ALTER TABLE "payload_locked_documents_rels" DROP CONSTRAINT "payload_locked_documents_rels_kalam_distances_fk";
  
  ALTER TABLE "payload_locked_documents_rels" DROP CONSTRAINT "payload_locked_documents_rels_farms_fk";
  
  ALTER TABLE "payload_locked_documents_rels" DROP CONSTRAINT "payload_locked_documents_rels_biosecurity_zones_fk";
  
  ALTER TABLE "payload_locked_documents_rels" DROP CONSTRAINT "payload_locked_documents_rels_environment_items_fk";
  
  ALTER TABLE "payload_locked_documents_rels" DROP CONSTRAINT "payload_locked_documents_rels_cycle_steps_fk";
  
  ALTER TABLE "payload_locked_documents_rels" DROP CONSTRAINT "payload_locked_documents_rels_enquiries_fk";
  
  ALTER TABLE "payload_locked_documents_rels" DROP CONSTRAINT "payload_locked_documents_rels_applications_fk";
  
  DROP INDEX "payload_locked_documents_rels_businesses_id_idx";
  DROP INDEX "payload_locked_documents_rels_projects_id_idx";
  DROP INDEX "payload_locked_documents_rels_case_studies_id_idx";
  DROP INDEX "payload_locked_documents_rels_documents_id_idx";
  DROP INDEX "payload_locked_documents_rels_clients_id_idx";
  DROP INDEX "payload_locked_documents_rels_people_id_idx";
  DROP INDEX "payload_locked_documents_rels_units_id_idx";
  DROP INDEX "payload_locked_documents_rels_milestones_id_idx";
  DROP INDEX "payload_locked_documents_rels_recognitions_id_idx";
  DROP INDEX "payload_locked_documents_rels_issuers_id_idx";
  DROP INDEX "payload_locked_documents_rels_districts_id_idx";
  DROP INDEX "payload_locked_documents_rels_locations_id_idx";
  DROP INDEX "payload_locked_documents_rels_sdgs_id_idx";
  DROP INDEX "payload_locked_documents_rels_faqs_id_idx";
  DROP INDEX "payload_locked_documents_rels_jobs_id_idx";
  DROP INDEX "payload_locked_documents_rels_rooms_id_idx";
  DROP INDEX "payload_locked_documents_rels_facilities_id_idx";
  DROP INDEX "payload_locked_documents_rels_differentiators_id_idx";
  DROP INDEX "payload_locked_documents_rels_experiences_id_idx";
  DROP INDEX "payload_locked_documents_rels_packages_id_idx";
  DROP INDEX "payload_locked_documents_rels_reviews_id_idx";
  DROP INDEX "payload_locked_documents_rels_kalam_places_id_idx";
  DROP INDEX "payload_locked_documents_rels_kalam_distances_id_idx";
  DROP INDEX "payload_locked_documents_rels_farms_id_idx";
  DROP INDEX "payload_locked_documents_rels_biosecurity_zones_id_idx";
  DROP INDEX "payload_locked_documents_rels_environment_items_id_idx";
  DROP INDEX "payload_locked_documents_rels_cycle_steps_id_idx";
  DROP INDEX "payload_locked_documents_rels_enquiries_id_idx";
  DROP INDEX "payload_locked_documents_rels_applications_id_idx";
  ALTER TABLE "payload_locked_documents_rels" DROP COLUMN "businesses_id";
  ALTER TABLE "payload_locked_documents_rels" DROP COLUMN "projects_id";
  ALTER TABLE "payload_locked_documents_rels" DROP COLUMN "case_studies_id";
  ALTER TABLE "payload_locked_documents_rels" DROP COLUMN "documents_id";
  ALTER TABLE "payload_locked_documents_rels" DROP COLUMN "clients_id";
  ALTER TABLE "payload_locked_documents_rels" DROP COLUMN "people_id";
  ALTER TABLE "payload_locked_documents_rels" DROP COLUMN "units_id";
  ALTER TABLE "payload_locked_documents_rels" DROP COLUMN "milestones_id";
  ALTER TABLE "payload_locked_documents_rels" DROP COLUMN "recognitions_id";
  ALTER TABLE "payload_locked_documents_rels" DROP COLUMN "issuers_id";
  ALTER TABLE "payload_locked_documents_rels" DROP COLUMN "districts_id";
  ALTER TABLE "payload_locked_documents_rels" DROP COLUMN "locations_id";
  ALTER TABLE "payload_locked_documents_rels" DROP COLUMN "sdgs_id";
  ALTER TABLE "payload_locked_documents_rels" DROP COLUMN "faqs_id";
  ALTER TABLE "payload_locked_documents_rels" DROP COLUMN "jobs_id";
  ALTER TABLE "payload_locked_documents_rels" DROP COLUMN "rooms_id";
  ALTER TABLE "payload_locked_documents_rels" DROP COLUMN "facilities_id";
  ALTER TABLE "payload_locked_documents_rels" DROP COLUMN "differentiators_id";
  ALTER TABLE "payload_locked_documents_rels" DROP COLUMN "experiences_id";
  ALTER TABLE "payload_locked_documents_rels" DROP COLUMN "packages_id";
  ALTER TABLE "payload_locked_documents_rels" DROP COLUMN "reviews_id";
  ALTER TABLE "payload_locked_documents_rels" DROP COLUMN "kalam_places_id";
  ALTER TABLE "payload_locked_documents_rels" DROP COLUMN "kalam_distances_id";
  ALTER TABLE "payload_locked_documents_rels" DROP COLUMN "farms_id";
  ALTER TABLE "payload_locked_documents_rels" DROP COLUMN "biosecurity_zones_id";
  ALTER TABLE "payload_locked_documents_rels" DROP COLUMN "environment_items_id";
  ALTER TABLE "payload_locked_documents_rels" DROP COLUMN "cycle_steps_id";
  ALTER TABLE "payload_locked_documents_rels" DROP COLUMN "enquiries_id";
  ALTER TABLE "payload_locked_documents_rels" DROP COLUMN "applications_id";
  ALTER TABLE "site_settings" DROP COLUMN "office_hours";
  ALTER TABLE "site_settings" DROP COLUMN "whatsapp";
  ALTER TABLE "site_settings" DROP COLUMN "directions_url";
  DROP TYPE "public"."enum_businesses_overview_serve_icon";
  DROP TYPE "public"."enum_businesses_services_icon";
  DROP TYPE "public"."enum_businesses_kind";
  DROP TYPE "public"."enum_businesses_status";
  DROP TYPE "public"."enum__businesses_v_version_overview_serve_icon";
  DROP TYPE "public"."enum__businesses_v_version_services_icon";
  DROP TYPE "public"."enum__businesses_v_version_kind";
  DROP TYPE "public"."enum__businesses_v_version_status";
  DROP TYPE "public"."enum_projects_regions";
  DROP TYPE "public"."enum_projects_sector";
  DROP TYPE "public"."enum_projects_status";
  DROP TYPE "public"."enum__projects_v_version_regions";
  DROP TYPE "public"."enum__projects_v_version_sector";
  DROP TYPE "public"."enum__projects_v_version_status";
  DROP TYPE "public"."enum_case_studies_status";
  DROP TYPE "public"."enum__case_studies_v_version_status";
  DROP TYPE "public"."enum_documents_type";
  DROP TYPE "public"."enum_documents_status";
  DROP TYPE "public"."enum__documents_v_version_type";
  DROP TYPE "public"."enum__documents_v_version_status";
  DROP TYPE "public"."enum_people_status";
  DROP TYPE "public"."enum__people_v_version_status";
  DROP TYPE "public"."enum_units_group";
  DROP TYPE "public"."enum_recognitions_status";
  DROP TYPE "public"."enum__recognitions_v_version_status";
  DROP TYPE "public"."enum_districts_province";
  DROP TYPE "public"."enum_locations_province";
  DROP TYPE "public"."enum_faqs_page";
  DROP TYPE "public"."enum_jobs_type";
  DROP TYPE "public"."enum_jobs_status";
  DROP TYPE "public"."enum__jobs_v_version_type";
  DROP TYPE "public"."enum__jobs_v_version_status";
  DROP TYPE "public"."enum_rooms_suitable_for";
  DROP TYPE "public"."enum_facilities_icon";
  DROP TYPE "public"."enum_differentiators_icon";
  DROP TYPE "public"."enum_reviews_status";
  DROP TYPE "public"."enum__reviews_v_version_status";
  DROP TYPE "public"."enum_environment_items_icon";
  DROP TYPE "public"."enum_enquiries_status";
  DROP TYPE "public"."enum_enquiries_business";
  DROP TYPE "public"."enum_enquiries_type";
  DROP TYPE "public"."enum_enquiries_delivery_state";
  DROP TYPE "public"."enum_applications_status";
  DROP TYPE "public"."enum_applications_delivery_state";
  DROP TYPE "public"."enum_home_status";
  DROP TYPE "public"."enum__home_v_version_status";
  DROP TYPE "public"."enum_about_values_icon";
  DROP TYPE "public"."enum_about_provinces_province";
  DROP TYPE "public"."enum_about_status";
  DROP TYPE "public"."enum__about_v_version_values_icon";
  DROP TYPE "public"."enum__about_v_version_provinces_province";
  DROP TYPE "public"."enum__about_v_version_status";
  DROP TYPE "public"."enum_team_page_status";
  DROP TYPE "public"."enum__team_page_v_version_status";
  DROP TYPE "public"."enum_contact_page_guidance_business";
  DROP TYPE "public"."enum_contact_page_status";
  DROP TYPE "public"."enum__contact_page_v_version_guidance_business";
  DROP TYPE "public"."enum__contact_page_v_version_status";
  DROP TYPE "public"."enum_projects_page_status";
  DROP TYPE "public"."enum__projects_page_v_version_status";
  DROP TYPE "public"."enum_careers_page_status";
  DROP TYPE "public"."enum__careers_page_v_version_status";
  DROP TYPE "public"."enum_privacy_page_status";
  DROP TYPE "public"."enum__privacy_page_v_version_status";`)
}
