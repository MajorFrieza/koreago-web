import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { buildLetterQuiz, buildListeningQuiz, hangulLetters, lessons } from '@/lib/curriculum'
import { isVowel } from '@/lib/hangul'
import { readProgress } from '@/lib/progress'
import { fakeVoice, mockSpeech } from '@/test/speech-mock'
import { Flashcards } from './flashcards'
import { Quiz } from './study-session'

beforeEach(() => localStorage.clear())
afterEach(() => vi.unstubAllGlobals())

describe('listening practice', () => {
  it('builds ten questions whose answer is one of three different choices', () => {
    const quiz = buildListeningQuiz()
    expect(quiz).toHaveLength(10)
    for (const question of quiz) {
      if (!('choices' in question)) throw new Error('expected a choice question')
      expect(question.audio).toBeTruthy()
      expect(question.choices).toHaveLength(3)
      expect(new Set(question.choices).size).toBe(3)
      expect(question.choices).toContain(question.correct)
    }
  })

  it('never uses the single Hangul letters', () => {
    const letters = new Set(lessons[0].words.map(([korean]) => korean))
    const heard = buildListeningQuiz(200).map((question) => ('audio' in question ? question.audio : ''))
    expect(heard.some((korean) => letters.has(korean ?? ''))).toBe(false)
  })

  it('plays each word, then saves the score', async () => {
    const spoken = mockSpeech([fakeVoice('Google 한국의', 'ko-KR')])
    const user = userEvent.setup()
    render(<Quiz id="listening" attemptId="a" onExit={() => {}} onSave={() => {}} />)
    expect(screen.getByRole('heading', { name: 'Listen, then choose what it means.' })).toBeInTheDocument()
    expect(spoken).toHaveLength(1)
    for (let step = 0; step < 10; step++) {
      await user.click(screen.getAllByRole('radio')[0])
      await user.click(screen.getByRole('button', { name: /Check answer/ }))
      await user.click(screen.getByRole('button', { name: /Next question|Save results/ }))
    }
    expect(spoken.length).toBeGreaterThanOrEqual(10)
    expect(screen.getByRole('heading', { name: /of 10 correct/ })).toBeInTheDocument()
    expect(readProgress().attempts[0]).toMatchObject({ quizId: 'listening', total: 10 })
  })

  it('shows the word instead when there is no Korean voice', () => {
    mockSpeech([])
    vi.stubGlobal('speechSynthesis', undefined)
    render(<Quiz id="listening" attemptId="a" onExit={() => {}} onSave={() => {}} />)
    expect(screen.getByText(/here’s the word to read instead/)).toBeInTheDocument()
  })
})

describe('Hangul sounds', () => {
  it('asks about every letter once, against letters of the same kind', () => {
    const letters = hangulLetters().map(([letter]) => letter)
    const quiz = buildLetterQuiz()
    expect(quiz.map((question) => question.correct).sort()).toEqual([...letters].sort())
    for (const question of quiz) {
      if (!('choices' in question)) throw new Error('expected a choice question')
      expect(question.prompt).toBe('Which letter did you hear?')
      expect(question.audio).toBe(question.correct)
      expect(new Set(question.choices).size).toBe(3)
      expect(question.choices.every((choice) => isVowel(choice) === isVowel(question.correct))).toBe(true)
    }
  })

  it('plays the letter’s sound and explains what was heard', async () => {
    const spoken = mockSpeech([fakeVoice('Google 한국의', 'ko-KR')])
    const user = userEvent.setup()
    render(<Quiz id="letters" attemptId="a" onExit={() => {}} onSave={() => {}} />)
    expect(screen.getByRole('heading', { name: 'Which letter did you hear?' })).toBeInTheDocument()
    const heard = spoken[0].text
    expect(['가', '나', '다', '마', '바', '아', '어', '오', '우', '이']).toContain(heard)
    await user.click(screen.getAllByRole('radio')[0])
    await user.click(screen.getByRole('button', { name: /Check answer/ }))
    expect(screen.getByText(new RegExp(`You heard ${heard}`))).toBeInTheDocument()
  })

  it('never gives the answer away without a voice', () => {
    vi.stubGlobal('speechSynthesis', undefined)
    render(<Quiz id="letters" attemptId="a" onExit={() => {}} onSave={() => {}} />)
    expect(screen.getByText(/needs a Korean voice/)).toBeInTheDocument()
    expect(screen.queryByText(/here’s the word to read instead/)).not.toBeInTheDocument()
  })
})

describe('flashcards', () => {
  const lesson = lessons[1]

  it('flips a card, moves through the deck and finishes', async () => {
    const user = userEvent.setup()
    const practice = vi.fn()
    render(<Flashcards lesson={lesson} onExit={() => {}} onPractice={practice} />)
    const [korean, reading, meaning] = lesson.words[0]
    const card = screen.getByRole('button', { name: `${korean}. Select to show the meaning.` })
    await user.click(card)
    expect(screen.getByRole('button', { name: new RegExp(`${reading}, ${meaning.replace(/[()]/g, '.')}`) })).toBeInTheDocument()

    await user.keyboard('{ArrowRight}')
    expect(screen.getByText(`CARD 2 OF ${lesson.words.length}`)).toBeInTheDocument()
    for (let i = 1; i < lesson.words.length; i++) await user.click(screen.getByRole('button', { name: /^(Next|Finish)$/ }))

    const done = screen.getByRole('heading', { name: `You went through all ${lesson.words.length} cards.` })
    expect(done).toHaveFocus()
    await user.click(within(done.closest('section')!).getByRole('button', { name: /quiz/ }))
    expect(practice).toHaveBeenCalled()
  })

  it('reads the card aloud', async () => {
    const spoken = mockSpeech([fakeVoice('Google 한국의', 'ko-KR')])
    render(<Flashcards lesson={lesson} onExit={() => {}} onPractice={() => {}} />)
    await userEvent.setup().click(screen.getByRole('button', { name: `Listen to ${lesson.words[0][0]}` }))
    expect(spoken.at(-1)).toMatchObject({ text: lesson.words[0][0], lang: 'ko-KR' })
  })
})
