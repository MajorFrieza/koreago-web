import { desc, eq } from 'drizzle-orm'
import { getCookie, getRequestUrl, setCookie, setResponseHeader } from '@tanstack/react-start/server'
import { z } from 'zod'
import { getDb } from '../../db/index.js'
import { lessonCompletions, quizAttempts } from '../../db/schema.js'
import { getQuestions, isCorrect } from './curriculum'
import { emptyProgress, getStreaks, type Progress } from './progress'

const learnerCookie = 'koreago_learner'

function getLearner() {
  setResponseHeader('Cache-Control', 'private, no-store')
  const result = z.uuid().safeParse(getCookie(learnerCookie))
  return result.success ? result.data : undefined
}

function ensureLearner() {
  const existing = getLearner()
  if (existing) return existing
  const learnerId = crypto.randomUUID()
  setCookie(learnerCookie, learnerId, {
    path: '/', httpOnly: true, sameSite: 'lax', secure: getRequestUrl().protocol === 'https:', maxAge: 60 * 60 * 24 * 365,
  })
  return learnerId
}

async function summarize(learnerId: string): Promise<Progress> {
  const db = getDb()
  const [completed, attempts] = await Promise.all([
    db.select({ id: lessonCompletions.lessonId, date: lessonCompletions.completedAt })
      .from(lessonCompletions).where(eq(lessonCompletions.learnerId, learnerId)),
    db.select({ quizId: quizAttempts.quizId, score: quizAttempts.score, total: quizAttempts.total, date: quizAttempts.completedAt })
      .from(quizAttempts).where(eq(quizAttempts.learnerId, learnerId)).orderBy(desc(quizAttempts.completedAt)),
  ])
  const days = [...completed, ...attempts].map(({ date }) => date.toISOString().slice(0, 10))
  return {
    completed: completed.map(({ id }) => id),
    ...getStreaks(days, new Date()),
    xp: completed.length * 10 + attempts.reduce((total, attempt) => total + attempt.score * 5, 0),
    perfectQuiz: attempts.some(({ score, total }) => score === total),
    attempts: attempts.slice(0, 5).map(({ quizId, score, total }) => ({ quizId, score, total })),
  }
}

export async function readProgress() {
  const learnerId = getLearner()
  return learnerId ? summarize(learnerId) : emptyProgress
}

export async function saveLesson(lessonId: string) {
  const learnerId = ensureLearner()
  await getDb().insert(lessonCompletions).values({ learnerId, lessonId }).onConflictDoNothing()
  return summarize(learnerId)
}

export async function saveQuiz(quizId: string, attemptId: string, answers: string[]) {
  const questions = getQuestions(quizId)
  if (!questions.length || answers.length !== questions.length) throw new Error('Incomplete quiz')
  const learnerId = ensureLearner()
  const score = questions.filter((question, index) => isCorrect(question, answers[index])).length
  await getDb().insert(quizAttempts).values({ learnerId, attemptId, quizId, score, total: questions.length }).onConflictDoNothing()
  return summarize(learnerId)
}
