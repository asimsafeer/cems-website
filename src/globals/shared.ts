export { PROVINCES } from '@/collections/shared'

/** Drafts with autosave and scheduled publish, 25 versions kept, for the page globals. */
export const draftVersionsForGlobal = () => ({
  drafts: { autosave: { interval: 2000 }, schedulePublish: true },
  max: 25,
})
