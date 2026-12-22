import { integer, pgTable, primaryKey, text, timestamp, uuid } from 'drizzle-orm/pg-core'

export const lessonCompletions = pgTable('lesson_completions', {
  learnerId: uuid('learner_id').notNull(),
  lessonId: text('lesson_id').notNull(),
  completedAt: timestamp('completed_at', { withTimezone: true }).notNull().defaultNow(),
}, (table) => [primaryKey({ columns: [table.learnerId, table.lessonId] })])

export const quizAttempts = pgTable('quiz_attempts', {
  learnerId: uuid('learner_id').notNull(),
  attemptId: uuid('attempt_id').notNull(),
  quizId: text('quiz_id').notNull(),
  score: integer('score').notNull(),
  total: integer('total').notNull(),
  completedAt: timestamp('completed_at', { withTimezone: true }).notNull().defaultNow(),
}, (table) => [primaryKey({ columns: [table.learnerId, table.attemptId] })])
