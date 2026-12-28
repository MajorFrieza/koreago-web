import { beforeEach, describe, expect, it } from 'vitest'
import { getQuestions, lessons } from '@/lib/curriculum'
import { readProgress, saveLesson, saveQuiz, storageKey } from '@/lib/progress'
import { badges } from './classroom'

beforeEach(() => localStorage.clear())

const earned = () => badges.filter((badge) => badge.earned(readProgress())).map((badge) => badge.title)

describe('badges', () => {
  it('has twelve badges with unique names', () => {
    expect(badges).toHaveLength(12)
    expect(new Set(badges.map((badge) => badge.title)).size).toBe(12)
  })

  it('awards Clear Voice for a perfect speaking round', () => {
    const words = ['안녕하세요', '감사합니다'].map((word) => ({ prompt: `Say ${word}`, accepted: [word], correct: word, note: '' }))
    saveQuiz('speaking', ['안녕하세요', ''], words, { trackMistakes: false })
    expect(earned()).not.toContain('Clear Voice')
    saveQuiz('speaking', ['안녕하세요', '감사합니다'], words, { trackMistakes: false })
    expect(earned()).toContain('Clear Voice')
    expect(readProgress().mistakes).toBe(0)
  })

  it('awards Hangul Reader for the three Hangul lessons', () => {
    saveLesson('hangul')
    saveLesson('hangul-plus')
    expect(earned()).not.toContain('Hangul Reader')
    saveLesson('batchim')
    expect(earned()).toContain('Hangul Reader')
  })

  it('awards Good Ears and Fluent Reader from their best scores', () => {
    const letters = Array.from({ length: 10 }, (_, index) => ({ prompt: `Letter ${index}`, choices: ['a', 'b'], correct: 'a', note: '' }))
    saveQuiz('letters', letters.map(() => 'b').fill('a', 0, 9), letters)
    expect(earned()).not.toContain('Good Ears')
    saveQuiz('letters', letters.map(() => 'a'), letters)
    saveQuiz('reading', letters.map(() => 'a').fill('b', 0, 2), letters)
    expect(earned()).toEqual(expect.arrayContaining(['Good Ears', 'Fluent Reader']))
  })

  it('awards Clean Slate after ten mistakes are cleared', () => {
    const final = getQuestions('final')
    const wrong = final.map((question) => ('choices' in question ? question.choices.find((choice) => choice !== question.correct)! : 'wrong'))
    // Typed questions show "둘 (dul)" as the answer but accept "둘" or "dul".
    const right = final.map((question) => ('accepted' in question ? question.accepted[0] : question.correct))
    saveQuiz('final', wrong)
    saveQuiz('final', right)
    expect(readProgress().clearedMistakes).toBe(0)
    saveQuiz('final', right)
    expect(readProgress().clearedMistakes).toBe(20)
    expect(earned()).toContain('Clean Slate')
  })

  it('awards Goal Getter for seven goal days in a row', () => {
    const day = (offset: number) => { const date = new Date(); date.setDate(date.getDate() - offset); return date.toISOString() }
    const ids = lessons.map((lesson) => lesson.id)
    const store = (days: number) => ({ version: 1, quizzes: [], goal: 10, lessons: ids.slice(0, days).map((lessonId, offset) => ({ lessonId, at: day(offset) })) })
    localStorage.setItem(storageKey, JSON.stringify(store(6)))
    expect(readProgress().longestGoalStreak).toBe(6)
    expect(earned()).not.toContain('Goal Getter')
    localStorage.setItem(storageKey, JSON.stringify(store(7)))
    expect(earned()).toContain('Goal Getter')
  })
})
