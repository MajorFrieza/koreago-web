import { describe, expect, it } from 'vitest'
import { getQuestions, isCorrect, lessons } from './curriculum'
import { getStreaks } from './progress'

describe('KoreaGo quizzes', () => {
  it('provides one question per lesson in the mixed review', () => {
    const mixed = getQuestions('review')
    expect(mixed).toHaveLength(lessons.length)
    lessons.forEach((lesson, index) => expect(lesson.questions).toContain(mixed[index]))
  })

  it('accepts Hangul and normalized romanization for written answers', () => {
    const question = getQuestions('numbers')[1]
    expect(isCorrect(question, ' DUL ')).toBe(true)
    expect(isCorrect(question, '둘'.normalize('NFD'))).toBe(true)
    expect(isCorrect(question, 'hana')).toBe(false)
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
