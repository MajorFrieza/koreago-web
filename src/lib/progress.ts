import { getQuestions, isCorrect, lessons, shuffle, type Question } from './curriculum'

export type QuizResult = { quizId: string; score: number; total: number }

export type Progress = {
  completed: string[]
  streak: number
  longestStreak: number
  xp: number
  perfectQuiz: boolean
  bestFinalPercent: number
  attempts: QuizResult[]
  /** How many missed questions are waiting in "Review your mistakes". */
  mistakes: number
  /** The daily XP goal, today's XP, and the last seven days (oldest first, ending today). */
  goal: number
  todayXp: number
  week: DayResult[]
}

export type DayResult = { day: string; xp: number; met: boolean }

/** The daily goals a learner can pick, in XP. A lesson is worth 10 XP and each right answer 5. */
export const goalOptions = [{ xp: 10, label: 'Casual' }, { xp: 20, label: 'Regular' }, { xp: 40, label: 'Serious' }] as const
export const defaultGoal = 20

export function getStreaks(activity: string[], today: Date) {
  const dayLength = 86_400_000
  const days = [...new Set(activity)].sort().map((day) => Date.parse(day))
  const todayStart = Date.parse(today.toISOString().slice(0, 10))
  let longestStreak = 0
  let run = 0
  days.forEach((day, index) => {
    run = day - days[index - 1] === dayLength ? run + 1 : 1
    longestStreak = Math.max(longestStreak, run)
  })
  const latest = days.at(-1)
  return { streak: latest !== undefined && todayStart - latest <= dayLength ? run : 0, longestStreak }
}

/* ---------- Saved progress (browser localStorage) ---------- */

export const storageKey = 'koreago:progress'

type LessonRecord = { lessonId: string; at: string }
type QuizRecord = { quizId: string; score: number; total: number; at: string }
/** A question the learner got wrong, and how many times in a row they have answered it right since. */
type MistakeRecord = { key: string; question: Question; rightInARow: number }
type Stored = { version: 1; lessons: LessonRecord[]; quizzes: QuizRecord[]; mistakes: MistakeRecord[]; goal?: number }

const emptyStore = (): Stored => ({ version: 1, lessons: [], quizzes: [], mistakes: [] })

/** Right answers in a row that clear a question from the mistakes list. */
export const clearAfter = 2
/** `clearAfter` in words, for messages: "twice in a row". */
export const clearAfterText = clearAfter === 2 ? 'twice' : `${clearAfter} times`
/** The mistakes list keeps at most this many questions, dropping the oldest. */
const mistakeLimit = 60

/** Identifies a question across quizzes: the same lesson question can appear in its lesson quiz and in the mixed review. */
const questionKey = (question: Question) => [question.prompt, 'audio' in question ? question.audio ?? '' : '', question.correct].join('|')

const isStrings = (value: unknown) => Array.isArray(value) && value.every((item) => typeof item === 'string')
function isQuestion(value: unknown): value is Question {
  if (!value || typeof value !== 'object') return false
  const question = value as Record<string, unknown>
  return typeof question.prompt === 'string' && typeof question.correct === 'string' && typeof question.note === 'string'
    && (isStrings(question.choices) || isStrings(question.accepted))
}

function load(): Stored {
  try {
    const raw = localStorage.getItem(storageKey)
    if (!raw) return emptyStore()
    const data = JSON.parse(raw) as Partial<Stored>
    return {
      version: 1,
      lessons: Array.isArray(data.lessons) ? data.lessons.filter((entry) => lessons.some((lesson) => lesson.id === entry?.lessonId)) : [],
      quizzes: Array.isArray(data.quizzes) ? data.quizzes.filter((entry) => typeof entry?.score === 'number' && typeof entry?.total === 'number') : [],
      mistakes: Array.isArray(data.mistakes) ? data.mistakes.filter((entry) => typeof entry?.key === 'string' && typeof entry?.rightInARow === 'number' && isQuestion(entry?.question)) : [],
      goal: goalOptions.some(({ xp }) => xp === data.goal) ? data.goal : undefined,
    }
  } catch {
    return emptyStore()
  }
}

/** Throws if the browser refuses to save (for example, storage is full or blocked). */
function save(store: Stored) {
  localStorage.setItem(storageKey, JSON.stringify(store))
}

// Days are counted in UTC, the same way as the streak, so the goal and the streak agree on what "today" is.
const dayOf = (at: string) => at.slice(0, 10)

/** XP earned on each day: 10 for a finished lesson and 5 for each right answer. */
function xpByDay(store: Stored) {
  const totals = new Map<string, number>()
  const add = (at: string, xp: number) => totals.set(dayOf(at), (totals.get(dayOf(at)) ?? 0) + xp)
  store.lessons.forEach(({ at }) => add(at, 10))
  store.quizzes.forEach(({ at, score }) => add(at, score * 5))
  return totals
}

