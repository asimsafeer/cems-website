import { RichText } from '@/components/ui/RichText'
import { Breadcrumb, Button, SectionHead } from '@/components/ui/primitives'
import { submitApplication } from '@/actions/applications'
import { getEnv } from '@/env'
import { newFormToken } from '@/lib/enquiry/token'
import type { CareersData } from '@/lib/pages/careers'

import { ApplyForm } from './ApplyForm'
import { ApplyLink } from './ApplyLink'
import { CAREERS_LABELS as L } from './labels'

export function CareersPage({ data }: { data: CareersData }) {
  const { hero, jobs } = data
  const crumbs = [{ label: L.breadcrumbHome, href: '/' }, { label: hero.title || 'Careers' }]
  return (
    <>
      <header className="band band--dark careers-hero">
        <div className="wrap">
          <Breadcrumb items={crumbs} />
          <h1>
            {hero.title}
            {hero.titleAccent ? <span>{hero.titleAccent}</span> : null}
          </h1>
          {hero.lead ? <p className="lead">{hero.lead}</p> : null}
          <p className="careers-hero__actions">
            <Button href="#roles">{data.roles.heading || 'Open positions'}</Button>
            <Button href="#apply" variant="ghost">
              {L.generalLink}
            </Button>
          </p>
        </div>
      </header>

      {data.intro ? (
        <section className="band">
          <div className="wrap careers-intro">
            <RichText data={data.intro} />
          </div>
        </section>
      ) : null}

      <section aria-labelledby="roles-h" className="band band--grey" id="roles">
        <div className="wrap">
          <SectionHead
            eyebrow={data.roles.eyebrow}
            id="roles-h"
            lead={data.roles.lead}
            title={data.roles.heading || 'Open positions'}
          />
          {jobs.length > 0 ? (
            <ul className="jobs">
              {jobs.map((job) => (
                <li className="job" id={`job-${job.id}`} key={job.id}>
                  <div className="job__head">
                    <h3>{job.title}</h3>
                    <ul className="job__meta">
                      {job.business ? <li>{job.business}</li> : null}
                      <li>{job.location}</li>
                      <li>{job.type}</li>
                      {job.closes ? (
                        <li>
                          {L.closes} <time dateTime={job.closes.iso}>{job.closes.label}</time>
                        </li>
                      ) : null}
                    </ul>
                  </div>
                  {job.description ? (
                    <details className="job__details">
                      <summary>
                        {L.details}
                        <span className="sr-only">: {job.title}</span>
                      </summary>
                      <RichText data={job.description} />
                    </details>
                  ) : null}
                  <ApplyLink jobId={job.id}>
                    {L.apply}
                    <span className="sr-only">: {job.title}</span>
                  </ApplyLink>
                </li>
              ))}
            </ul>
          ) : (
            <p className="careers-none">{data.noRolesText || L.noRolesFallback}</p>
          )}
        </div>
      </section>

      <section aria-labelledby="apply-h" className="band" id="apply">
        <div className="wrap careers-apply">
          <SectionHead
            eyebrow={data.apply.eyebrow}
            id="apply-h"
            lead={data.apply.lead}
            title={data.apply.heading || 'How to apply'}
          />
          <ApplyForm
            action={submitApplication}
            errorMessage={data.errorMessage}
            formToken={newFormToken('careers')}
            jobs={jobs.map((job) => ({ id: job.id, title: job.title }))}
            successMessage={data.successMessage}
            turnstileSiteKey={getEnv().TURNSTILE_SITE_KEY}
          />
        </div>
      </section>

      {data.cta.heading && data.cta.button ? (
        <section className="band band--orange">
          <div className="wrap cta-band">
            <div>
              <h2>{data.cta.heading}</h2>
              {data.cta.text ? <p className="lead">{data.cta.text}</p> : null}
            </div>
            <div className="cta-band__actions">
              <Button href={data.cta.button.href} variant="dark">
                {data.cta.button.label}
              </Button>
            </div>
          </div>
        </section>
      ) : null}
    </>
  )
}
