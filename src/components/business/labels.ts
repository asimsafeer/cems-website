/**
 * Short interface labels on the business pages: the names of the small headings and buttons that
 * belong to the template, not to a business. Everything an editor writes about a business comes
 * from the CMS.
 */
export const LABELS = {
  whoWeWorkFor: 'Who we work for',
  clients: 'Clients and partners',
  whatWeDeliver: 'What we deliver',
  whereWeHaveDoneIt: 'Where we have done it',
  showOnTheMap: 'Show on the map',
  seeFlagship: 'See flagship projects',
  seeGallery: 'See the project gallery',
  exploreService: 'Explore this service',
  stage: (i: number, n: number) => `Stage ${i} of ${n}`,
  example: 'Example:',
  sitesAndScope: 'Sites and scope',
  viewProject: 'Read the project',
  onThisPage: 'On this page',
  services: 'Services',
  approachStages: 'Project stages',
  systemSize: 'System size',
  systemType: 'System type',
  estimator: {
    building: 'Building type',
    monthlyRange: 'Monthly electricity use',
    monthlyKwh: 'Monthly use in kWh',
    cover: 'How much to cover',
    kw: 'kW of solar',
    panels: 'panels',
    area: 'm² of roof',
    generation: 'kWh a year',
    co2: 'tonnes of CO₂ saved a year',
    trees: 'trees’ worth of CO₂ a year',
    share: 'of your use covered',
  },
  route: {
    endStation: 'End or depot station',
    notToScale: 'Schematic, not to scale',
    wholeRoute: 'Show the whole route',
  },
} as const
