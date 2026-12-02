import { useEffect, useMemo, useRef, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import {
  Send, Paperclip, MessageSquare, Bell, CheckCheck, Search, Plus, ShieldCheck,
  Moon, Sun, LogOut, RotateCcw, Info, Settings as SettingsIcon, Building2, UserRound,
} from 'lucide-react'
import { useApp } from '../../context/AppContext'
import { Alert, Avatar, Button, Card, EmptyState, Input, Modal, StatusPill } from '../../components/ui'
import { PageHeader } from '../../components/shared'
import { timeAgo, uid } from '../../lib/utils'

export function Messages() {
  const { currentUser, data, sendMessage, startConversation } = useApp()
  const [params, setParams] = useSearchParams()
  const [body, setBody] = useState('')
  const [attachment, setAttachment] = useState('')
  const [newOpen, setNewOpen] = useState(false)
  const [search, setSearch] = useState('')
  const bottomRef = useRef<HTMLDivElement>(null)
  const conversations = data.conversations.filter((c) => currentUser && c.memberIds.includes(currentUser.id) && c.campusId === currentUser.campusId)
  const activeId = params.get('c') || conversations[0]?.id
  const active = conversations.find((c) => c.id === activeId)
  const messages = active ? data.messages.filter((m) => m.conversationId === active.id) : []
  useEffect(() => { bottomRef.current?.scrollIntoView({ behavior: 'smooth' }) }, [messages.length])
  const otherName = (memberIds: string[]) => memberIds.filter((id) => id !== currentUser?.id).map((id) => data.users.find((u) => u.id === id)?.fullName).join(', ') || 'You'
  const filtered = useMemo(() => conversations.filter((c) => otherName(c.memberIds).toLowerCase().includes(search.toLowerCase())), [conversations, search, data.users, currentUser])

  const submit = (e: React.FormEvent) => {
    e.preventDefault()
    if (active && body.trim()) { sendMessage(active.id, body.trim(), attachment || undefined); setBody(''); setAttachment('') }
  }
  const start = (otherId: string) => { const id = startConversation(otherId); if (id) { setParams({ c: id }); setNewOpen(false) } }

  if (!currentUser) return null
  return <div className="mx-auto max-w-6xl"><PageHeader eyebrow="Collaboration" title="Messages" subtitle="Project-specific conversations with verified campus members." actions={<Button onClick={() => setNewOpen(true)}><Plus size={15} /> New conversation</Button>} />
    <Card className="overflow-hidden"><div className="grid min-h-[560px] md:grid-cols-[300px_1fr]">
      <div className="border-b border-app md:border-b-0 md:border-r"><div className="border-b border-app p-3"><div className="flex items-center gap-2 rounded-xl border border-app px-3"><Search size={15} className="text-muted" /><input value={search} onChange={(e) => setSearch(e.target.value)} className="w-full bg-transparent py-2 text-sm outline-none placeholder:text-muted" placeholder="Search conversations" /></div></div><div className="max-h-[520px] overflow-y-auto p-2">{filtered.length ? filtered.map((c) => { const last = [...data.messages].filter((m) => m.conversationId === c.id).pop(); return <button key={c.id} onClick={() => setParams({ c: c.id })} className={`mb-1 flex w-full items-start gap-3 rounded-xl p-3 text-left transition ${c.id === activeId ? 'bg-lavender/18' : 'hover:bg-[var(--muted)]/8'}`}><Avatar name={otherName(c.memberIds)} size={38} /><div className="min-w-0 flex-1"><div className="truncate text-sm font-semibold">{otherName(c.memberIds)}</div><div className="truncate text-xs text-muted">{last?.body || 'No messages yet'}</div></div>{last && <span className="text-[10px] text-muted">{timeAgo(last.sentAt)}</span>}</button> }) : <p className="p-4 text-center text-sm text-muted">No conversations.</p>}</div></div>
      <div className="flex flex-col">{active ? <><div className="flex items-center gap-3 border-b border-app p-4"><Avatar name={otherName(active.memberIds)} size={40} /><div className="min-w-0 flex-1"><div className="font-display font-bold">{otherName(active.memberIds)}</div><div className="text-[11px] text-muted">{active.projectId ? <Link to={`/projects/${active.projectId}`} className="text-violet">Related project ↗</Link> : 'Campus conversation'}</div></div></div>
        <div className="flex-1 space-y-4 overflow-y-auto bg-[var(--bg)] p-4">{messages.length ? messages.map((m) => { const mine = m.senderId === currentUser.id; return <div key={m.id} className={`flex ${mine ? 'justify-end' : 'justify-start'}`}><div className={`max-w-[75%] rounded-2xl px-4 py-2.5 text-sm ${mine ? 'rounded-br-md bg-violet text-white' : 'surface rounded-bl-md border border-app'}`}><div className="whitespace-pre-line">{m.body}</div>{m.attachmentName && <div className={`mt-2 inline-flex items-center gap-1 rounded-lg px-2 py-1 text-[11px] ${mine ? 'bg-white/20' : 'bg-lavender/15 text-violet'}`}><Paperclip size={11} /> {m.attachmentName}</div>}<div className={`mt-1 text-[10px] ${mine ? 'text-white/60' : 'text-muted'}`}>{timeAgo(m.sentAt)}</div></div></div> }) : <div className="flex h-full items-center justify-center text-sm text-muted">Start the conversation by sending a message.</div>}<div ref={bottomRef} /></div>
        <form onSubmit={submit} className="border-t border-app p-3"><div className="flex items-end gap-2"><div className="flex-1"><textarea value={body} onChange={(e) => setBody(e.target.value)} rows={2} className="input resize-none" placeholder="Write a message…" onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); submit(e as unknown as React.FormEvent) } }} /></div><Button type="submit" className="!px-3"><Send size={16} /></Button></div><div className="mt-2 flex items-center gap-2"><input value={attachment} onChange={(e) => setAttachment(e.target.value)} className="input !w-auto !py-1 !text-xs" placeholder="Attachment name (optional)" /><span className="text-[10px] text-muted">Demo mode records file names only</span></div></form>
      </> : <div className="flex h-full items-center justify-center"><EmptyState icon={<MessageSquare size={24} />} title="No conversation selected" description="Choose a conversation or start a new one." /></div>}</div>
    </div></Card>
    <Modal open={newOpen} onClose={() => setNewOpen(false)} title="Start a conversation"><div className="max-h-80 space-y-2 overflow-y-auto">{data.users.filter((u) => u.id !== currentUser.id && u.campusId === currentUser.campusId && u.verification === 'verified').map((u) => <button key={u.id} onClick={() => start(u.id)} className="flex w-full items-center gap-3 rounded-xl border border-app p-3 text-left hover:border-violet/40"><Avatar name={u.fullName} src={u.avatar} size={36} /><div><div className="text-sm font-semibold">{u.fullName}</div><div className="text-xs text-muted">{u.designation || u.department}</div></div><Plus size={15} className="ml-auto text-violet" /></button>)}</div></Modal>
  </div>
}

