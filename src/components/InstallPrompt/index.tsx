import { useState, useEffect } from 'react'
import './index.css'

type BeforeInstallPromptEvent = Event & {
  prompt(): Promise<void>
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>
}

const DISMISS_KEY = 'install-prompt-dismissed'
const DISMISS_DURATION = 7 * 24 * 60 * 60 * 1000

export default function InstallPrompt() {
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null)
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    const dismissed = localStorage.getItem(DISMISS_KEY)
    if (dismissed && Date.now() - Number(dismissed) < DISMISS_DURATION) return

    const handler = (e: Event) => {
      e.preventDefault()
      setDeferredPrompt(e as BeforeInstallPromptEvent)
      setVisible(true)
    }

    window.addEventListener('beforeinstallprompt', handler)
    return () => window.removeEventListener('beforeinstallprompt', handler)
  }, [])

  const handleInstall = async () => {
    if (!deferredPrompt) return
    await deferredPrompt.prompt()
    const { outcome } = await deferredPrompt.userChoice
    if (outcome === 'accepted') {
      setVisible(false)
    }
    setDeferredPrompt(null)
  }

  const handleDismiss = () => {
    localStorage.setItem(DISMISS_KEY, String(Date.now()))
    setVisible(false)
  }

  if (!visible) return null

  return (
    <div className="install-prompt">
      <div className="install-prompt__content">
        <div className="install-prompt__text">
          <div className="install-prompt__title">添加到主屏幕</div>
          <div className="install-prompt__desc">获得更好的使用体验</div>
        </div>
        <div className="install-prompt__actions">
          <button className="install-prompt__dismiss" onClick={handleDismiss}>稍后</button>
          <button className="install-prompt__install" onClick={handleInstall}>安装</button>
        </div>
      </div>
    </div>
  )
}
