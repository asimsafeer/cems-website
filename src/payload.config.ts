import { postgresAdapter } from '@payloadcms/db-postgres'
import { resendAdapter } from '@payloadcms/email-resend'
import { s3Storage } from '@payloadcms/storage-s3'
import sharp from 'sharp'
import path from 'path'
import { buildConfig, type PayloadRequest } from 'payload'
import { fileURLToPath } from 'url'

import { isAdmin } from './access/roles'
import { withCollectionHooks, withGlobalHooks } from './hooks/withCommonHooks'
import { Applications } from './collections/Applications'
import { Businesses } from './collections/businesses'
import { Categories } from './collections/Categories'
import { CaseStudies } from './collections/CaseStudies'
import { Clients } from './collections/Clients'
import { Districts } from './collections/Districts'
import { Documents } from './collections/Documents'
import { Enquiries } from './collections/Enquiries'
import { Faqs } from './collections/Faqs'
import { Differentiators } from './collections/hotel/Differentiators'
import { Experiences } from './collections/hotel/Experiences'
import { Facilities } from './collections/hotel/Facilities'
import { KalamDistances } from './collections/hotel/KalamDistances'
import { KalamPlaces } from './collections/hotel/KalamPlaces'
import { Packages } from './collections/hotel/Packages'
import { Reviews } from './collections/hotel/Reviews'
import { Rooms } from './collections/hotel/Rooms'
import { Issuers } from './collections/Issuers'
import { Jobs } from './collections/Jobs'
import { Locations } from './collections/Locations'
import { Media } from './collections/Media'
import { Milestones } from './collections/Milestones'
import { Pages } from './collections/Pages'
import { People } from './collections/People'
import { BiosecurityZones } from './collections/poultry/BiosecurityZones'
import { CycleSteps } from './collections/poultry/CycleSteps'
import { EnvironmentItems } from './collections/poultry/EnvironmentItems'
import { Farms } from './collections/poultry/Farms'
import { Posts } from './collections/Posts'
import { Projects } from './collections/Projects'
import { RateLimits } from './collections/RateLimits'
import { Recognitions } from './collections/Recognitions'
import { Sdgs } from './collections/Sdgs'
import { Units } from './collections/Units'
import { Users } from './collections/Users'
import { Footer } from './Footer/config'
import { Header } from './Header/config'
import { Navigation } from './globals/Navigation'
import {
  About,
  CareersPage,
  ContactPage,
  Home,
  PrivacyPage,
  ProjectsPage,
  TeamPage,
} from './globals/pages'
import { SiteSettings } from './globals/SiteSettings'
import { SolarEstimator } from './globals/SolarEstimator'
import { Stats } from './globals/Stats'
import { plugins } from './plugins'
import { defaultLexical } from '@/fields/defaultLexical'
import { getServerSideURL } from './utilities/getURL'
import { getEnv } from './env'
import { purgeOldSubmissions, sendSubmissionEmails } from './jobs/tasks'

const filename = fileURLToPath(import.meta.url)
const dirname = path.dirname(filename)

const env = getEnv()

const isMigrationCommand = process.argv.slice(2).some((arg) => /^migrate(:|$)/.test(arg))

const isLocalDev = process.env.NODE_ENV === 'development' && !process.env.VERCEL

