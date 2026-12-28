import { useEffect, useState } from 'react'

/* "Install app": Chrome, Edge and Android offer to install a site that has a manifest and a service worker. */

type InstallPromptEvent = Event & { prompt: () => Promise<void>; userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }> }

/** `canInstall` is true once the browser says the app can be installed; `install` shows its install dialog. */
export function useInstallPrompt() {
  const [promptEvent, setPromptEvent] = useState<InstallPromptEvent | null>(null)

  useEffect(() => {
    const offer = (event: Event) => {
      event.preventDefault() // Show our own button instead of the browser's banner.
      setPromptEvent(event as InstallPromptEvent)
    }
    const installed = () => setPromptEvent(null)
    window.addEventListener('beforeinstallprompt', offer)
    window.addEventListener('appinstalled', installed)
    return () => {
      window.removeEventListener('beforeinstallprompt', offer)
      window.removeEventListener('appinstalled', installed)
    }
  }, [])

  async function install() {
    if (!promptEvent) return
    await promptEvent.prompt()
    await promptEvent.userChoice
    setPromptEvent(null) // The browser allows each prompt to be shown only once.
  }

  return { canInstall: promptEvent !== null, install }
}
