import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { useState } from 'react'
import { beforeEach, describe, expect, it } from 'vitest'
import { readProgress, saveLesson } from '@/lib/progress'
import { DailyGoalCard } from './classroom'

beforeEach(() => localStorage.clear())

function Card() {
  const [progress, setProgress] = useState(readProgress)
  return <DailyGoalCard progress={progress} onChange={setProgress} />
}

describe('daily goal card', () => {
  it('shows today’s XP against the goal and the week', () => {
    saveLesson('hangul')
    render(<Card />)
    expect(screen.getByRole('progressbar', { name: 'XP earned today' })).toHaveAttribute('aria-valuenow', '10')
    expect(screen.getByText('10 XP to go')).toBeInTheDocument()
    const days = within(screen.getByRole('list', { name: 'The last seven days' })).getAllByRole('listitem')
    expect(days).toHaveLength(7)
    expect(days[6]).toHaveTextContent('Today: 10 XP, goal not met')
  })

  it('lets the learner pick an easier goal, and celebrates reaching it', async () => {
    saveLesson('hangul')
    const user = userEvent.setup()
    render(<Card />)
    await user.click(screen.getByRole('button', { name: /Casual/ }))
    expect(screen.getByRole('button', { name: /Casual/ })).toHaveAttribute('aria-pressed', 'true')
    expect(screen.getByText('Casual · 10 XP a day')).toBeInTheDocument()
    expect(screen.getByText('Goal reached today.')).toBeInTheDocument()
    expect(readProgress().goal).toBe(10)
  })
})
