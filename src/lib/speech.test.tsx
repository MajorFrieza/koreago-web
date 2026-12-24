import { act, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { LessonDialog } from '@/components/study-session'
import { lessons } from './curriculum'
import { findKoreanVoice, spokenForm } from './speech'

import { fakeVoice as voice, mockSpeech } from '@/test/speech-mock'

const greetings = lessons.find((lesson) => lesson.id === 'greetings')!
const openLesson = () => render(<LessonDialog lesson={greetings} completed={false} onClose={() => {}} onRestoreFocus={() => {}} onSave={() => {}} onPractice={() => {}} />)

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
    expect(buttons).toHaveLength(greetings.words.length)
    await userEvent.setup().click(screen.getByRole('button', { name: 'Listen to 안녕하세요' }))
    expect(spoken.at(-1)).toMatchObject({ text: '안녕하세요', lang: 'ko-KR' })
  })

  it('says single letters by their sound, not their name', () => {
    expect(spokenForm('ㅏ')).toBe('아')
    expect(spokenForm('ㅓ')).toBe('어')
    expect(spokenForm('ㅣ')).toBe('이')
    expect(spokenForm('ㄱ')).toBe('가')
    expect(spokenForm('ㄴ')).toBe('나')
    expect(spokenForm('ㅎ')).toBe('하')
    expect(spokenForm('ㄳ')).toBe('ㄳ')
    expect(spokenForm('가')).toBe('가')
    expect(spokenForm('안녕하세요')).toBe('안녕하세요')
  })

  it('plays a Hangul letter with its sound and explains why', async () => {
    const spoken = mockSpeech([voice('Google 한국의', 'ko-KR')])
    render(<LessonDialog lesson={lessons[0]} completed={false} onClose={() => {}} onRestoreFocus={() => {}} onSave={() => {}} onPractice={() => {}} />)
    expect(screen.getByText(/Single letters play with a vowel/)).toBeInTheDocument()
    await userEvent.setup().click(screen.getByRole('button', { name: 'Listen to ㄱ, said as 가' }))
    expect(spoken.at(-1)).toMatchObject({ text: '가' })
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
