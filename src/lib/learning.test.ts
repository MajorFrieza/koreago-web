import { beforeEach, describe, expect, it } from 'vitest'
import { finalTest, getQuestions, isCorrect, lessons } from './curriculum'
import { buildMistakesQuiz, getEncouragement, getFeedback, getStreaks, readProgress, resetProgress, saveLesson, saveQuiz, storageKey } from './progress'

describe('KoreaGo quizzes', () => {
  it('provides one question per lesson in the mixed review', () => {
    const mixed = getQuestions('review')
    expect(mixed).toHaveLength(lessons.length)
    lessons.forEach((lesson, index) => expect(lesson.questions).toContain(mixed[index]))
  })

  it('has a 20-question final test whose answers are valid choices', () => {
    expect(getQuestions('final')).toHaveLength(20)
    finalTest.forEach((question) => {
      if ('choices' in question) expect(question.choices).toContain(question.correct)
      else expect(question.accepted.length).toBeGreaterThan(0)
    })
  })

  it('accepts Hangul and normalized romanization for written answers', () => {
    const question = getQuestions('numbers')[1]
    expect(isCorrect(question, ' DUL ')).toBe(true)
    expect(isCorrect(question, '둘'.normalize('NFD'))).toBe(true)
    expect(isCorrect(question, 'hana')).toBe(false)
  })

  it('gives lessons valid illustrations and unique words', () => {
    lessons.forEach((lesson) => {
      if (lesson.image) expect(lesson.image).toMatch(/^img\/lessons\/.+\.webp$/)
      const words = lesson.words.map(([korean]) => korean)
      expect(new Set(words).size).toBe(words.length)
    })
  })
})

describe('KoreaGo streaks', () => {
  it('counts a UTC learning day once and keeps yesterday’s streak active', () => {
    const days = ['2026-10-17', '2026-10-18', '2026-10-18', '2026-10-19']
    expect(getStreaks(days, new Date('2026-10-20T13:00:00Z'))).toEqual({ streak: 3, longestStreak: 3 })
  })

  it('keeps the longest streak when the current streak lapses', () => {
    const days = ['2026-10-21', '2026-10-14', '2026-10-15', '2026-10-16']
    expect(getStreaks(days, new Date('2026-10-23T13:00:00Z'))).toEqual({ streak: 0, longestStreak: 3 })
  })
})

describe('KoreaGo saved progress', () => {
  beforeEach(() => localStorage.clear())

  it('starts empty and saves lessons once', () => {
    expect(readProgress().completed).toEqual([])
    saveLesson('hangul')
    const progress = saveLesson('hangul')
    expect(progress.completed).toEqual(['hangul'])
    expect(progress.xp).toBe(10)
    expect(progress.streak).toBe(1)
    expect(readProgress().completed).toEqual(['hangul'])
  })

  it('scores quizzes itself and tracks the best final test', () => {
    const answers = finalTest.map((question) => ('choices' in question ? question.correct : question.accepted[0]))
    const progress = saveQuiz('final', answers)
    expect(progress.attempts[0]).toEqual({ quizId: 'final', score: 20, total: 20 })
    expect(progress.bestFinalPercent).toBe(100)
    expect(progress.perfectQuiz).toBe(true)
    expect(() => saveQuiz('final', ['a'])).toThrow()
  })

  it('ignores corrupted data and can reset', () => {
    localStorage.setItem(storageKey, '{not json')
    expect(readProgress().completed).toEqual([])
    saveLesson('colors')
    expect(resetProgress().completed).toEqual([])
    expect(readProgress().completed).toEqual([])
  })

  it('gives the original desktop app’s feedback tiers', () => {
    expect(getFeedback(16, 20).star).toBe('Gold star')
    expect(getFeedback(12, 20).star).toBe('Silver star')
    expect(getFeedback(8, 20).star).toBe('Bronze star')
    expect(getFeedback(0, 20).message).toBe('Don’t give up!')
  })

  it('matches the encouragement to the score', () => {
    expect(getEncouragement(20, 20)).toBe('Perfect score. Nicely done!')
    expect(getEncouragement(19, 20)).toBe('So close to perfect!')
    expect(getEncouragement(10, 20)).toMatch(/getting there/)
    expect(getEncouragement(2, 20)).toMatch(/Keep practicing/)
  })
})

describe('KoreaGo mistakes review', () => {
  beforeEach(() => localStorage.clear())
  const [first, second, third] = lessons[0].questions
  const wrong = (question: typeof first) => ('choices' in question ? question.choices.find((choice) => choice !== question.correct)! : 'wrong')

  it('saves missed questions and clears one after two right answers in a row', () => {
    saveQuiz('hangul', [wrong(first), second.correct, wrong(third)])
    expect(readProgress().mistakes).toBe(2)
    expect(buildMistakesQuiz()).toHaveLength(2)

    // The same question in another quiz counts too: right once, then wrong again starts over.
    saveQuiz('mistakes', [first.correct], [first])
    expect(readProgress().mistakes).toBe(2)
    saveQuiz('mistakes', [wrong(first)], [first])
    saveQuiz('mistakes', [first.correct], [first])
    expect(readProgress().mistakes).toBe(2)
    saveQuiz('mistakes', [first.correct], [first])
    expect(readProgress().mistakes).toBe(1)
    expect(buildMistakesQuiz()).toEqual([third])
  })

  it('serves at most ten questions a round and survives bad saved data', () => {
    saveQuiz('final', getQuestions('final').map(wrong))
    expect(readProgress().mistakes).toBe(20)
    expect(buildMistakesQuiz()).toHaveLength(10)
    const stored = JSON.parse(localStorage.getItem(storageKey)!)
    stored.mistakes.push({ key: 'x', question: { prompt: 'broken' }, rightInARow: 0 }, null)
    localStorage.setItem(storageKey, JSON.stringify(stored))
    expect(readProgress().mistakes).toBe(20)
  })
})
