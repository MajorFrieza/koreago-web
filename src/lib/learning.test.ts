import { beforeEach, describe, expect, it } from 'vitest'
import { finalTest, getQuestions, isCorrect, lessons } from './curriculum'
import { getEncouragement, getFeedback, getStreaks, readProgress, resetProgress, saveLesson, saveQuiz, storageKey } from './progress'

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

  it('gives every lesson an illustration and unique words', () => {
    lessons.forEach((lesson) => {
      expect(lesson.image).toMatch(/^img\/lessons\/.+\.webp$/)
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
