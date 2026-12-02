import { useEffect, useState, type ButtonHTMLAttributes, type InputHTMLAttributes, type ReactNode, type SelectHTMLAttributes, type TextareaHTMLAttributes } from 'react'
import { createPortal } from 'react-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { Check, Star, X, Eye, EyeOff } from 'lucide-react'
import { cn, initials, statusLabel } from '../../lib/utils'

export function Button({ variant = 'primary', size = 'md', className, children, ...props }: ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: 'primary' | 'ghost' | 'soft' | 'danger' | 'link'
  size?: 'sm' | 'md' | 'lg'
}) {
  const sizes = { sm: 'px-3 py-1.5 text-xs', md: 'px-4 py-2.5 text-sm', lg: 'px-6 py-3 text-base' }
  const variants = {
    primary: 'bg-violet text-white hover:bg-[#6955ad] shadow-soft',
    ghost: 'border border-app surface hover:border-violet/40',
    soft: 'bg-lavender/20 text-violet hover:bg-lavender/35',
    danger: 'bg-rose-500/90 text-white hover:bg-rose-600',
    link: 'text-violet hover:underline px-0 py-0',
  }
  return <button className={cn('inline-flex items-center justify-center gap-2 rounded-xl font-semibold transition disabled:cursor-not-allowed disabled:opacity-50', sizes[size], variants[variant], className)} {...props}>{children}</button>
}

export function Badge({ children, tone = 'lavender', className }: { children: ReactNode; tone?: 'lavender' | 'sage' | 'blush' | 'amber' | 'rose' | 'gray'; className?: string }) {
  const tones = {
    lavender: 'bg-lavender/18 text-violet',
    sage: 'bg-sage text-[#3f6b52]',
    blush: 'bg-blush text-[#9a5c73]',
    amber: 'bg-amber-100 text-amber-700',
    rose: 'bg-rose-100 text-rose-700',
    gray: 'bg-[var(--muted)]/10 text-muted',
  }
  return <span className={cn('inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-semibold', tones[tone], className)}>{children}</span>
}

const AVATAR_COLORS = ['#7965C1', '#A99BEA', '#5E8C78', '#C08A5E', '#9A5C73', '#4E7C9C', '#8A6FBE', '#B4774F']
export function Avatar({ name, src, size = 40, className }: { name: string; src?: string; size?: number; className?: string }) {
  const [failed, setFailed] = useState(false)
  const color = AVATAR_COLORS[name.charCodeAt(0) % AVATAR_COLORS.length]
  return (
    <span className={cn('relative inline-flex shrink-0 items-center justify-center overflow-hidden rounded-full font-display font-bold text-white ring-2 ring-[var(--surface)]', className)} style={{ width: size, height: size, background: color, fontSize: size * 0.36 }}>
      {src && !failed ? <img src={src} alt={name} onError={() => setFailed(true)} className="h-full w-full object-cover" /> : initials(name)}
    </span>
  )
}

export function Card({ children, className, ...props }: { children: ReactNode; className?: string } & React.HTMLAttributes<HTMLDivElement>) {
  return <div className={cn('card', className)} {...props}>{children}</div>
}

export function Input({ label, hint, className, ...props }: InputHTMLAttributes<HTMLInputElement> & { label?: string; hint?: string }) {
  return <div className="w-full"><label className="label">{label}</label><input className={cn('input', className)} {...props} />{hint && <p className="mt-1 text-xs text-muted">{hint}</p>}</div>
}

/** Password input with an accessible show/hide toggle. */
export function PasswordInput({ label, hint, className, ...props }: InputHTMLAttributes<HTMLInputElement> & { label?: string; hint?: string }) {
  const [visible, setVisible] = useState(false)
  return <div className="w-full"><label className="label">{label}</label><div className="relative"><input className={cn('input pr-11', className)} type={visible ? 'text' : 'password'} {...props} /><button type="button" onClick={() => setVisible((v) => !v)} className="absolute right-2 top-1/2 -translate-y-1/2 rounded-lg p-2 text-muted transition hover:text-violet focus:outline-none focus:ring-2 focus:ring-violet/30" aria-label={visible ? 'Hide password' : 'Show password'} aria-pressed={visible}>{visible ? <EyeOff size={17} /> : <Eye size={17} />}</button></div>{hint && <p className="mt-1 text-xs text-muted">{hint}</p>}</div>
}

export function Textarea({ label, hint, className, ...props }: TextareaHTMLAttributes<HTMLTextAreaElement> & { label?: string; hint?: string }) {
  return <div className="w-full"><label className="label">{label}</label><textarea className={cn('input min-h-[110px] resize-y', className)} {...props} />{hint && <p className="mt-1 text-xs text-muted">{hint}</p>}</div>
}

export function Select({ label, className, children, ...props }: SelectHTMLAttributes<HTMLSelectElement> & { label?: string }) {
  return <div className="w-full"><label className="label">{label}</label><select className={cn('input', className)} {...props}>{children}</select></div>
}

