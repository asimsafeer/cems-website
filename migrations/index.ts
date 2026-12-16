import * as migration_20261215_083845_initial from './20261215_083845_initial';
import * as migration_20261215_112021_phase1_site_globals from './20261215_112021_phase1_site_globals';
import * as migration_20261215_125216_phase2_foundation from './20261215_125216_phase2_foundation';
import * as migration_20261215_132020_phase2_collections from './20261215_132020_phase2_collections';
import * as migration_20261215_155700_rename_numbers_to_figures from './20261215_155700_rename_numbers_to_figures';
import * as migration_20261216_044604_phase3_import_support from './20261216_044604_phase3_import_support';
import * as migration_20261216_050204_phase3_import_fields from './20261216_050204_phase3_import_fields';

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
    name: '20261216_050204_phase3_import_fields'
  },
];
