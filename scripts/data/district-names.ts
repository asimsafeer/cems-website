/**
 * Clean display names for the map's 144 districts. The ids (the map's own keys) never change;
 * only `name` does. Everything not listed keeps the name in pakistan-districts.json.
 *
 * Fixes spellings (the file has "ghanhce", "haranai", "sudhnati", "nankana-sahab") and renames the
 * six KP "Subdivision" shapes, which are the former Frontier Regions merged into KP in 2018.
 * Each entry is logged in docs/content-changes.md for CEMS to approve.
 */
export const DISTRICT_NAMES: Record<string, { name: string; why: string }> = {
  ghanhce: {
    name: 'Ghanche',
    why: 'Spelling: "Ghanhce" is a typo for Ghanche (Gilgit-Baltistan).',
  },
  haranai: { name: 'Harnai', why: 'Spelling: "Haranai" is Harnai (Balochistan).' },
  sudhnati: { name: 'Sudhnoti', why: 'Spelling: "Sudhnati" is Sudhnoti (Azad Jammu and Kashmir).' },
  'nankana-sahab': { name: 'Nankana Sahib', why: 'Spelling: Nankana Sahib.' },
  shaikhupura: { name: 'Sheikhupura', why: 'Spelling: Sheikhupura.' },
  chaghai: {
    name: 'Chagai',
    why: 'Spelling: the district is Chagai (the map text already says Chagai).',
  },
  sheerani: { name: 'Sherani', why: 'Spelling: Sherani (Balochistan).' },
  naseerabad: { name: 'Nasirabad', why: 'Spelling: Nasirabad (Balochistan).' },
  'bannu-subdivision': {
    name: 'FR Bannu',
    why: 'A former Frontier Region (merged into KP in 2018), not a subdivision.',
  },
  'd-i-khan-subdivision': {
    name: 'FR Dera Ismail Khan',
    why: 'A former Frontier Region, not a subdivision.',
  },
  'kohat-subdivision': { name: 'FR Kohat', why: 'A former Frontier Region, not a subdivision.' },
  'lakki-subdivision': {
    name: 'FR Lakki Marwat',
    why: 'A former Frontier Region, not a subdivision.',
  },
  'peshawar-subdivision': {
    name: 'FR Peshawar',
    why: 'A former Frontier Region, not a subdivision.',
  },
  'tank-subdivision': { name: 'FR Tank', why: 'A former Frontier Region, not a subdivision.' },
}