function summarize(store: Stored, today = new Date()): Progress {
  const quizzes = [...store.quizzes].sort((a, b) => b.at.localeCompare(a.at))
  const days = [...store.lessons, ...quizzes].map(({ at }) => dayOf(at))
  const finals = quizzes.filter(({ quizId }) => quizId === 'final')
  const goal = store.goal ?? defaultGoal
  const totals = xpByDay(store)
  const todayStart = Date.parse(dayOf(today.toISOString()))
  const week = Array.from({ length: 7 }, (_, index) => {
    const day = dayOf(new Date(todayStart - (6 - index) * 86_400_000).toISOString())
    const xp = totals.get(day) ?? 0
    return { day, xp, met: xp >= goal }
  })
  return {
    completed: store.lessons.map(({ lessonId }) => lessonId),
    ...getStreaks(days, today),
    xp: store.lessons.length * 10 + quizzes.reduce((total, quiz) => total + quiz.score * 5, 0),
    perfectQuiz: quizzes.some(({ score, total }) => score === total),
    bestFinalPercent: Math.max(0, ...finals.map(({ score, total }) => Math.round(score * 100 / total))),
    attempts: quizzes.slice(0, 5).map(({ quizId, score, total }) => ({ quizId, score, total })),
    mistakes: store.mistakes.length,
    goal,
    todayXp: week[6].xp,
    week,
  }
}

export function readProgress(today?: Date): Progress {
  return summarize(load(), today)
}

/** Saves a new daily goal, in XP. */
export function setGoal(xp: number): Progress {
  if (!goalOptions.some((option) => option.xp === xp)) throw new Error('Unknown goal')
  const store = load()
  store.goal = xp
  save(store)
  return summarize(store)
}

export function saveLesson(lessonId: string): Progress {
  const store = load()
  if (!store.lessons.some((entry) => entry.lessonId === lessonId)) {
    store.lessons.push({ lessonId, at: new Date().toISOString() })
    save(store)
  }
  return summarize(store)
}

/** Saves a finished quiz. Pass `questions` for quizzes generated on the fly, such as listening practice. */
export function saveQuiz(quizId: string, answers: string[], questions = getQuestions(quizId)): Progress {
  if (!questions.length || answers.length !== questions.length) throw new Error('Incomplete quiz')
  const score = questions.filter((question, index) => isCorrect(question, answers[index])).length
  const store = load()
  store.quizzes.push({ quizId, score, total: questions.length, at: new Date().toISOString() })
  store.mistakes = trackMistakes(store.mistakes, questions, answers)
  save(store)
  return summarize(store)
}

/**
 * A wrong answer puts the question on the mistakes list (or starts its count again).
 * A right answer to a listed question counts toward clearing it.
 */
function trackMistakes(mistakes: MistakeRecord[], questions: Question[], answers: string[]) {
  const list = new Map(mistakes.map((entry) => [entry.key, entry]))
  questions.forEach((question, index) => {
    const key = questionKey(question)
    if (!isCorrect(question, answers[index])) {
      list.delete(key) // re-added at the end, so the newest mistakes are kept when the list is full
      list.set(key, { key, question, rightInARow: 0 })
      return
    }
    const entry = list.get(key)
    if (!entry) return
    if (entry.rightInARow + 1 >= clearAfter) list.delete(key)
    else list.set(key, { ...entry, rightInARow: entry.rightInARow + 1 })
  })
  return [...list.values()].slice(-mistakeLimit)
}

/** A "Review your mistakes" round: up to `count` missed questions, in random order. */
export function buildMistakesQuiz(count = 10, random = Math.random): Question[] {
  return shuffle(load().mistakes, random).slice(0, count).map(({ question }) => question)
}

export function resetProgress(): Progress {
  localStorage.removeItem(storageKey)
  return summarize(emptyStore())
}

/* ---------- Score feedback (from the original Java GameSystem) ---------- */

/** A short line shown after the feedback message, matched to how well the learner did. */
export function getEncouragement(score: number, total: number) {
  const percent = total ? (score * 100) / total : 0
  if (score === total) return 'Perfect score. Nicely done!'
  if (percent >= 80) return 'So close to perfect!'
  if (percent >= 40) return 'You’re getting there. Review the ones you missed and try again.'
  return 'Every answer is a chance to learn. Keep practicing!'
}

export function getFeedback(score: number, total: number) {
  const percent = total ? (score * 100) / total : 0
  if (percent >= 80) return { message: 'Outstanding!', star: 'Gold star', tone: 'butter' } as const
  if (percent >= 60) return { message: 'That’s good!', star: 'Silver star', tone: 'violet' } as const
  if (percent >= 40) return { message: 'Good try!', star: 'Bronze star', tone: 'coral' } as const
  if (percent >= 20) return { message: 'You can do better!', star: 'Practice starter', tone: 'mint' } as const
  return { message: 'Don’t give up!', star: 'Practice starter', tone: 'mint' } as const
}
