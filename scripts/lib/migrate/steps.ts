/** The import steps in dependency order. `collections` are the names `--only` accepts besides the step name. */
import type { Migration } from './context'
import {
  importCaseStudies,
  importDocuments,
  importFaqs,
  importProjects,
  importRecognitions,
} from './steps/content'
import { importBusinesses } from './steps/businesses'
import {
  importAbout,
  importCareersPage,
  importContactPage,
  importHome,
  importProjectsPage,
  importRedirects,
  importSiteSettings,
  importSolarEstimator,
  importStats,
  importTeamPage,
} from './steps/pages'
import { importHotel, importPoultry } from './steps/venues'
import {
  importBusinessShells,
  importClients,
  importCompanyMilestones,
  importDistricts,
  importGoals,
  importIssuers,
  importMedia,
  importOutreach,
  importPeople,
  importUnits,
} from './steps/reference'

export type Step = {
  name: string
  collections: string[]
  run: (m: Migration) => Promise<void>
}

export const STEPS: Step[] = [
  { name: 'media', collections: ['media'], run: importMedia },
  { name: 'issuers', collections: ['issuers'], run: importIssuers },
  { name: 'goals', collections: ['sdgs'], run: importGoals },
  { name: 'districts', collections: ['districts'], run: importDistricts },
  { name: 'clients', collections: ['clients'], run: importClients },
  { name: 'business-shells', collections: [], run: importBusinessShells },
  { name: 'people', collections: ['people'], run: importPeople },
  { name: 'units', collections: ['units'], run: importUnits },
  { name: 'outreach', collections: ['locations'], run: importOutreach },
  { name: 'company-milestones', collections: ['milestones'], run: importCompanyMilestones },
  { name: 'projects', collections: ['projects'], run: importProjects },
  { name: 'documents', collections: ['documents'], run: importDocuments },
  { name: 'case-studies', collections: ['case-studies'], run: importCaseStudies },
  { name: 'recognitions', collections: ['recognitions'], run: importRecognitions },
  { name: 'faqs', collections: ['faqs'], run: importFaqs },
  {
    name: 'hotel',
    collections: [
      'rooms',
      'facilities',
      'differentiators',
      'experiences',
      'kalam-places',
      'kalam-distances',
      'packages',
      'reviews',
    ],
    run: importHotel,
  },
  {
    name: 'poultry',
    collections: ['farms', 'biosecurity-zones', 'environment-items', 'cycle-steps'],
    run: importPoultry,
  },
  { name: 'stats', collections: ['stats'], run: importStats },
  { name: 'solar-estimator', collections: ['solar-estimator'], run: importSolarEstimator },
  { name: 'businesses', collections: ['businesses'], run: importBusinesses },
  { name: 'site-settings', collections: ['site-settings'], run: importSiteSettings },
  { name: 'home', collections: ['home'], run: importHome },
  { name: 'about', collections: ['about'], run: importAbout },
  { name: 'team-page', collections: ['team-page'], run: importTeamPage },
  { name: 'careers-page', collections: ['careers-page'], run: importCareersPage },
  { name: 'contact-page', collections: ['contact-page'], run: importContactPage },
  { name: 'projects-page', collections: ['projects-page'], run: importProjectsPage },
  { name: 'redirects', collections: ['redirects'], run: importRedirects },
]
