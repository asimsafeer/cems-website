import * as migration_20261215_083845_initial from './20261215_083845_initial';

export const migrations = [
  {
    up: migration_20261215_083845_initial.up,
    down: migration_20261215_083845_initial.down,
    name: '20261215_083845_initial'
  },
];
