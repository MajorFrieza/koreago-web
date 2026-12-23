import { act, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { LessonDialog } from '@/components/study-session'
import { lessons } from './curriculum'
import { findKoreanVoice } from './speech'

const voice = (name: string, lang: string) => ({ name, lang, localService: true, default: false, voiceURI: name }) as SpeechSynthesisVoice

function mockSpeech(voices: SpeechSynthesisVoice[]) {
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

const openLesson = () => render(<LessonDialog lesson={lessons[1]} completed={false} onClose={() => {}} onRestoreFocus={() => {}} onSave={() => {}} onPractice={() => {}} />)

afterEach(() => vi.unstubAllGlobals())

describe('Korean pronunciation', () => {
  it('prefers a natural Korean voice and ignores other languages', () => {
    const voices = [voice('English', 'en-US'), voice('Microsoft Heami', 'ko-KR'), voice('Microsoft SunHi Online (Natural)', 'ko-KR')]
    expect(findKoreanVoice(voices)?.name).toBe('Microsoft SunHi Online (Natural)')
    expect(findKoreanVoice([voice('Basic', 'ko_KR')])?.name).toBe('Basic')
    expect(findKoreanVoice([voice('English', 'en-US')])).toBeNull()
  })

  it('reads a word aloud in Korean when its button is selected', async () => {
    const spoken = mockSpeech([voice('Google 한국의', 'ko-KR')])
    openLesson()
    const buttons = screen.getAllByRole('button', { name: /^Listen to / })
    expect(buttons).toHaveLength(lessons[1].words.length)
    await userEvent.setup().click(screen.getByRole('button', { name: 'Listen to 안녕하세요' }))
    expect(spoken.at(-1)).toMatchObject({ text: '안녕하세요', lang: 'ko-KR' })
  })

  it('explains when the device has no Korean voice', () => {
    mockSpeech([voice('English', 'en-US')])
    vi.useFakeTimers()
    openLesson()
    act(() => { vi.advanceTimersByTime(2000) })
    expect(screen.getByText(/Audio needs a Korean voice/)).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: /^Listen to / })).not.toBeInTheDocument()
    vi.useRealTimers()
  })
})
