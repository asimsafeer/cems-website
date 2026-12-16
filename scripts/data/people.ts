/**
 * Decisions about people that the prototype data cannot make by itself.
 *
 * - `PERSON_ALIASES`: one person who is written two ways. The left name is replaced by the right
 *   one; the merge is flagged for CEMS to confirm (it is a guess from the role, not a fact).
 * - `NEEDS_CONFIRMATION`: single names and uncertain spellings (plan README section 5, item 8).
 */
export const PERSON_ALIASES: Record<string, { name: string; note: string }> = {
  Sohail: {
    name: 'Engr M Sohail',
    note: 'The Team page names the head of CEMS MEP as "Sohail" and the MEP page as "Engr M Sohail". Treated as one person; CEMS to confirm and give the full name.',
  },
}

export const NEEDS_CONFIRMATION: Record<string, string> = {
  Abid: 'Single name on the Team and Energy pages. CEMS to give the full name.',
  'Engr M Sohail':
    'Listed as "Sohail" on the Team page and "Engr M Sohail" on the MEP page; confirm the full name.',
  Obaid: 'Single name on the Team page (Finance and Accounts). CEMS to give the full name.',
  'Dr Inam': 'Single name on the Team and Poultry pages. CEMS to give the full name.',
  'Engr Saad Ashad': 'Spelling to be checked with CEMS ("Saad Ashad").',
}
