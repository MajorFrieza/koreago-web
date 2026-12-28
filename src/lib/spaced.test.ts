import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { buildSentenceQuiz, isCorrect, lessons, sentences, vocabulary, type Question } from './curriculum'
import { addDays, buildSpacedQuiz, readProgress, reviewSteps, saveLesson, saveQuiz, storageKey } from './progress'

const day = (date: number, hour = 10) => new Date(2026, 11, date, hour)
const wrong = (question: Question) => ('choices' in question ? question.choices.find((choice) => choice !== question.correct)! : 'wrong')
const reviews = () => JSON.parse(localStorage.getItem(storageKey)!).reviews

beforeEach(() => {
  localStorage.clear()
  vi.useFakeTimers({ toFake: ['Date'] })
  vi.setSystemTime(day(1))
})
afterEach(() => vi.useRealTimers())

describe('new lessons', () => {
  it('adds time, shopping and directions, with no word taught twice across lessons', () => {
    expect(lessons).toHaveLength(15)
    expect(lessons.map(({ id }) => id)).toEqual(expect.arrayContaining(['time', 'shopping', 'directions']))
    const words = lessons.flatMap((lesson) => lesson.words.map(([korean]) => korean))
    expect(new Set(words).size).toBe(words.length)
  })
})

describe('spaced review', () => {
  it('brings a finished lesson’s words back the next day, but not the Hangul letters', () => {
    saveLesson('hangul')
    saveLesson('colors')
    expect(readProgress()).toMatchObject({ dueWords: 0, reviewWords: 10, nextReview: '2026-12-02' })
    expect(readProgress(day(2))).toMatchObject({ dueWords: 10, nextReview: null })
    const quiz = buildSpacedQuiz(10, Math.random, day(2))
    expect(quiz).toHaveLength(10)
    const colors = lessons.find(({ id }) => id === 'colors')!.words.map(([korean]) => korean)
    quiz.forEach((question) => {
      expect(colors).toContain('show' in question && question.show)
      expect('choices' in question && question.choices).toContain(question.correct)
    })
  })

  it('waits longer after each right answer and starts again after a wrong one', () => {
    saveLesson('colors')
    vi.setSystemTime(day(2))
    const [first, second, ...rest] = buildSpacedQuiz(10)
    const show = (question: Question) => ('show' in question ? question.show! : '')
    saveQuiz('spaced', [first.correct, wrong(second), ...rest.map(({ correct }) => correct)], [first, second, ...rest])
    expect(reviews()[show(first)]).toEqual({ step: 1, due: addDays('2026-12-02', reviewSteps[1]) })
    expect(reviews()[show(second)]).toEqual({ step: 0, due: '2026-12-03' })
    expect(readProgress()).toMatchObject({ dueWords: 0, nextReview: '2026-12-03' })

    // Right again on its next due day: the gap grows to a week.
    vi.setSystemTime(day(5))
    const again = buildSpacedQuiz(10).find((question) => show(question) === show(first))!
    saveQuiz('spaced', [again.correct], [again])
    expect(reviews()[show(first)]).toEqual({ step: 2, due: addDays('2026-12-05', 7) })
  })

  it('serves at most ten words a round, doesn’t fill the mistakes list, and survives bad saved data', () => {
    saveLesson('colors')
    saveLesson('food')
    vi.setSystemTime(day(2))
    const quiz = buildSpacedQuiz()
    expect(quiz).toHaveLength(10)
    expect(saveQuiz('spaced', quiz.map(wrong), quiz).mistakes).toBe(0)
    const stored = JSON.parse(localStorage.getItem(storageKey)!)
    localStorage.setItem(storageKey, JSON.stringify({ ...stored, reviews: { 밥: { step: 99, due: 'soon' }, 물: null } }))
    expect(readProgress().reviewWords).toBe(lessons.find(({ id }) => id === 'colors')!.words.length + lessons.find(({ id }) => id === 'food')!.words.length)
  })

  it('reviews only words from vocabulary lessons', () => {
    const fromVocabulary = new Set(vocabulary().map(({ word }) => word[0]))
    expect(fromVocabulary.has('ㄱ')).toBe(false)
    expect(fromVocabulary.has('책')).toBe(true)
  })
})

describe('sentence building', () => {
  it('scrambles each sentence’s words into an order that isn’t already right', () => {
    for (let round = 0; round < 20; round++) {
      const quiz = buildSentenceQuiz()
      expect(quiz).toHaveLength(8)
      quiz.forEach((question) => {
        if (!('tiles' in question)) throw new Error('expected a sentence question')
        expect([...question.tiles].sort()).toEqual(question.correct.split(' ').sort())
        expect(question.accepted).not.toContain(question.tiles.join(' '))
        expect(isCorrect(question, question.correct)).toBe(true)
      })
    }
  })

  it('accepts other fair word orders', () => {
    const question = buildSentenceQuiz(sentences.length).find(({ correct }) => correct === '내일 학교에 가요')!
    expect(isCorrect(question, '학교에 내일 가요')).toBe(true)
    expect(isCorrect(question, '가요 내일 학교에')).toBe(false)
  })
})
