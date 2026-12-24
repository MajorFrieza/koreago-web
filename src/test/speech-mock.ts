import { vi } from 'vitest'

export const fakeVoice = (name: string, lang: string) => ({ name, lang, localService: true, default: false, voiceURI: name }) as SpeechSynthesisVoice

/** Replaces the browser's speech engine with a fake that records what it was asked to say. */
export function mockSpeech(voices: SpeechSynthesisVoice[]) {
  const spoken: SpeechSynthesisUtterance[] = []
  vi.stubGlobal('speechSynthesis', {
    getVoices: () => voices,
    speak: vi.fn((utterance: SpeechSynthesisUtterance) => spoken.push(utterance)),
    cancel: vi.fn(),
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
  })
  vi.stubGlobal('SpeechSynthesisUtterance', class { text: string; lang = ''; voice = null; rate = 1; constructor(text: string) { this.text = text } })
  return spoken
}