export function Modal({ open, onClose, title, children, size = 'md' }: { open: boolean; onClose: () => void; title: string; children: ReactNode; size?: 'sm' | 'md' | 'lg' }) {
  useEffect(() => {
    const handler = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', handler)
    return () => window.removeEventListener('keydown', handler)
  }, [onClose])
  const widths = { sm: 'max-w-md', md: 'max-w-xl', lg: 'max-w-3xl' }
  if (typeof document === 'undefined') return null
  return createPortal(
    <AnimatePresence>
      {open && (
        <motion.div className="fixed inset-0 z-[100] flex items-end justify-center bg-charcoal/50 p-0 backdrop-blur-sm sm:items-center sm:p-4" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onMouseDown={onClose}>
          <motion.div className={cn('surface modal-sheet max-h-[92dvh] w-full overflow-y-auto rounded-t-3xl border border-app p-6 shadow-lift sm:rounded-3xl', widths[size])} initial={{ y: 30, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: 20, opacity: 0 }} onMouseDown={(e) => e.stopPropagation()}>
            <div className="mb-5 flex items-center justify-between gap-4"><h3 className="font-display text-lg font-bold">{title}</h3><button className="rounded-lg p-1.5 hover:bg-[var(--muted)]/10" onClick={onClose} aria-label="Close"><X size={18} /></button></div>
            {children}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>, document.body,
  )
}

export function StatusPill({ status }: { status: string }) {
  const map: Record<string, 'sage' | 'lavender' | 'amber' | 'blush' | 'rose' | 'gray'> = {
    open: 'sage', verified: 'sage', active: 'sage', completed: 'sage', accepted: 'sage', approved: 'sage',
    proposal_received: 'lavender', in_progress: 'lavender', shortlisted: 'lavender', submitted: 'lavender',
    pending: 'amber', revision_requested: 'amber', suspended: 'rose', rejected: 'rose', cancelled: 'gray',
    paused: 'gray', removed: 'gray', dismissed: 'gray', resolved: 'sage', open_report: 'rose', inactive: 'gray',
  }
  return <Badge tone={map[status] || 'gray'}><span className="h-1.5 w-1.5 rounded-full bg-current" />{statusLabel(status)}</Badge>
}

export function Rating({ value, count, size = 14 }: { value: number; count?: number; size?: number }) {
  if (!value) return <span className="text-xs text-muted">New member</span>
  return <span className="inline-flex items-center gap-1 text-xs"><Star size={size} className="fill-amber-400 text-amber-400" /><b>{value.toFixed(1)}</b>{count !== undefined && <span className="text-muted">({count})</span>}</span>
}

export function Progress({ value, className }: { value: number; className?: string }) {
  return <div className={cn('h-2 w-full overflow-hidden rounded-full bg-[var(--muted)]/15', className)}><div className="h-full rounded-full bg-violet transition-all" style={{ width: `${Math.min(100, Math.max(0, value))}%` }} /></div>
}

export function EmptyState({ icon, title, description, action }: { icon: ReactNode; title: string; description: string; action?: ReactNode }) {
  return <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-app px-6 py-14 text-center"><div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-lavender/15 text-violet">{icon}</div><h3 className="font-display text-lg font-bold">{title}</h3><p className="mt-1 max-w-sm text-sm text-muted">{description}</p>{action && <div className="mt-5">{action}</div>}</div>
}

export function Tabs({ tabs, active, onChange }: { tabs: { id: string; label: string; count?: number }[]; active: string; onChange: (id: string) => void }) {
  return <div className="flex gap-1 overflow-x-auto border-b border-app">{tabs.map((t) => <button key={t.id} onClick={() => onChange(t.id)} className={cn('relative whitespace-nowrap px-4 py-3 text-sm font-medium transition', active === t.id ? 'text-violet' : 'text-muted hover:text-[var(--text)]')}>{t.label}{t.count !== undefined && <span className="ml-1.5 rounded-full bg-[var(--muted)]/10 px-1.5 py-0.5 text-[10px]">{t.count}</span>}{active === t.id && <motion.span layoutId="tab-underline" className="absolute inset-x-2 bottom-0 h-0.5 rounded-full bg-violet" />}</button>)}</div>
}

export function Alert({ tone = 'info', children }: { tone?: 'info' | 'success' | 'warning' | 'error'; children: ReactNode }) {
  const tones = {
    info: 'bg-lavender/12 text-violet border-lavender/30',
    success: 'bg-sage/60 text-[#3f6b52] border-sage',
    warning: 'bg-amber-50 text-amber-800 border-amber-200',
    error: 'bg-rose-50 text-rose-700 border-rose-200',
  }
  return <div className={cn('rounded-xl border px-4 py-3 text-sm', tones[tone])}>{children}</div>
}

export function Checkbox({ checked, onChange, label }: { checked: boolean; onChange: (v: boolean) => void; label: string }) {
  return <button type="button" onClick={() => onChange(!checked)} className="inline-flex items-center gap-2 text-left text-sm"><span className={cn('flex h-5 w-5 shrink-0 items-center justify-center rounded-md border transition', checked ? 'border-violet bg-violet text-white' : 'border-app')}>{checked && <Check size={13} strokeWidth={3} />}</span>{label}</button>
}

export function SectionHeading({ eyebrow, title, subtitle, action }: { eyebrow?: string; title: string; subtitle?: string; action?: ReactNode }) {
  return <div className="mb-6 flex flex-wrap items-end justify-between gap-4"><div><span className="mb-2 block text-xs font-bold uppercase tracking-[0.2em] text-violet">{eyebrow}</span><h2 className="section-title">{title}</h2>{subtitle && <p className="mt-2 max-w-2xl text-sm text-muted">{subtitle}</p>}</div>{action}</div>
}
