import { useEffect, useState } from 'react'

/* Light or dark mode. "system" follows the device setting. index.html applies the saved choice before the app loads. */

export type ThemeChoice = 'system' | 'light' | 'dark'
export const themeKey = 'koreago:theme'
const darkQuery = '(prefers-color-scheme: dark)'

export function readTheme(): ThemeChoice {
  try {
    const saved = localStorage.getItem(themeKey)
    return saved === 'light' || saved === 'dark' ? saved : 'system'
  } catch {
    return 'system'
  }
}

const prefersDark = () => typeof matchMedia === 'function' && matchMedia(darkQuery).matches

export function applyTheme(choice: ThemeChoice) {
  const dark = choice === 'dark' || (choice === 'system' && prefersDark())
  document.documentElement.dataset.theme = dark ? 'dark' : 'light'
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', dark ? '#1c1728' : '#5e3cc1')
}

export function useTheme() {
  const [choice, setChoice] = useState(readTheme)

  useEffect(() => {
    applyTheme(choice)
    if (choice !== 'system' || typeof matchMedia !== 'function') return
    // Follow the device if it switches between light and dark while the app is open.
    const media = matchMedia(darkQuery)
    const follow = () => applyTheme('system')
    media.addEventListener('change', follow)
    return () => media.removeEventListener('change', follow)
  }, [choice])

  function choose(next: ThemeChoice) {
    try {
      if (next === 'system') localStorage.removeItem(themeKey)
      else localStorage.setItem(themeKey, next)
    } catch {
      // Storage blocked: the theme still changes for this visit.
    }
    setChoice(next)
  }

  return [choice, choose] as const
}
