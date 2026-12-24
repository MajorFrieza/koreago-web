import { getQuestions, isCorrect, lessons } from './curriculum'

export type QuizResult = { quizId: string; score: number; total: number }

export type Progress = {
  completed: string[]
  streak: number
  longestStreak: number
  xp: number
  perfectQuiz: boolean
  bestFinalPercent: number
  attempts: QuizResult[]
}

export const emptyProgress: Progress = {
  completed: [], streak: 0, longestStreak: 0, xp: 0, perfectQuiz: false, bestFinalPercent: 0, attempts: [],
}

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
type Stored = { version: 1; lessons: LessonRecord[]; quizzes: QuizRecord[] }

const emptyStore = (): Stored => ({ version: 1, lessons: [], quizzes: [] })

function load(): Stored {
  try {
    const raw = localStorage.getItem(storageKey)
    if (!raw) return emptyStore()
    const data = JSON.parse(raw) as Partial<Stored>
    return {
      version: 1,
      lessons: Array.isArray(data.lessons) ? data.lessons.filter((entry) => lessons.some((lesson) => lesson.id === entry?.lessonId)) : [],
      quizzes: Array.isArray(data.quizzes) ? data.quizzes.filter((entry) => typeof entry?.score === 'number' && typeof entry?.total === 'number') : [],
    }
  } catch {
    return emptyStore()
  }
}

/** Throws if the browser refuses to save (for example, storage is full or blocked). */
function save(store: Stored) {
  localStorage.setItem(storageKey, JSON.stringify(store))
}

function summarize(store: Stored, today = new Date()): Progress {
  const quizzes = [...store.quizzes].sort((a, b) => b.at.localeCompare(a.at))
  const days = [...store.lessons, ...quizzes].map(({ at }) => at.slice(0, 10))
  const finals = quizzes.filter(({ quizId }) => quizId === 'final')
  return {
    completed: store.lessons.map(({ lessonId }) => lessonId),
    ...getStreaks(days, today),
    xp: store.lessons.length * 10 + quizzes.reduce((total, quiz) => total + quiz.score * 5, 0),
    perfectQuiz: quizzes.some(({ score, total }) => score === total),
    bestFinalPercent: Math.max(0, ...finals.map(({ score, total }) => Math.round(score * 100 / total))),
    attempts: quizzes.slice(0, 5).map(({ quizId, score, total }) => ({ quizId, score, total })),
  }
}

export function readProgress(): Progress {
  return summarize(load())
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
  save(store)
  return summarize(store)
}

export function resetProgress(): Progress {
  localStorage.removeItem(storageKey)
  return emptyProgress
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
