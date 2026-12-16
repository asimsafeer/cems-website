/**
 * The named figures that repeat across the site (the `stats` global). Pages point at a key, so a
 * number is edited once. Each has a source; the ones CEMS still has to confirm are flagged and show
 * as a warning on the dashboard until cleared.
 */
export type StatSeed = {
  key: string
  label: string
  value: number
  unit?: string
  display: string
  source: string
  needsConfirmation?: boolean
}

const PROTOTYPE = 'The approved prototype'

export const STATS: StatSeed[] = [
  {
    key: 'headcount',
    label: 'People working at CEMS',
    value: 320,
    unit: 'people',
    display: '320+',
    source: `${PROTOTYPE} shows 320+ on Home and Team, 300+ on About and a computed 325 on the Team dot map. One number is used everywhere (decision D7).`,
    needsConfirmation: true,
  },
  {
    key: 'mep-projects',
    label: 'Building services (MEP) projects delivered',
    value: 100,
    unit: 'projects',
    display: '100+',
    source: `${PROTOTYPE} says 100+; 53 MEP projects are listed (decision D11).`,
    needsConfirmation: true,
  },
  {
    key: 'countries',
    label: 'Countries with CEMS projects',
    value: 3,
    unit: 'countries',
    display: '3',
    source: 'Pakistan, Saudi Arabia and Oman (MEP projects).',
  },
  {
    key: 'solar-mw',
    label: 'Solar installed or designed for schools and health centres',
    value: 5.2,
    unit: 'MW',
    display: '5.2 MW',
    source: 'UNHCR frame agreement: 16 health and 76 education facilities.',
  },
  {
    key: 'solar-facilities',
    label: 'Health and education facilities on solar',
    value: 92,
    unit: 'facilities',
    display: '92',
    source: 'UNHCR frame agreement (16 health plus 76 education).',
  },
  {
    key: 'health-facilities',
    label: 'Health facilities on solar',
    value: 16,
    unit: 'facilities',
    display: '16',
    source: 'UNHCR frame agreement.',
  },
  {
    key: 'education-facilities',
    label: 'Education facilities on solar',
    value: 76,
    unit: 'facilities',
    display: '76',
    source: 'UNHCR frame agreement.',
  },
  {
    key: 'co2-solar',
    label: 'CO₂ avoided a year by CEMS solar',
    value: 5800,
    unit: 't CO₂ a year',
    display: '5,800 t',
    source: `${PROTOTYPE}, About page. CEMS to share the calculation behind it.`,
  },
  {
    key: 'brt-journeys',
    label: 'Passenger journeys on the Peshawar BRT',
    value: 300,
    unit: 'M journeys',
    display: '300M+',
    source: 'Journeys through the end of 2024 (TransPeshawar). Use only this figure for journeys.',
  },
  {
    key: 'brt-journeys-2024',
    label: 'Passenger journeys on the Peshawar BRT in 2024',
    value: 86.5,
    unit: 'M journeys',
    display: '86.5M',
    source: 'TransPeshawar figure for 2024.',
  },
  {
    key: 'brt-commuters',
    label: 'Commuters a day on the Peshawar BRT',
    value: 345000,
    unit: 'commuters',
    display: '345,000+',
    source:
      'Approved wording: "300,000 to 345,000+ commuters a day". The counter shows the top of the range.',
  },
  {
    key: 'brt-staff',
    label: 'CEMS staff working on the Peshawar BRT',
    value: 250,
    unit: 'people',
    display: '250',
    source: 'CEMS O&M.',
  },
  {
    key: 'brt-generators',
    label: 'Generators maintained on the Peshawar BRT',
    value: 45,
    unit: 'generators',
    display: '45+',
    source: 'Claim in the prototype with no source yet (plan README section 5, item 14).',
    needsConfirmation: true,
  },
  {
    key: 'brt-backup-mw',
    label: 'Back-up power maintained on the Peshawar BRT',
    value: 1.5,
    unit: 'MW',
    display: '1.5 MW',
    source:
      'Claim in the prototype ("about 1.5 MW") with no source yet (plan README section 5, item 14).',
    needsConfirmation: true,
  },
  {
    key: 'brt-co2',
    label: 'CO₂ the BRT avoids each year',
    value: 31000,
    unit: 't CO₂ a year',
    display: '31,000 t',
    source: 'Claim in the prototype with no source yet (plan README section 5, item 14).',
    needsConfirmation: true,
  },
  {
    key: 'own-solar-kw',
    label: 'Solar on CEMS’s own farms and hotel',
    value: 193,
    unit: 'kW',
    display: '193 kW',
    source: 'Naguman 121 kW, Chamkani 48 kW and Florid Hotel Kalam 24 kW.',
  },
  {
    key: 'hydropower-mw',
    label: 'Hydropower capacity supported',
    value: 599,
    unit: 'MW',
    display: '599 MW',
    source: 'Four plants for PEDO: 440 + 110 + 37 + 11.8 MW.',
  },
  {
    key: 'birds-per-year',
    label: 'Broiler capacity a year at CEMS Poultry',
    value: 768000,
    unit: 'birds',
    display: '768,000',
    source: 'Naguman 612,000 plus Chamkani 156,000 (six flocks a year).',
  },
  {
    key: 'poultry-sheds',
    label: 'Controlled poultry sheds',
    value: 5,
    unit: 'sheds',
    display: '5',
    source: 'Naguman four, Chamkani one.',
  },
  {
    key: 'outreach-areas',
    label: 'Areas reached across Pakistan',
    value: 25,
    unit: 'areas',
    display: '25',
    source: 'Counted from the places shown on the About map; pages should compute it.',
  },
  {
    key: 'team-leaders',
    label: 'Leaders on the Team page',
    value: 10,
    unit: 'leaders',
    display: '10',
    source:
      'Counted from People marked as leaders (director, CEO and eight heads); pages should compute it.',
  },
  {
    key: 'team-units',
    label: 'Businesses and company-wide functions',
    value: 8,
    unit: 'units',
    display: '8',
    source: 'Counted from Units; pages should compute it.',
  },
]
