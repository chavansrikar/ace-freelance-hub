import { useEffect, useState } from 'react'
import { Download, X } from 'lucide-react'
import { Button } from '../ui'
import { cn } from '../../lib/utils'

type BeforeInstallPromptEvent = Event & {
  prompt: () => Promise<void>
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>
}

/** Progressive enhancement: shows an install action only when the browser offers it. */
export default function InstallPrompt({ className }: { className?: string }) {
  const [deferred, setDeferred] = useState<BeforeInstallPromptEvent | null>(null)
  const [dismissed, setDismissed] = useState(false)
  const [installed, setInstalled] = useState(false)

  useEffect(() => {
    const onPrompt = (e: Event) => { e.preventDefault(); setDeferred(e as BeforeInstallPromptEvent) }
    const onInstalled = () => { setInstalled(true); setDeferred(null) }
    window.addEventListener('beforeinstallprompt', onPrompt)
    window.addEventListener('appinstalled', onInstalled)
    return () => { window.removeEventListener('beforeinstallprompt', onPrompt); window.removeEventListener('appinstalled', onInstalled) }
  }, [])

  if (installed || dismissed || !deferred) return null
  return <div className={cn('flex flex-wrap items-center gap-2 rounded-xl border border-violet/20 bg-lavender/10 px-3 py-2', className)}>
    <span className="flex items-center gap-2 text-xs font-semibold text-violet"><Download size={14} /> Install CFH</span>
    <Button size="sm" onClick={async () => { await deferred.prompt(); await deferred.userChoice; setDeferred(null) }}>Install</Button>
    <button onClick={() => setDismissed(true)} className="rounded-lg p-1 text-muted hover:text-[var(--text)]" aria-label="Dismiss install prompt"><X size={14} /></button>
  </div>
}