export default buildConfig({
  admin: {
    // Payload's default loads each user's Gravatar, which sends a hash of their email address to a third
    // party on every admin page. The built-in avatar needs no request.
    avatar: 'default',
    components: {
      // The `BeforeLogin` component renders a message that you see while logging into your admin panel.
      // Feel free to delete this at any time. Simply remove the line below.
      beforeLogin: ['@/components/BeforeLogin'],
    },
    dashboard: {
      widgets: [
        {
          slug: 'needs-attention',
          label: 'Needs attention',
          Component: '@/components/dashboard/NeedsAttention#NeedsAttention',
          minWidth: 'full',
        },
      ],
      defaultLayout: [
        { widgetSlug: 'needs-attention', width: 'full' },
        { widgetSlug: 'collections', width: 'full' },
      ],
    },
    importMap: {
      baseDir: path.resolve(dirname),
    },
    user: Users.slug,
    livePreview: {
      breakpoints: [
        {
          label: 'Mobile',
          name: 'mobile',
          width: 375,
          height: 667,
        },
        {
          label: 'Tablet',
          name: 'tablet',
          width: 768,
          height: 1024,
        },
        {
          label: 'Desktop',
          name: 'desktop',
          width: 1440,
          height: 900,
        },
      ],
    },
  },
  // This config helps us configure global or default features that the other editors can inherit
  editor: defaultLexical,
  db: postgresAdapter({
    // Runtime traffic goes through the Neon pooler; `payload migrate*` uses the direct connection.
    pool: { connectionString: isMigrationCommand ? env.DATABASE_URI_UNPOOLED : env.DATABASE_URI },
    // Migrations live at the repo root and run over the direct (unpooled) connection.
    migrationDir: path.resolve(dirname, '../migrations'),
    // Schema push is for a throwaway local database only. Everything else uses migrations.
    push: isLocalDev && env.DATABASE_PUSH === 'true',
  }),
  email: resendAdapter({
    apiKey: env.RESEND_API_KEY,
    defaultFromAddress: env.EMAIL_FROM,
    defaultFromName: env.EMAIL_FROM_NAME ?? 'CEMS',
  }),
  collections: [
    ...[
      // Content
      Businesses,
      Projects,
      CaseStudies,
      Documents,
      Clients,
      People,
      Units,
      Milestones,
      Recognitions,
      Issuers,
      Districts,
      Locations,
      Sdgs,
      Faqs,
      Jobs,
      // Hotel
      Rooms,
      Facilities,
      Differentiators,
      Experiences,
      Packages,
      Reviews,
      KalamPlaces,
      KalamDistances,
      // Poultry
      Farms,
      BiosecurityZones,
      EnvironmentItems,
      CycleSteps,
      // Enquiries and settings
      Enquiries,
      Applications,
      RateLimits,
      Media,
      Users,
    ].map((collection) => withCollectionHooks(collection)),
    // Payload website template, kept for now (grouped "Template (unused)"); has its own hooks
    Pages,
    Posts,
    Categories,
  ],
  // Browsers may send authenticated requests to the API only from this site's own address.
  cors: [getServerSideURL()].filter(Boolean),
  csrf: [getServerSideURL()].filter(Boolean),
  graphQL: {
    // The public site reads through the Local API, not GraphQL. These stay switched off in production.
    disableIntrospectionInProduction: true,
    disablePlaygroundInProduction: true,
    maxComplexity: 400,
  },
  plugins: [
    ...plugins,
    s3Storage({
      collections: {
        media: {
          // Files are served straight from the public R2 domain, not through Payload.
          disablePayloadAccessControl: true,
          prefix: env.R2_PREFIX || undefined,
          generateFileURL: ({ filename, prefix }) =>
            `${env.R2_PUBLIC_URL}/${[prefix, filename].filter(Boolean).join('/')}`,
        },
        documents: {
          // Redacted PDFs only. Same public domain; the redaction gate decides what may be uploaded.
          disablePayloadAccessControl: true,
          prefix: [env.R2_PREFIX, 'documents'].filter(Boolean).join('/'),
          generateFileURL: ({ filename, prefix }) =>
            `${env.R2_PUBLIC_URL}/${[prefix, filename].filter(Boolean).join('/')}`,
        },
      },
      bucket: env.R2_BUCKET,
      // Browsers upload straight to R2 (bypasses Vercel's 4.5 MB request limit).
      clientUploads: true,
      config: {
        credentials: {
          accessKeyId: env.R2_ACCESS_KEY_ID,
          secretAccessKey: env.R2_SECRET_ACCESS_KEY,
        },
        endpoint: env.R2_ENDPOINT,
        forcePathStyle: true,
        region: 'auto',
      },
    }),
  ],
  globals: [
    ...[
      SiteSettings,
      Navigation,
      Stats,
      SolarEstimator,
      Home,
      About,
      TeamPage,
      ContactPage,
      ProjectsPage,
      CareersPage,
      PrivacyPage,
    ].map((global) => withGlobalHooks(global)),
    // Payload website template; has its own hooks
    Header,
    Footer,
  ],
  secret: env.PAYLOAD_SECRET,
  sharp,
  typescript: {
    outputFile: path.resolve(dirname, 'payload-types.ts'),
  },
  jobs: {
    // Show the queue to admins so a scheduled publish that did not run can be seen (docs/scheduling.md).
    jobsCollectionOverrides: ({ defaultJobsCollection }) => ({
      ...defaultJobsCollection,
      admin: { ...defaultJobsCollection.admin, hidden: false, group: 'Settings' },
      access: { ...defaultJobsCollection.access, read: isAdmin },
    }),
    access: {
      run: ({ req }: { req: PayloadRequest }): boolean => {
        // Allow logged in users to execute this endpoint (default)
        if (req.user) return true

        const secret = env.CRON_SECRET

        // If there is no logged in user, then check
        // for the Vercel Cron secret to be present as an
        // Authorization header:
        const authHeader = req.headers.get('authorization')
        return authHeader === `Bearer ${secret}`
      },
    },
    tasks: [sendSubmissionEmails, purgeOldSubmissions],
  },
})
