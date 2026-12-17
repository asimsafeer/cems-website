/**
 * Short interface words for the poultry figures, used when an editor has not typed their own
 * (Poultry page, "Wording that includes numbers"). They name a number; they are not page copy.
 */
export const POULTRY_LABELS = {
  stripSheds: 'controlled sheds',
  stripFarms: 'farms',
  stripBirdsPerFlock: 'birds in each flock',
  stripFlocksPerYear: 'flocks a year',
  stripBirdsPerYear: 'birds a year at full capacity',
  stripSolar: 'of solar power',
  specSheds: (n: number) => (n === 1 ? 'controlled shed' : 'controlled sheds'),
  specSize: (sheds: number) => (sheds === 1 ? 'shed size' : 'each shed'),
  specBirds: 'birds per flock',
  specFlocks: 'flocks a year',
  specBirdsYear: 'birds a year',
  specSolar: 'solar',
  solarTotal: 'Total',
  today: 'Today',
  shareOfCapacity: 'Share of capacity',
} as const
