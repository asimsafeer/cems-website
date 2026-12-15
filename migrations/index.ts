import * as migration_20261215_083845_initial from './20261215_083845_initial';
import * as migration_20261215_112021_phase1_site_globals from './20261215_112021_phase1_site_globals';

export const migrations = [
  {
    up: migration_20261215_083845_initial.up,
    down: migration_20261215_083845_initial.down,
    name: '20261215_083845_initial',
  },
  {
    up: migration_20261215_112021_phase1_site_globals.up,
    down: migration_20261215_112021_phase1_site_globals.down,
    name: '20261215_112021_phase1_site_globals'
  },
];
