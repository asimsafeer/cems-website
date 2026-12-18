import { Suspense } from 'react'

import { ClientsSection } from '@/components/home/ClientsSection'
import { Head } from '@/components/home/Head'
import { Band, Button, CtaBand, type Crumb } from '@/components/ui/primitives'
import { SubNav } from '@/components/ui/SubNav'
import { DEFAULT_STATE, facetCounts, sortProjects } from '@/lib/project-filters'
import type { ProjectsPageData } from '@/lib/pages/projects'

import { CasesSection } from './CasesSection'
import { DocumentsSection } from './DocumentsSection'
import { Explorer } from './Explorer'
import { ExplorerView } from './ExplorerView'
import { GrowthChart, GrowthChartView } from './GrowthChart'
import { PROJECT_LABELS } from './labels'
import { ProjectsHero } from './ProjectsHero'
import { RegionBars, RegionBarsView } from './RegionBars'

/** /projects: hero, clients, case studies, explorer, documents, growth, recognition, closing band. */
export function ProjectsPage({ data, crumbs }: { data: ProjectsPageData; crumbs: Crumb[] }) {
  const { explorer, growth } = data
  const valid = {
    biz: explorer.businesses.map((b) => b.key),
    sector: explorer.sectors.map((s) => s.key),
    region: explorer.regions.map((r) => r.key),
    years: explorer.years,
  }
  const labels = { businessNames: explorer.businessNames, sectorLabels: explorer.sectorLabels }
  const businessOptions = explorer.businesses.map((b) => ({ key: b.key, label: b.name }))
  // What the server draws before the browser can read the address: the default list, first page only.
  const fallback = (
    <ExplorerView
      businesses={businessOptions}
      counts={facetCounts(explorer.items, DEFAULT_STATE)}
      hasDocuments={explorer.items.some((item) => item.hasDoc)}
      labels={labels}
      queryValue=""
      regions={explorer.regions}
      results={sortProjects(explorer.items, DEFAULT_STATE.sort)}
      sectors={explorer.sectors}
      state={DEFAULT_STATE}
      total={explorer.items.length}
    />
  )

  return (
    <>
      <SubNav items={data.nav} label={PROJECT_LABELS.onThisPage} />
      <ProjectsHero crumbs={crumbs} data={data} />
      {data.clients.items.length > 0 ? <ClientsSection data={data.clients} /> : null}
      <CasesSection data={data.cases} />

      <Band id="explore">
        <Head section={explorer.section} />
        <Suspense fallback={fallback}>
          <Explorer
            businesses={businessOptions}
            items={explorer.items}
            labels={labels}
            regions={explorer.regions}
            sectors={explorer.sectors}
            valid={valid}
          />
        </Suspense>
      </Band>

      {data.documents ? <DocumentsSection data={data.documents} /> : null}

      {growth.chart.years.length > 0 ? (
        <Band id="years" tone="dark">
          <Head section={growth.section} />
          <div className="growth">
            <div>
              <Suspense
                fallback={
                  <GrowthChartView
                    businesses={growth.businesses}
                    chart={growth.chart}
                    selected={null}
                  />
                }
              >
                <GrowthChart businesses={growth.businesses} chart={growth.chart} valid={valid} />
              </Suspense>
              {growth.caveat ? <p className="growth__note">{growth.caveat}</p> : null}
            </div>
            {growth.regions.length > 0 ? (
              <div>
                {growth.regionsHeading ? <h3>{growth.regionsHeading}</h3> : null}
                <Suspense
                  fallback={
                    <RegionBarsView max={growth.regionMax} rows={growth.regions} selected={[]} />
                  }
                >
                  <RegionBars max={growth.regionMax} rows={growth.regions} valid={valid} />
                </Suspense>
              </div>
            ) : null}
          </div>
        </Band>
      ) : null}

      {data.recognition ? (
        <Band id="recognition-link">
          <div className="recog">
            <div>
              <b>{data.recognition.heading}</b>
              {data.recognition.text ? <p>{data.recognition.text}</p> : null}
            </div>
            {data.recognition.button ? (
              <Button href={data.recognition.button.href}>{data.recognition.button.label}</Button>
            ) : null}
          </div>
        </Band>
      ) : null}

      {data.cta.heading && data.cta.button ? (
        <CtaBand
          lead={data.cta.text}
          primary={data.cta.button}
          secondary={
            data.documents && data.documents.browseLabel
              ? { label: data.documents.browseLabel, href: '#documents' }
              : undefined
          }
          title={data.cta.heading}
        />
      ) : null}
    </>
  )
}
