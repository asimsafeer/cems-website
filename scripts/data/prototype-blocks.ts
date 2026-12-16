/**
 * Which data constants to read from which prototype page, and how many entries each must have.
 * The counts are the ones in plan/appendix-data-inventory.md. If the prototype changes, the
 * extractor stops instead of quietly writing different data.
 */
export type BlockSpec = {
  name: string
  /** Exact length of an array, or the number of keys of an object. Omit to skip the check. */
  count?: number
}

export const PAGES: Record<string, BlockSpec[]> = {
  'index.html': [
    { name: 'SLIDES', count: 3 },
    { name: 'BIZ', count: 5 },
    { name: 'FEAT', count: 4 },
    { name: 'REC', count: 9 },
    { name: 'RF', count: 3 },
    { name: 'SDGS', count: 10 },
    { name: 'LOGOS', count: 20 },
    { name: 'WORDMARKS', count: 9 },
  ],
  'about.html': [
    { name: 'BIZ', count: 5 },
    { name: 'MS', count: 7 },
    { name: 'LOC', count: 25 },
    { name: 'PROV', count: 6 },
    { name: 'IMP', count: 8 },
    { name: 'SDG', count: 10 },
    { name: 'VAL', count: 5 },
    { name: 'VICON', count: 5 },
  ],
  'team.html': [{ name: 'DIR' }, { name: 'CEO' }, { name: 'UNITS', count: 8 }],
  'energy.html': [
    { name: 'D', count: 21 },
    { name: 'YIELD' },
    { name: 'PANEL' },
    { name: 'AREA' },
    { name: 'CO2' },
    { name: 'TREE' },
    { name: 'FT', count: 6 },
    { name: 'COV', count: 3 },
  ],
  'mep.html': [{ name: 'D', count: 21 }],
  'om.html': [{ name: 'D', count: 21 }],
  'hospitality.html': [
    { name: 'ROOMS', count: 4 },
    { name: 'PIC', count: 4 },
    { name: 'FAC', count: 9 },
    { name: 'DIFF', count: 6 },
    { name: 'EXP', count: 3 },
    { name: 'KAL', count: 8 },
    { name: 'DIST', count: 8 },
    { name: 'PKG', count: 4 },
    { name: 'REV', count: 4 },
  ],
  'poultry.html': [
    { name: 'ZONES', count: 4 },
    { name: 'ENV', count: 6 },
    { name: 'FARMS', count: 2 },
    { name: 'CYC', count: 5 },
    { name: 'KW', count: 3 },
    { name: 'OTHERS', count: 4 },
  ],
  'projects.html': [
    { name: 'BIZ', count: 5 },
    { name: 'REG', count: 8 },
    { name: 'P', count: 22 },
    { name: 'MEP', count: 53 },
    { name: 'CASES', count: 5 },
    { name: 'DOCS', count: 11 },
  ],
  'contact.html': [
    { name: 'MAIL' },
    { name: 'BIZ', count: 6 },
    { name: 'WHY', count: 6 },
    { name: 'SOCIAL', count: 3 },
  ],
}
