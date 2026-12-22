export type QuizResult = { quizId: string; score: number; total: number }

export type Progress = {
  completed: string[]
  streak: number
  longestStreak: number
  xp: number
  perfectQuiz: boolean
  attempts: QuizResult[]
}

export const emptyProgress: Progress = {
  completed: [], streak: 0, longestStreak: 0, xp: 0, perfectQuiz: false, attempts: [],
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
