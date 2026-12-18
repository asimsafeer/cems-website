/**
 * The work orders and certificates (plan Phase 3, task 7). The prototype ties a document to a
 * project by matching titles; the CMS ties it by record. This table says which project each file
 * belongs to, by the project's title in the prototype's project lists.
 *
 * No PDF is uploaded by the importer: the files hold personal and contract details until a named
 * reviewer has redacted and checked them (docs/redaction-checklist.md).
 */
export const DOCUMENT_PROJECTS: Record<string, { project: string; pages: number }> = {
  'WO_UNHCR_Task_Order_2025-001_Shangla.pdf': {
    project: 'Solarisation designs for health facilities in Shangla',
    pages: 1,
  },
  'WO_UNHCR_Task_Order_2025-002_Solar_Lamps.pdf': {
    project: 'Designs for 4,000 solar lamps in refugee villages',
    pages: 2,
  },
  'WO_UNHCR_Task_Order_2025-003_Street_Lights.pdf': {
    project: 'Solar street-light assessments in 22 refugee villages',
    pages: 2,
  },
  'WO_LALAZAR_Jinnah_Medical_Hospital.pdf': { project: 'Jinnah Medical Hospital', pages: 1 },
  'WO_LALAZAR_THQ_Hospital_Nowshera.pdf': { project: 'THQ Hospital Nowshera', pages: 1 },
  'WO_MASCOT_Cantonment_Board_Hospital.pdf': {
    project: 'Cantonment Board General Hospital',
    pages: 1,
  },
  'WO_AFKAR_Dir_Shopping_Mall.pdf': { project: 'Dir Shopping Mall', pages: 2 },
  'WO_AFKAR_WSSP_Workshop.pdf': { project: 'WSSP vehicle workshop', pages: 1 },
  'Certificate_AFKAR_Hayatabad_Medical_Complex.pdf': {
    project: 'Hayatabad Medical Complex',
    pages: 1,
  },
  'Certificate_AFKAR_Pirzada_Hospital.pdf': { project: 'Pirzada Hospital', pages: 1 },
  'WO_MIMAR_Arbab_Niaz_Stadium.pdf': { project: 'Arbab Niaz Stadium', pages: 1 },
}

/** Case studies: the labels the prototype leaves implicit (it shows three plain pills). */
export const CASE_FACT_LABELS: Record<string, [string, string, string]> = {
  'UNHCR solarisation': ['Client', 'Period', 'Where'],
  'Peshawar BRT': ['Client', 'Period', 'Where'],
  'King Khalid Airport': ['Partner', 'Where', 'Sector'],
  Hydropower: ['Client', 'Period', 'Where'],
  'Our hotel and farms': ['Businesses', 'Period', 'Where'],
}

/** The project each case study relates to (by project title). Hydropower has no single project. */
export const CASE_PROJECTS: Record<string, string | null> = {
  'UNHCR solarisation': 'Solar for 92 health and education facilities',
  'Peshawar BRT': 'Peshawar BRT: generators, dewatering pumps and fuel supply',
  'King Khalid Airport': 'King Khalid International Airport pumping stations',
  Hydropower: null,
  'Our hotel and farms': 'Florid Hotel Kalam',
}

/** Which project each Home card (the prototype's `FEAT`, by position) is attached to. */
export const FEATURED_PROJECTS = [
  'Solar for 92 health and education facilities',
  'Peshawar BRT: generators, dewatering pumps and fuel supply',
  'King Khalid International Airport pumping stations',
  'Matiltan Hydropower Plant',
] as const

/**
 * Case studies whose "See all projects" link covers more than the story's own business (the hotel
 * and farms story lists Hospitality and Poultry), and whose picture is a grid of tiles instead of a photo
 * (the UNHCR story: 16 health facilities and 76 schools, 92 in all). Keyed by the tab label.
 */
export const CASE_FILTERS: Record<string, string[]> = {
  'Our hotel and farms': ['hospitality', 'poultry'],
}

export const CASE_TILES: Record<string, { label: string; count: number; tone: string }[]> = {
  'UNHCR solarisation': [
    { label: 'Health', count: 16, tone: 'primary' },
    { label: 'Education', count: 76, tone: 'dark' },
  ],
}
