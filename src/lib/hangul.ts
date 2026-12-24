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
