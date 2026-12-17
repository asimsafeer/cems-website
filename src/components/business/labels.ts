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
} as const
