import Link from 'next/link'

import { Band } from '@/components/ui/primitives'
import type { DocumentView, ProjectsPageData } from '@/lib/pages/projects'

import { PROJECT_LABELS } from './labels'
import { Head } from '@/components/home/Head'

function DocumentRow({ doc }: { doc: DocumentView }) {
  const facts = [doc.issuer, doc.month].filter(Boolean).join(' · ')
  const file = ['PDF', doc.size, doc.pages].filter(Boolean).join(', ')
  return (
    <li className="doc">
      <span className="doc__type">{doc.typeLabel || PROJECT_LABELS.documentTypes}</span>
      <div className="doc__body">
        <b className="doc__title">{doc.title}</b>
        {facts ? <p className="doc__facts">{facts}</p> : null}
        {doc.projectSlug ? (
          <Link className="doc__project" href={`/projects/${doc.projectSlug}`}>
            {doc.projectTitle}
          </Link>
        ) : null}
      </div>
      <a
        aria-label={`${PROJECT_LABELS.download} ${doc.title} (${file})`}
        className="btn btn--ghost doc__get"
        download
        href={doc.href}
      >
        {PROJECT_LABELS.download} <small>{[doc.size, doc.pages].filter(Boolean).join(' · ')}</small>
      </a>
    </li>
  )
}

/** Published, redaction-checked documents. With none, the whole section (and its link) is left out. */
export function DocumentsSection({ data }: { data: NonNullable<ProjectsPageData['documents']> }) {
  return (
    <Band id="documents" tone="grey">
      <Head section={data.section} />
      <ul className="docs">
        {data.items.map((doc) => (
          <DocumentRow key={doc.id} doc={doc} />
        ))}
      </ul>
    </Band>
  )
}

/** The documents of one project, on its page. Nothing at all when it has none. */
export function ProjectDocuments({ docs }: { docs: DocumentView[] }) {
  if (docs.length === 0) return null
  return (
    <section aria-labelledby="pd-docs" className="pd__block">
      <h2 id="pd-docs">{PROJECT_LABELS.documentsHeading}</h2>
      <ul className="docs">
        {docs.map((doc) => (
          <DocumentRow key={doc.id} doc={doc} />
        ))}
      </ul>
    </section>
  )
}
