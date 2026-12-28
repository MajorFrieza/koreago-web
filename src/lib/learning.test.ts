import { beforeEach, describe, expect, it } from 'vitest'
import { finalTest, getQuestions, isCorrect, lessons } from './curriculum'
import { buildMistakesQuiz, defaultGoal, getEncouragement, getFeedback, getStreaks, readProgress, resetProgress, saveLesson, saveQuiz, setGoal, storageKey } from './progress'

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
  it('counts a learning day once and keeps yesterday’s streak active', () => {
    const days = ['2026-10-17', '2026-10-18', '2026-10-18', '2026-10-19']
    expect(getStreaks(days, new Date(2026, 9, 20, 13))).toEqual({ streak: 3, longestStreak: 3 })
  })

  it('keeps the longest streak when the current streak lapses', () => {
    const days = ['2026-10-21', '2026-10-14', '2026-10-15', '2026-10-16']
    expect(getStreaks(days, new Date(2026, 9, 23, 13))).toEqual({ streak: 0, longestStreak: 3 })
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

describe('KoreaGo daily goal', () => {
  beforeEach(() => localStorage.clear())

  it('starts at 20 XP and counts today’s lessons and right answers', () => {
    expect(readProgress()).toMatchObject({ goal: defaultGoal, todayXp: 0 })
    saveLesson('hangul')
    expect(readProgress().todayXp).toBe(10)
    const [first, second, third] = lessons[0].questions
    saveQuiz('hangul', [first.correct, second.correct, 'wrong answer'])
    expect(third).toBeDefined()
    const progress = readProgress()
    expect(progress.todayXp).toBe(20)
    expect(progress.week.at(-1)).toMatchObject({ xp: 20, met: true })
  })

  it('shows the last seven days, oldest first, and ignores older ones', () => {
    // Local times, so the test means the same in any time zone.
    const at = (day: number, hour: number, minute = 0) => new Date(2026, 11, day, hour, minute).toISOString()
    const today = new Date(2026, 11, 24, 9)
    localStorage.setItem(storageKey, JSON.stringify({
      version: 1,
      lessons: [{ lessonId: 'hangul', at: at(22, 10) }, { lessonId: 'greetings', at: at(10, 10) }],
      quizzes: [{ quizId: 'review', score: 5, total: 10, at: at(18, 23, 59) }, { quizId: 'hangul', score: 1, total: 3, at: at(24, 0, 5) }],
    }))
    const { week, todayXp } = readProgress(today)
    expect(week.map(({ day }) => day)).toEqual(['2026-12-18', '2026-12-19', '2026-12-20', '2026-12-21', '2026-12-22', '2026-12-23', '2026-12-24'])
    expect(week.map(({ xp }) => xp)).toEqual([25, 0, 0, 0, 10, 0, 5])
    expect(week.map(({ met }) => met)).toEqual([true, false, false, false, false, false, false])
    expect(todayXp).toBe(5)
  })

  it('rolls the day over at local midnight, not UTC midnight', () => {
    // Five minutes after local midnight is already "today", wherever the learner is.
    localStorage.setItem(storageKey, JSON.stringify({ version: 1, lessons: [{ lessonId: 'hangul', at: new Date(2026, 11, 24, 0, 5).toISOString() }], quizzes: [] }))
    expect(readProgress(new Date(2026, 11, 24, 0, 10))).toMatchObject({ todayXp: 10, streak: 1 })
    expect(readProgress(new Date(2026, 11, 23, 23, 50)).todayXp).toBe(0)
  })

  it('saves a new goal and rejects unknown or corrupted ones', () => {
    expect(setGoal(40).goal).toBe(40)
    expect(readProgress().goal).toBe(40)
    expect(() => setGoal(15)).toThrow()
    const stored = JSON.parse(localStorage.getItem(storageKey)!)
    localStorage.setItem(storageKey, JSON.stringify({ ...stored, goal: 999 }))
    expect(readProgress().goal).toBe(defaultGoal)
  })
})
