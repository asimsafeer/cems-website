import * as migration_20261215_083845_initial from './20261215_083845_initial';
import * as migration_20261215_112021_phase1_site_globals from './20261215_112021_phase1_site_globals';
import * as migration_20261215_125216_phase2_foundation from './20261215_125216_phase2_foundation';
import * as migration_20261215_132020_phase2_collections from './20261215_132020_phase2_collections';
import * as migration_20261215_155700_rename_numbers_to_figures from './20261215_155700_rename_numbers_to_figures';
import * as migration_20261216_044604_phase3_import_support from './20261216_044604_phase3_import_support';
import * as migration_20261216_050204_phase3_import_fields from './20261216_050204_phase3_import_fields';
import * as migration_20261216_053316_phase3_project_home_card from './20261216_053316_phase3_project_home_card';
import * as migration_20261216_054053_phase3_hotel_fields from './20261216_054053_phase3_hotel_fields';
import * as migration_20261216_054147_phase3_zone_heading from './20261216_054147_phase3_zone_heading';
import * as migration_20261216_054542_phase3_business_content from './20261216_054542_phase3_business_content';
import * as migration_20261216_054903_phase3_contact_social from './20261216_054903_phase3_contact_social';
import * as migration_20261216_094850_phase4_page_copy from './20261216_094850_phase4_page_copy';
import * as migration_20261216_095159_phase4_home_links from './20261216_095159_phase4_home_links';
import * as migration_20261217_034752_phase5_business_template from './20261217_034752_phase5_business_template';
import * as migration_20261217_035900_phase5_section_nav_labels from './20261217_035900_phase5_section_nav_labels';
import * as migration_20261217_095741_phase6_venues from './20261217_095741_phase6_venues';
import * as migration_20261217_100341_phase6_hotel_distance_heading from './20261217_100341_phase6_hotel_distance_heading';
import * as migration_20261218_091757_phase7_projects from './20261218_091757_phase7_projects';
import * as migration_20261220_060745_phase8_drop_delivery from './20261220_060745_phase8_drop_delivery';
import * as migration_20261220_060752_phase8_enquiry_fields from './20261220_060752_phase8_enquiry_fields';
import * as migration_20261220_140203_phase8_applications_careers from './20261220_140203_phase8_applications_careers';

export const migrations = [
  {
    up: migration_20261215_083845_initial.up,
    down: migration_20261215_083845_initial.down,
    name: '20261215_083845_initial',
  },
  {
    up: migration_20261215_112021_phase1_site_globals.up,
    down: migration_20261215_112021_phase1_site_globals.down,
    name: '20261215_112021_phase1_site_globals',
  },
  {
    up: migration_20261215_125216_phase2_foundation.up,
    down: migration_20261215_125216_phase2_foundation.down,
    name: '20261215_125216_phase2_foundation',
  },
  {
    up: migration_20261215_132020_phase2_collections.up,
    down: migration_20261215_132020_phase2_collections.down,
    name: '20261215_132020_phase2_collections',
  },
  {
    up: migration_20261215_155700_rename_numbers_to_figures.up,
    down: migration_20261215_155700_rename_numbers_to_figures.down,
    name: '20261215_155700_rename_numbers_to_figures',
  },
  {
    up: migration_20261216_044604_phase3_import_support.up,
    down: migration_20261216_044604_phase3_import_support.down,
    name: '20261216_044604_phase3_import_support',
  },
  {
    up: migration_20261216_050204_phase3_import_fields.up,
    down: migration_20261216_050204_phase3_import_fields.down,
    name: '20261216_050204_phase3_import_fields',
  },
  {
    up: migration_20261216_053316_phase3_project_home_card.up,
    down: migration_20261216_053316_phase3_project_home_card.down,
    name: '20261216_053316_phase3_project_home_card',
  },
  {
    up: migration_20261216_054053_phase3_hotel_fields.up,
    down: migration_20261216_054053_phase3_hotel_fields.down,
    name: '20261216_054053_phase3_hotel_fields',
  },
  {
    up: migration_20261216_054147_phase3_zone_heading.up,
    down: migration_20261216_054147_phase3_zone_heading.down,
    name: '20261216_054147_phase3_zone_heading',
  },
  {
    up: migration_20261216_054542_phase3_business_content.up,
    down: migration_20261216_054542_phase3_business_content.down,
    name: '20261216_054542_phase3_business_content',
  },
  {
    up: migration_20261216_054903_phase3_contact_social.up,
    down: migration_20261216_054903_phase3_contact_social.down,
    name: '20261216_054903_phase3_contact_social',
  },
  {
    up: migration_20261216_094850_phase4_page_copy.up,
    down: migration_20261216_094850_phase4_page_copy.down,
    name: '20261216_094850_phase4_page_copy',
  },
  {
    up: migration_20261216_095159_phase4_home_links.up,
    down: migration_20261216_095159_phase4_home_links.down,
    name: '20261216_095159_phase4_home_links',
  },
  {
    up: migration_20261217_034752_phase5_business_template.up,
    down: migration_20261217_034752_phase5_business_template.down,
    name: '20261217_034752_phase5_business_template',
  },
  {
    up: migration_20261217_035900_phase5_section_nav_labels.up,
    down: migration_20261217_035900_phase5_section_nav_labels.down,
    name: '20261217_035900_phase5_section_nav_labels',
  },
  {
    up: migration_20261217_095741_phase6_venues.up,
    down: migration_20261217_095741_phase6_venues.down,
    name: '20261217_095741_phase6_venues',
  },
  {
    up: migration_20261217_100341_phase6_hotel_distance_heading.up,
    down: migration_20261217_100341_phase6_hotel_distance_heading.down,
    name: '20261217_100341_phase6_hotel_distance_heading',
  },
  {
    up: migration_20261218_091757_phase7_projects.up,
    down: migration_20261218_091757_phase7_projects.down,
    name: '20261218_091757_phase7_projects',
  },
  {
    up: migration_20261220_060745_phase8_drop_delivery.up,
    down: migration_20261220_060745_phase8_drop_delivery.down,
    name: '20261220_060745_phase8_drop_delivery',
  },
  {
    up: migration_20261220_060752_phase8_enquiry_fields.up,
    down: migration_20261220_060752_phase8_enquiry_fields.down,
    name: '20261220_060752_phase8_enquiry_fields',
  },
  {
    up: migration_20261220_140203_phase8_applications_careers.up,
    down: migration_20261220_140203_phase8_applications_careers.down,
    name: '20261220_140203_phase8_applications_careers'
  },
];
