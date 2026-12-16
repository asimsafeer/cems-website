/** The import steps in dependency order. `collections` are the names `--only` accepts besides the step name. */
import type { Migration } from './context'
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
]
