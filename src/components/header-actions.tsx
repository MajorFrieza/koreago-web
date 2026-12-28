import { Bell, BellOff, Download, Moon, Sun, SunMoon } from 'lucide-react'
import { useInstallPrompt } from '@/lib/install'
import { useSoundSetting } from '@/lib/sounds'
import { useTheme, type ThemeChoice } from '@/lib/theme'

const themes: Record<ThemeChoice, { label: string; next: ThemeChoice; Icon: typeof Sun }> = {
  system: { label: 'Theme: same as device', next: 'light', Icon: SunMoon },
  light: { label: 'Theme: light', next: 'dark', Icon: Sun },
  dark: { label: 'Theme: dark', next: 'system', Icon: Moon },
}

/** The sound effects and theme toggles and, when the browser offers it, the Install app button. */
export function HeaderActions() {
  const [theme, setTheme] = useTheme()
  const { canInstall, install } = useInstallPrompt()
  const [sounds, setSounds] = useSoundSetting()
  const { label, next, Icon } = themes[theme]
  return <div className="header-actions">
    {canInstall && <button type="button" className="header-button" onClick={install} aria-label="Install app"><Download size={16} aria-hidden="true" /><span>Install app</span></button>}
    <button type="button" className="header-button is-icon" onClick={() => setSounds(!sounds)} aria-pressed={sounds} aria-label="Sound effects"
      title={sounds ? 'Sound effects on' : 'Sound effects off'}>
      {sounds ? <Bell size={17} aria-hidden="true" /> : <BellOff size={17} aria-hidden="true" />}
    </button>
    <button type="button" className="header-button is-icon" onClick={() => setTheme(next)} aria-label={`${label}. Switch to ${themes[next].label.replace('Theme: ', '')}`} title={label}>
      <Icon size={17} aria-hidden="true" />
    </button>
  </div>
}
