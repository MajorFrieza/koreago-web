import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { RouterProvider } from '@tanstack/react-router'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { getRouter } from '@/router'
import { sentences } from '@/lib/curriculum'
import { readProgress, saveLesson, storageKey } from '@/lib/progress'
import { playSound, soundsKey } from '@/lib/sounds'
import { PracticeLibrary } from './classroom'
import { HeaderActions } from './header-actions'
import { Quiz } from './study-session'

beforeEach(() => localStorage.clear())
afterEach(() => {
  vi.unstubAllGlobals()
  vi.useRealTimers()
})

/** A stand-in AudioContext that counts the notes played. */
function mockAudio() {
  const notes: number[] = []
  const param = { value: 0, setValueAtTime: () => {}, exponentialRampToValueAtTime: () => {} }
  class FakeContext {
    state = 'running'
    currentTime = 0
    destination = {}
    createGain() { return { gain: param, connect: (next: unknown) => next } }
    createOscillator() {
      const tone = { type: '', frequency: { value: 0 }, connect: (next: unknown) => next, start: () => notes.push(tone.frequency.value), stop: () => {} }
      return tone
    }
  }
  vi.stubGlobal('AudioContext', FakeContext)
  return notes
}

describe('sentence building', () => {
  it('builds the sentence from the tiles, checks it and explains it', async () => {
    const user = userEvent.setup()
    render(<Quiz id="sentences" attemptId="a" onExit={() => {}} onSave={() => {}} />)
    const heading = screen.getByRole('heading', { name: /^Build the sentence/ })
    expect(heading).toBeInTheDocument()
    const bank = within(screen.getByRole('group', { name: 'Words to use' }))
    const check = screen.getByRole('button', { name: /Check answer/ })

    // Take a word back, then build the sentence in the right order.
    expect(bank.getAllByRole('button').length).toBeGreaterThanOrEqual(3)
    await user.click(bank.getAllByRole('button')[0])
    await user.click(screen.getByRole('button', { name: /word 1\. Take it back/ }))
    expect(bank.getAllByRole('button')[0]).toBeEnabled()
    expect(check).toBeDisabled()

    const answer = readCorrect()
    for (const word of answer.split(' ')) {
      const tile = bank.getAllByRole('button').find((button) => button.textContent === word && !(button as HTMLButtonElement).disabled)!
      await user.click(tile)
    }
    expect(within(screen.getByRole('group', { name: 'Your sentence' })).getAllByRole('button').map((button) => button.textContent).join(' ')).toBe(answer)
    await user.click(check)
    expect(screen.getByText('That’s right!')).toBeInTheDocument()
  })
})

/** The right answer to the sentence on screen, found from the sentence list by its English prompt. */
function readCorrect() {
  const english = screen.getByRole('heading', { name: /^Build the sentence/ }).textContent!.match(/“(.+)”/)![1]
  return sentences.find((entry) => entry.english === english)!.korean
}

describe('spaced review', () => {
  it('waits until a lesson is finished, then shows when words are due', async () => {
    const onStart = vi.fn()
    const { rerender } = render(<PracticeLibrary onStart={onStart} onFlashcards={() => {}} progress={readProgress()} />)
    expect(screen.getByText(/Finish a lesson and its words come back here the next day/)).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /Review due words/ })).toBeDisabled()

    saveLesson('colors')
    rerender(<PracticeLibrary onStart={onStart} onFlashcards={() => {}} progress={readProgress()} />)
    expect(screen.getByText(/All caught up. Your next words come back tomorrow/)).toBeInTheDocument()

    const tomorrow = new Date(Date.now() + 86_400_000)
    rerender(<PracticeLibrary onStart={onStart} onFlashcards={() => {}} progress={readProgress(tomorrow)} />)
    expect(screen.getByText(/10 words are due today/)).toBeInTheDocument()
    await userEvent.setup().click(screen.getByRole('button', { name: /Review due words/ }))
    expect(onStart).toHaveBeenCalledWith('spaced')
  })

  it('shows each due word and asks what it means', async () => {
    const user = userEvent.setup()
    saveLesson('colors')
    vi.useFakeTimers({ toFake: ['Date'] })
    vi.setSystemTime(new Date(Date.now() + 86_400_000))
    render(<Quiz id="spaced" attemptId="a" onExit={() => {}} onSave={() => {}} />)
    expect(screen.getByRole('heading', { name: 'What does this word mean?' })).toBeInTheDocument()
    expect(document.querySelector('.reading-block')?.textContent).toMatch(/색$/)
    for (let step = 0; step < 10; step++) {
      await user.click(screen.getAllByRole('radio')[0])
      await user.click(screen.getByRole('button', { name: /Check answer/ }))
      await user.click(screen.getByRole('button', { name: /Next question|Save results/ }))
    }
    expect(screen.getByRole('heading', { name: /of 10 correct/ })).toBeInTheDocument()
    expect(readProgress().dueWords).toBe(0)
  })
})

describe('sound effects', () => {
  it('play a tune unless they’re turned off from the header', async () => {
    const notes = mockAudio()
    playSound('right')
    expect(notes).toHaveLength(2)

    const user = userEvent.setup()
    render(<HeaderActions />)
    const toggle = screen.getByRole('button', { name: 'Sound effects' })
    expect(toggle).toHaveAttribute('aria-pressed', 'true')
    await user.click(toggle)
    expect(toggle).toHaveAttribute('aria-pressed', 'false')
    expect(localStorage.getItem(soundsKey)).toBe('off')
    playSound('goal')
    expect(notes).toHaveLength(2)
    await user.click(toggle)
    playSound('goal')
    expect(notes).toHaveLength(6)
  })

  it('play right and wrong answers in a quiz', async () => {
    const notes = mockAudio()
    const user = userEvent.setup()
    render(<Quiz id="hangul" attemptId="a" onExit={() => {}} onSave={() => {}} />)
    await user.click(screen.getByRole('radio', { name: /Hangul$/ }))
    await user.click(screen.getByRole('button', { name: /Check answer/ }))
    expect(notes).toEqual([659, 988])
  })
})

describe('daily goal celebration', () => {
  it('celebrates the moment today’s XP reaches the goal', async () => {
    const notes = mockAudio()
    const user = userEvent.setup()
    localStorage.setItem(storageKey, JSON.stringify({ version: 1, lessons: [{ lessonId: 'hangul', at: new Date().toISOString() }], quizzes: [] }))
    const router = getRouter()
    await router.load()
    render(<RouterProvider router={router} />)

    await user.click(await screen.findByRole('button', { name: /More Hangul/ }))
    await user.click(screen.getByRole('button', { name: /Mark complete/ }))
    expect(screen.getByText('Daily goal reached!')).toBeInTheDocument()
    expect(screen.getByText(/20 XP today/)).toBeInTheDocument()
    expect(notes).toHaveLength(4)
    expect(screen.getAllByRole('status').some((status) => status.textContent?.includes('Daily goal reached!'))).toBe(true)
    await user.keyboard('{Escape}') // close the lesson
    await user.click(screen.getByRole('button', { name: 'Close' }))
    expect(screen.queryByText('Daily goal reached!')).not.toBeInTheDocument()

    // Already past the goal: another lesson doesn't celebrate again.
    await user.click(screen.getByRole('button', { name: /Final sounds/ }))
    await user.click(screen.getByRole('button', { name: /Mark complete/ }))
    expect(screen.queryByText('Daily goal reached!')).not.toBeInTheDocument()
  })
})