export function Notifications() {
  const { currentUser, data, markNotificationsRead } = useApp()
  const [filter, setFilter] = useState<'all' | 'unread'>('all')
  const notes = data.notifications.filter((n) => n.userId === currentUser?.id && (filter === 'all' || !n.read))
  return <div className="mx-auto max-w-4xl"><PageHeader eyebrow="Stay updated" title="Notifications" subtitle="Proposal updates, messages and campus activity." actions={notes.some((n) => !n.read) && <Button variant="ghost" onClick={() => currentUser && markNotificationsRead(currentUser.id)}><CheckCheck size={15} /> Mark all read</Button>} />
    <div className="mb-4 flex gap-2">{(['all', 'unread'] as const).map((f) => <button key={f} onClick={() => setFilter(f)} className={`rounded-xl px-4 py-2 text-sm font-semibold capitalize ${filter === f ? 'bg-violet text-white' : 'surface border border-app text-muted'}`}>{f}</button>)}</div>
    {notes.length ? <div className="space-y-2">{notes.map((n) => <Card key={n.id} className={`flex items-start gap-4 p-4 ${!n.read ? 'border-violet/25 bg-lavender/8' : ''}`}><span className={`mt-1.5 h-2.5 w-2.5 shrink-0 rounded-full ${n.read ? 'bg-[var(--muted)]/30' : n.type === 'success' ? 'bg-emerald-500' : n.type === 'warning' ? 'bg-amber-500' : 'bg-violet'}`} /><div className="min-w-0 flex-1"><div className="text-sm font-bold">{n.title}</div><div className="mt-0.5 text-sm text-muted">{n.body}</div><div className="mt-1 text-[11px] text-muted">{timeAgo(n.createdAt)}</div></div>{n.link && <Link to={n.link} className="btn-ghost !py-1.5 !text-xs">Open</Link>}</Card>)}</div> : <EmptyState icon={<Bell size={24} />} title="You're all caught up" description="New updates from your campus will appear here." />}
  </div>
}

