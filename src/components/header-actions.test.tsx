import { act, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { themeKey } from '@/lib/theme'
import { HeaderActions } from './header-actions'

beforeEach(() => {
  localStorage.clear()
  delete document.documentElement.dataset.theme
})

describe('theme toggle', () => {
  it('cycles device → light → dark → device, and remembers the choice', async () => {
    const user = userEvent.setup()
    render(<HeaderActions />)
    expect(document.documentElement.dataset.theme).toBe('light') // jsdom has no dark preference
    await user.click(screen.getByRole('button', { name: /Theme: same as device/ }))
    expect(localStorage.getItem(themeKey)).toBe('light')
    await user.click(screen.getByRole('button', { name: /Theme: light/ }))
    expect(document.documentElement.dataset.theme).toBe('dark')
    expect(localStorage.getItem(themeKey)).toBe('dark')
    await user.click(screen.getByRole('button', { name: /Theme: dark/ }))
    expect(localStorage.getItem(themeKey)).toBeNull()
  })

  it('starts from a saved dark theme', () => {
    localStorage.setItem(themeKey, 'dark')
    render(<HeaderActions />)
    expect(document.documentElement.dataset.theme).toBe('dark')
  })
})

describe('install button', () => {
  it('appears only when the browser offers to install, and opens its dialog', async () => {
    const user = userEvent.setup()
    render(<HeaderActions />)
    expect(screen.queryByRole('button', { name: 'Install app' })).not.toBeInTheDocument()
    const offer = Object.assign(new Event('beforeinstallprompt'), { prompt: vi.fn(async () => {}), userChoice: Promise.resolve({ outcome: 'accepted' }) })
    act(() => { window.dispatchEvent(offer) })
    await user.click(screen.getByRole('button', { name: 'Install app' }))
    expect(offer.prompt).toHaveBeenCalled()
    expect(screen.queryByRole('button', { name: 'Install app' })).not.toBeInTheDocument()
  })
})
