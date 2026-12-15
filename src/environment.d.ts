declare global {
  namespace NodeJS {
    interface ProcessEnv {
      NEXT_PUBLIC_SERVER_URL: string
      ENABLE_HELLO_PAGE?: string
      VERCEL_ENV?: 'development' | 'preview' | 'production'
      VERCEL_URL?: string
      VERCEL_GIT_COMMIT_SHA?: string
    }
  }
}

// Server-only secrets are validated and read through src/env.ts, not process.env.
export {}