export function Settings() {
  const { currentUser, currentCampus, theme, toggleTheme, logout, resetDemo } = useApp()
  if (!currentUser) return null
  return <div className="mx-auto max-w-4xl"><PageHeader eyebrow="Preferences" title="Account settings" subtitle="Manage your account and workspace preferences." />
    <div className="space-y-5">
      <Card className="p-6"><h2 className="font-display text-lg font-bold">Account</h2><div className="mt-4 grid gap-4 sm:grid-cols-2"><div><div className="text-[11px] text-muted">Full name</div><div className="text-sm font-semibold">{currentUser.fullName}</div></div><div><div className="text-[11px] text-muted">Email</div><div className="text-sm font-semibold">{currentUser.email}</div></div><div><div className="text-[11px] text-muted">Role</div><div className="text-sm font-semibold capitalize">{currentUser.role.replace('_', ' ')}</div></div><div><div className="text-[11px] text-muted">Verification</div><div className="mt-1"><StatusPill status={currentUser.verification} /></div></div></div><div className="mt-4 flex gap-2"><Link to="/app/edit-profile" className="btn-ghost !py-2"><UserRound size={15} /> Edit profile</Link><Link to="/app/profile" className="btn-ghost !py-2"><ShieldCheck size={15} /> View verification</Link></div></Card>
      <Card className="p-6"><h2 className="font-display text-lg font-bold">Campus</h2><div className="mt-4 flex items-center gap-3"><span className="flex h-11 w-11 items-center justify-center rounded-xl bg-lavender/18 text-violet"><Building2 size={20} /></span><div><div className="text-sm font-bold">{currentCampus?.name}</div><div className="text-xs text-muted">{currentCampus?.location} · {currentCampus?.emailDomain}</div></div></div><p className="mt-4 text-xs text-muted">Campus switching is managed by platform administrators. Each campus has isolated users, projects, services and conversations.</p></Card>
      <Card className="p-6"><h2 className="font-display text-lg font-bold">Appearance</h2><div className="mt-4 flex items-center justify-between"><div><div className="text-sm font-semibold">{theme === 'light' ? 'Light theme' : 'Dark theme'}</div><div className="text-xs text-muted">Switch between the warm ivory and dark workspace palettes.</div></div><Button variant="ghost" onClick={toggleTheme}>{theme === 'light' ? <Moon size={15} /> : <Sun size={15} />} Switch</Button></div></Card>
      <Card className="p-6"><h2 className="font-display text-lg font-bold">Demo data</h2><p className="mt-1 text-xs text-muted">This build runs with realistic sample data stored in your browser. Reset restores the original dataset and signs you out.</p><Button variant="ghost" className="mt-4 !text-rose-600" onClick={() => { if (window.confirm('Reset all demo data? Your local changes will be lost.')) { resetDemo(); window.location.href = '/' } }}><RotateCcw size={15} /> Reset demo data</Button></Card>
      <Card className="p-6"><h2 className="font-display text-lg font-bold">Security note</h2><div className="mt-2 flex items-start gap-2 text-xs text-muted"><Info size={15} className="mt-0.5 shrink-0 text-violet" /><span>Password changes, email verification links and session revocation are handled by Supabase Auth when live credentials are configured. In demo mode no real credentials leave your browser.</span></div><Button variant="ghost" className="mt-4 !text-rose-600" onClick={() => { logout(); window.location.href = '/' }}><LogOut size={15} /> Sign out</Button></Card>
    </div>
  </div>
}
