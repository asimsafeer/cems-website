const WORDS = [
  'zero',
  'one',
  'two',
  'three',
  'four',
  'five',
  'six',
  'seven',
  'eight',
  'nine',
  'ten',
  'eleven',
  'twelve',
  'thirteen',
  'fourteen',
  'fifteen',
  'sixteen',
  'seventeen',
  'eighteen',
  'nineteen',
  'twenty',
]

/** 0 to 20 in words ("ten"); anything else as digits. Never NaN. */
export function numberWord(n: number): string {
  return Number.isInteger(n) && n >= 0 && n < WORDS.length ? (WORDS[n] as string) : String(n)
}

/** "Ten": the same, with a capital first letter, for the start of a heading. */
export const capitalWord = (n: number): string => {
  const word = numberWord(n)
  return word.charAt(0).toUpperCase() + word.slice(1)
}
