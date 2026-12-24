import { useEffect, useState } from 'react'

/* Korean pronunciation with the browser's built-in text-to-speech (Web Speech API). */

function getSynth() {
  return typeof window !== 'undefined' && 'speechSynthesis' in window ? window.speechSynthesis : undefined
}

/** Picks the best Korean voice: online/natural voices sound better than basic offline ones. */
export function findKoreanVoice(voices: SpeechSynthesisVoice[]) {
  const korean = voices.filter((voice) => voice.lang.toLowerCase().replace('_', '-').startsWith('ko'))
  return korean.find((voice) => /natural|online|google/i.test(voice.name)) ?? korean[0] ?? null
}

// Hangul letters in the order Unicode uses to build syllable blocks.
const leadConsonants = 'ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ'
const vowels = 'ㅏㅐㅑㅒㅓㅔㅕㅖㅗㅘㅙㅚㅛㅜㅝㅞㅟㅠㅡㅢㅣ'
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

export function speakKorean(text: string, voice: SpeechSynthesisVoice, onEnd?: () => void) {
  const synth = getSynth()
  if (!synth) return
  // Speech is a nice extra: if the browser's speech engine fails, carry on silently.
  try {
    synth.cancel()
    const utterance = new SpeechSynthesisUtterance(spokenForm(text))
    utterance.lang = 'ko-KR'
    utterance.voice = voice
    utterance.rate = 0.85
    utterance.onend = () => onEnd?.()
    utterance.onerror = () => onEnd?.()
    synth.speak(utterance)
  } catch {
    onEnd?.()
  }
}

export function stopSpeaking() {
  getSynth()?.cancel()
}

export type VoiceStatus = 'loading' | 'ready' | 'unavailable'

/** The device's Korean voice, if it has one. Browsers load voices in the background, so this waits briefly. */
export function useKoreanVoice(): { voice: SpeechSynthesisVoice | null; status: VoiceStatus } {
  const [voice, setVoice] = useState(() => findKoreanVoice(getSynth()?.getVoices() ?? []))
  const [gaveUp, setGaveUp] = useState(() => !getSynth())

  useEffect(() => {
    const synth = getSynth()
    if (!synth) return
    const update = () => {
      const found = findKoreanVoice(synth.getVoices())
      if (found) setVoice(found)
      else if (synth.getVoices().length) setGaveUp(true)
    }
    synth.addEventListener('voiceschanged', update)
    const timer = setTimeout(() => { update(); setGaveUp(true) }, 2000)
    return () => {
      synth.removeEventListener('voiceschanged', update)
      clearTimeout(timer)
    }
  }, [])

  return { voice, status: voice ? 'ready' : gaveUp ? 'unavailable' : 'loading' }
}
