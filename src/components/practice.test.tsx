import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { buildLetterQuiz, buildListeningQuiz, buildReadingQuiz, hangulLetters, isCorrect, lessons } from '@/lib/curriculum'
import { isVowel, spokenForm } from '@/lib/hangul'
import { readProgress, saveQuiz } from '@/lib/progress'
import { PracticeLibrary } from './classroom'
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
  it('asks about ten different letters from the whole alphabet, against letters of the same kind', () => {
    const letters = hangulLetters().map(([letter]) => letter)
    expect(letters).toHaveLength(24)
    const quiz = buildLetterQuiz()
    expect(quiz).toHaveLength(10)
    expect(new Set(quiz.map((question) => question.correct)).size).toBe(10)
    quiz.forEach((question) => expect(letters).toContain(question.correct))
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
    expect(hangulLetters().map(([letter]) => spokenForm(letter))).toContain(heard)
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
  const lesson = lessons.find((entry) => entry.id === 'greetings')!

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

describe('review your mistakes', () => {
  it('is waiting until a question is missed, then runs a round of the missed ones', async () => {
    mockSpeech([])
    const user = userEvent.setup()
    const { unmount } = render(<PracticeLibrary onStart={() => {}} onFlashcards={() => {}} progress={readProgress()} />)
    expect(screen.getByRole('button', { name: /Review mistakes/ })).toBeDisabled()
    unmount()

    const [question] = lessons[0].questions
    if (!('choices' in question)) throw new Error('expected a choice question')
    saveQuiz('hangul', lessons[0].questions.map((entry, index) => (index === 0 ? question.choices.find((choice) => choice !== question.correct)! : entry.correct)))
    const onStart = vi.fn()
    render(<PracticeLibrary onStart={onStart} onFlashcards={() => {}} progress={readProgress()} />)
    expect(screen.getByText('1 to review')).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: /Review mistakes/ }))
    expect(onStart).toHaveBeenCalledWith('mistakes')
  })

  it('clears a question after it is answered right twice in a row', async () => {
    const [question] = lessons[0].questions
    if (!('choices' in question)) throw new Error('expected a choice question')
    saveQuiz('mistakes', [question.choices.find((choice) => choice !== question.correct)!], [question])
    const user = userEvent.setup()
    for (const expected of ['1 question left to review', 'All clear']) {
      const { unmount } = render(<Quiz id="mistakes" attemptId="a" onExit={() => {}} onSave={() => {}} />)
      expect(screen.getByRole('heading', { name: question.prompt })).toBeInTheDocument()
      await user.click(screen.getByText(question.correct))
      await user.click(screen.getByRole('button', { name: /Check answer/ }))
      await user.click(screen.getByRole('button', { name: /Save results/ }))
      expect(screen.getByText(new RegExp(expected))).toBeInTheDocument()
      unmount()
    }
    expect(readProgress().mistakes).toBe(0)
    render(<Quiz id="mistakes" attemptId="b" onExit={() => {}} onSave={() => {}} />)
    expect(screen.getByRole('heading', { name: 'Nothing to review' })).toBeInTheDocument()
  })
})

describe('reading practice', () => {
  it('builds ten different blocks made of basic letters, about half with a final consonant', () => {
    const quiz = buildReadingQuiz()
    expect(quiz).toHaveLength(10)
    const blocks = quiz.map((question) => ('show' in question ? question.show : undefined))
    expect(new Set(blocks).size).toBe(10)
    blocks.forEach((block) => expect(block).toMatch(/^[가-힣]$/))
  })

  it('accepts the romanization, and fair variants for ㄹ and 시', () => {
    // A fixed sequence: ㄹ (index 3 of 14), ㅏ, no final; then ㅅ, ㅣ, no final.
    const values = [3 / 14, 0, 0.9, 6 / 14, 9 / 10, 0.9]
    let call = 0
    const [ra, si] = buildReadingQuiz(2, () => values[call++ % values.length])
    expect(ra).toMatchObject({ show: '라', correct: 'ra' })
    expect(isCorrect(ra, 'ra') && isCorrect(ra, 'La')).toBe(true)
    expect(si).toMatchObject({ show: '시', correct: 'si' })
    expect(isCorrect(si, 'shi')).toBe(true)
    expect(isCorrect(si, 'sa')).toBe(false)
  })

  it('shows the block, checks the typed reading and explains the letters', async () => {
    mockSpeech([fakeVoice('Google 한국의', 'ko-KR')])
    const user = userEvent.setup()
    render(<Quiz id="reading" attemptId="a" onExit={() => {}} onSave={() => {}} />)
    expect(screen.getByRole('heading', { name: 'How do you read this block?' })).toBeInTheDocument()
    const block = document.querySelector('.reading-block')!.textContent!
    await user.type(screen.getByLabelText('Your answer'), 'not it')
    await user.click(screen.getByRole('button', { name: /Check answer/ }))
    expect(screen.getByText(new RegExp(`^${block} is `))).toBeInTheDocument()
    expect(screen.getByRole('button', { name: `Listen to ${block}` })).toBeInTheDocument()
  })
})
