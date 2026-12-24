/* Helpers for single Hangul letters (jamo). */

// Hangul letters in the order Unicode uses to build syllable blocks.
export const leadConsonants = 'ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ'
export const vowels = 'ㅏㅐㅑㅒㅓㅔㅕㅖㅗㅘㅙㅚㅛㅜㅝㅞㅟㅠㅡㅢㅣ'
const syllable = (consonant: number, vowel: number) => String.fromCharCode(0xac00 + (consonant * 21 + vowel) * 28)

/**
 * What to say aloud for some Korean text. Speech engines read a lone letter by its name
 * (ㄱ is "giyeok"), so a single letter is said with its sound instead: a vowel after the
 * silent ㅇ (ㅏ → 아) and a consonant before ㅏ (ㄱ → 가), as Korean classes teach them.
 */
export function spokenForm(text: string) {
  const letter = text.trim()
  if ([...letter].length !== 1) return text
  const vowel = vowels.indexOf(letter)
  if (vowel >= 0) return syllable(leadConsonants.indexOf('ㅇ'), vowel)
  const consonant = leadConsonants.indexOf(letter)
  if (consonant >= 0) return syllable(consonant, 0)
  return text
}

/** True for a single Hangul vowel letter such as ㅏ. */
export const isVowel = (letter: string) => vowels.includes(letter)

/* ---------- Building syllable blocks ---------- */

/** The 14 basic consonants, with how each is romanized at the start of a syllable (ㅇ is silent there). */
export const basicConsonants: [letter: string, reading: string][] = [
  ['ㄱ', 'g'], ['ㄴ', 'n'], ['ㄷ', 'd'], ['ㄹ', 'r'], ['ㅁ', 'm'], ['ㅂ', 'b'], ['ㅅ', 's'],
  ['ㅇ', ''], ['ㅈ', 'j'], ['ㅊ', 'ch'], ['ㅋ', 'k'], ['ㅌ', 't'], ['ㅍ', 'p'], ['ㅎ', 'h'],
]

/** The 10 basic vowels and their romanization. */
export const basicVowels: [letter: string, reading: string][] = [
  ['ㅏ', 'a'], ['ㅑ', 'ya'], ['ㅓ', 'eo'], ['ㅕ', 'yeo'], ['ㅗ', 'o'], ['ㅛ', 'yo'], ['ㅜ', 'u'], ['ㅠ', 'yu'], ['ㅡ', 'eu'], ['ㅣ', 'i'],
]

/** Tall vowels sit to the right of the consonant (가); the others are wide and sit below it (고). */
export const sitsRight = (vowel: string) => 'ㅏㅐㅑㅒㅓㅔㅕㅖㅣ'.includes(vowel)

/** Joins a consonant and a vowel into one syllable block: ㄱ + ㅏ → 가. */
export function buildSyllable(consonant: string, vowel: string) {
  const [, consonantReading = ''] = basicConsonants.find(([letter]) => letter === consonant) ?? []
  const [, vowelReading = ''] = basicVowels.find(([letter]) => letter === vowel) ?? []
  return { block: syllable(leadConsonants.indexOf(consonant), vowels.indexOf(vowel)), reading: consonantReading + vowelReading }
}
