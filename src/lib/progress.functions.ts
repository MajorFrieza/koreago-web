import { createServerFn } from '@tanstack/react-start'
import { z } from 'zod'
import { lessons } from './curriculum'

const lessonId = z.string().refine((id) => lessons.some((lesson) => lesson.id === id))

export const loadProgress = createServerFn({ method: 'GET' }).handler(async () => {
  const { readProgress } = await import('./progress.server')
  return readProgress()
})

export const completeLesson = createServerFn({ method: 'POST' })
  .validator(lessonId)
  .handler(async ({ data }) => {
    const { saveLesson } = await import('./progress.server')
    return saveLesson(data)
  })

export const recordQuiz = createServerFn({ method: 'POST' })
  .validator(z.object({ quizId: z.union([z.literal('review'), lessonId]), attemptId: z.uuid(), answers: z.array(z.string().min(1).max(150)).max(10) }))
  .handler(async ({ data }) => {
    const { saveQuiz } = await import('./progress.server')
    return saveQuiz(data.quizId, data.attemptId, data.answers)
  })
