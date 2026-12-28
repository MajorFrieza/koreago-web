import { act, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { buildSpeakingRound } from '@/lib/curriculum'
import { readProgress } from '@/lib/progress'
import { saidRight } from '@/lib/recognition'
import { mockSpeech } from '@/test/speech-mock'
import { SpeakingPractice } from './speaking'

/** A stand-in recognizer: each start() "hears" the next scripted reply, or fails with an error code. */
function mockRecognition(replies: (string[] | { error: string })[]) {
  const queue = [...replies]
  class FakeRecognition {
    lang = ''
    onresult: ((event: unknown) => void) | null = null
    onerror: ((event: { error: string }) => void) | null = null
    onend: (() => void) | null = null
    start() {
      const reply = queue.shift() ?? []
      setTimeout(() => {
        if ('error' in reply) this.onerror?.({ error: reply.error })
        else this.onresult?.({ results: [reply.map((transcript) => ({ transcript }))] })
        this.onend?.()
      }, 0)
    }
    abort() {}
  }
  vi.stubGlobal('webkitSpeechRecognition', FakeRecognition)
}

beforeEach(() => { localStorage.clear(); mockSpeech([]) })
afterEach(() => vi.unstubAllGlobals())

describe('matching speech', () => {
  it('ignores spaces and punctuation, and accepts the word inside a longer guess', () => {
    expect(saidRight('안녕하세요', ['안녕 하세요.'])).toBe(true)
    expect(saidRight('밥', ['밖', '밥이요'])).toBe(true)
    expect(saidRight('감사합니다', ['고맙습니다'])).toBe(false)
  })

  it('picks words, not letters or numbers', () => {
    const round = buildSpeakingRound(200)
    expect(round.length).toBeGreaterThan(50)
    round.forEach(([korean]) => expect(korean).not.toMatch(/^[ㄱ-ㅣ]$/))
    expect(round.map(([korean]) => korean)).not.toContain('다섯')
  })
})

describe('speaking practice', () => {
  const run = async (user: ReturnType<typeof userEvent.setup>) => {
    await user.click(screen.getByRole('button', { name: /Say it|Try again/ }))
    await act(() => new Promise((resolve) => setTimeout(resolve, 5)))
  }

  it('checks each word and saves the score', async () => {
    vi.spyOn(Math, 'random').mockReturnValue(0) // the same five words every time
    const words = buildSpeakingRound().map(([korean]) => korean)
    mockRecognition([...words.slice(0, 4).map((word) => [word]), ['아니요'], ['아니요'], ['아니요']])
    const user = userEvent.setup()
    render(<SpeakingPractice onExit={() => {}} onSave={() => {}} />)
    for (let index = 0; index < 4; index++) {
      expect(screen.getByText(words[index], { selector: '.reading-block' })).toBeInTheDocument()
      await run(user)
      expect(screen.getByText('That’s right!')).toBeInTheDocument()
      await user.click(screen.getByRole('button', { name: /Next word/ }))
    }
    for (let attempt = 1; attempt <= 3; attempt++) {
      await run(user)
      expect(screen.getByText(attempt < 3 ? 'Not quite. Try again.' : 'Not quite. Let’s move on.')).toBeInTheDocument()
    }
    expect(screen.queryByRole('button', { name: /Try again/ })).not.toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: /Save results/ }))
    expect(screen.getByRole('heading', { name: '4 of 5 said right' })).toBeInTheDocument()
    expect(readProgress()).toMatchObject({ mistakes: 0, todayXp: 20, best: { speaking: 80 } })
  })

  it('explains a blocked microphone', async () => {
    mockRecognition([{ error: 'not-allowed' }])
    const user = userEvent.setup()
    render(<SpeakingPractice onExit={() => {}} onSave={() => {}} />)
    await run(user)
    expect(screen.getByRole('alert')).toHaveTextContent('Allow microphone access')
    expect(screen.getByRole('button', { name: /Skip this word/ })).toBeInTheDocument()
  })
})
