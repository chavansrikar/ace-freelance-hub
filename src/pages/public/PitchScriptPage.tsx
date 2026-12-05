import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, NotebookPen, Printer, Copy, Play } from 'lucide-react'
import { Badge, Button, Card } from '../../components/ui'
import { PageHeader } from '../../components/shared'
import { pitchScripts } from '../../data/pitchScript'

export default function PitchScriptPage() {
  const [copied, setCopied] = useState(false)
  const total = pitchScripts.reduce((n, s) => n + s.seconds, 0)
  const copyAll = () => {
    const text = pitchScripts.map((s, i) => `SLIDE ${i + 1} — ${s.title} (~${s.seconds}s)\n${s.lines.map((l) => `• ${l}`).join('\n')}\nSay next: ${s.transition}\n`).join('\n')
    navigator.clipboard?.writeText(text)
    setCopied(true)
  }
  return <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6 sm:py-14">
    <PageHeader eyebrow="Presenter kit" title="Two-minute pitch script" subtitle={`A line-by-line script for all ${pitchScripts.length} slides (~${Math.round(total / 60)} minutes). Use it in presentation mode or read it here.`} actions={<div className="flex flex-wrap gap-2"><Button variant="ghost" onClick={() => window.print()}><Printer size={15} /> Print</Button><Button onClick={copyAll}><Copy size={15} /> {copied ? 'Copied' : 'Copy all'}</Button></div>} />
    <div className="no-print mb-6 flex flex-wrap gap-2 rounded-2xl border border-app bg-lavender/10 p-4 text-sm"><Badge tone="lavender"><Play size={11} /> Presenting?</Badge><span className="text-muted">Open the deck and click <b>Speaker notes</b> to see this script beside each slide.</span><Link to="/overview" className="ml-auto inline-flex items-center gap-1 text-xs font-semibold text-violet">Open deck <ArrowRight size={13} /></Link></div>
    <div className="space-y-4">{pitchScripts.map((s, i) => <Card key={s.id} className="p-5"><div className="flex flex-wrap items-center justify-between gap-2"><div className="flex items-center gap-2"><span className="flex h-8 w-8 items-center justify-center rounded-lg bg-violet text-xs font-extrabold text-white">{i + 1}</span><div><div className="text-[10px] font-bold uppercase tracking-[0.18em] text-violet">{s.kicker} · ~{s.seconds}s</div><h2 className="font-display font-bold">{s.title}</h2></div></div><NotebookPen size={16} className="text-muted" /></div>
      <div className="mt-3 space-y-2">{s.lines.map((line) => <p key={line} className="flex gap-2 text-sm leading-relaxed text-muted"><span className="text-violet">•</span>{line}</p>)}</div>
      <p className="mt-3 rounded-xl bg-lavender/10 px-3 py-2 text-xs text-violet"><b>Say next:</b> {s.transition}</p>
    </Card>)}</div>
    <Card className="mt-8 p-6 text-center"><h2 className="font-display text-xl font-bold">Ready to present?</h2><p className="mt-1 text-sm text-muted">Presentation mode auto-advances through all slides in about two minutes. Pause any time to expand on a point.</p><div className="mt-4 flex flex-wrap justify-center gap-2"><Link to="/overview" className="btn-primary">Open the deck <ArrowRight size={15} /></Link><Link to="/impact" className="btn-ghost">Impact one-pager</Link></div></Card>
  </div>
}
