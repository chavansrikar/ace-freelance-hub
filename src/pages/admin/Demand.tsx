import { useMemo, useState } from 'react'
import {
  Search, TrendingUp, Users, Layers3, HelpCircle, Flame, ArrowRight, Filter,
  Eye, Check, Ban, Plus, Globe2, Building2, Clock, ShieldCheck,
} from 'lucide-react'
import { useApp } from '../../context/AppContext'
import { Alert, Badge, Button, Card, EmptyState, Input, Modal, Progress, Select, StatusPill, Textarea } from '../../components/ui'
import { MiniStat, PageHeader, StatCard } from '../../components/shared'
import { formatDate, timeAgo, uid } from '../../lib/utils'
import { inRange, trend } from '../../lib/demand'
import type { SearchDemandEvent } from '../../types'
import { useAdminScope } from './V11'

type Detail = { kind: 'role' | 'cluster'; value: string }

export default function DemandIntelligence() {
  const app = useApp()
  const scope = useAdminScope()
  const { data, currentUser, reviewDemandEvent, updateDemandCluster, addDemandCluster, audit } = app
  const { isOwner, isState } = scope
  const [days, setDays] = useState(30)
  const [type, setType] = useState('')
  const [clusterFilter, setClusterFilter] = useState('')
  const [detail, setDetail] = useState<Detail | null>(null)
  const [note, setNote] = useState('')
  const [newCluster, setNewCluster] = useState('')

  // Strict scope: owner sees everything, state admin only events explicitly scoped to their state.
  const scoped = useMemo(() => data.demandEvents.filter((e) => {
    if (isState && e.stateId !== currentUser?.stateId) return false
    return true
  }), [data.demandEvents, isState, currentUser])

  const filtered = scoped.filter((e) => inRange(e.createdAt, days) && (!type || e.searchType === type) && (!clusterFilter || e.clusterId === clusterFilter))
  const uniqueRequesters = new Set(filtered.map((e) => e.requesterRef)).size
  const roles = new Set(filtered.map((e) => e.classifiedRole).filter(Boolean)).size
  const unclassified = filtered.filter((e) => e.classificationStatus === 'unclassified')
  const byRole = Object.entries(filtered.reduce<Record<string, number>>((m, e) => { const k = e.classifiedRole || e.originalQuery; m[k] = (m[k] || 0) + 1; return m }, {})).sort((a, b) => b[1] - a[1])
  const byCluster = data.demandClusters.map((c) => ({ c, count: filtered.filter((e) => e.clusterId === c.id).length })).filter((x) => x.count > 0).sort((a, b) => b.count - a.count)
  const unnamed = filtered.filter((e) => !e.clusterId).length
  const topRole = byRole[0]?.[0] || '—'
  const topCluster = byCluster[0]?.c.name || '—'
  const growth = data.demandClusters.map((c) => ({ c, ...trend(scoped.filter((e) => e.clusterId === c.id), days || 30) })).sort((a, b) => b.change - a.change)[0]
  const daily = useMemo(() => {
    const span = days || 30
    return Array.from({ length: 7 }, (_, i) => {
      const start = Date.now() - (6 - i) * (span / 7) * 86400000
      const end = start + (span / 7) * 86400000
      return filtered.filter((e) => { const t = new Date(e.createdAt).getTime(); return t >= start && t < end }).length
    })
  }, [filtered, days])
  const maxDaily = Math.max(1, ...daily)
  const points = daily.map((v, i) => `${(i / 6) * 100},${40 - (v / maxDaily) * 34}`).join(' ')

  const detailEvents = detail ? filtered.filter((e) => detail.kind === 'role' ? (e.classifiedRole || e.originalQuery) === detail.value : e.clusterId === detail.value) : []
  const detailCluster = data.demandClusters.find((c) => c.id === detail?.value)

  const review = (e: SearchDemandEvent, status: 'classified' | 'irrelevant') => {
    const cluster = data.demandClusters.find((c) => c.keywords.some((k) => e.originalQuery.toLowerCase().includes(k)))
    reviewDemandEvent(e.id, status, cluster?.id, note || undefined)
    setNote('')
  }
  const applySuggestion = (e: SearchDemandEvent) => {
    const cluster = data.demandClusters.find((c) => c.keywords.some((k) => e.originalQuery.toLowerCase().includes(k)))
    if (!cluster) return
    updateDemandCluster(cluster.id, { keywords: [...new Set([...cluster.keywords, e.originalQuery.toLowerCase()])] })
    reviewDemandEvent(e.id, 'classified', cluster.id, 'Applied synonym from unclassified demand')
    setNote('')
  }

  return <div><PageHeader eyebrow={isOwner ? 'Level 1 · Platform Owner' : 'Level 2 · State Admin'} title="Demand Intelligence" subtitle="Understand what users are looking for, identify missing talent, and discover emerging skill opportunities across the platform." actions={<Badge tone="sage"><ShieldCheck size={11} /> {isOwner ? 'All states' : data.states.find((s) => s.id === currentUser?.stateId)?.name || 'Your state'}</Badge>} />
    <div className="mb-4"><Alert tone="info">Demand is recorded only from successfully executed searches that returned <b>zero</b> results. These are search-interest signals, not confirmed customers, projects or bookings.</Alert></div>
    <Card className="mb-5 p-4"><div className="grid gap-3 sm:grid-cols-3"><Select label="Period" value={String(days)} onChange={(e) => setDays(Number(e.target.value))}><option value="7">Last 7 days</option><option value="30">Last 30 days</option><option value="90">Last 90 days</option><option value="0">All time</option></Select><Select label="Search type" value={type} onChange={(e) => setType(e.target.value)}><option value="">All search types</option>{['freelancer', 'skill', 'service', 'project'].map((t) => <option key={t} value={t}>{t}</option>)}</Select><Select label="Skill cluster" value={clusterFilter} onChange={(e) => setClusterFilter(e.target.value)}><option value="">All clusters</option>{data.demandClusters.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</Select></div></Card>

    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
      <StatCard icon={<Search size={19} />} label="Total unmet searches" value={filtered.length} />
      <StatCard icon={<Users size={19} />} label="Unique demanders" value={uniqueRequesters} tone="sage" />
      <StatCard icon={<Layers3 size={19} />} label="Distinct roles in demand" value={roles} tone="blush" />
      <StatCard icon={<HelpCircle size={19} />} label="Unclassified queries" value={unclassified.length} />
      <StatCard icon={<Flame size={19} />} label="Most requested skill" value={topRole} />
      <StatCard icon={<TrendingUp size={19} />} label="Fastest growing cluster" value={growth?.c.name || '—'} tone="sage" />
      <StatCard icon={<Clock size={19} />} label="Last signal" value={filtered[0] ? timeAgo(filtered[0].createdAt) : '—'} />
      <StatCard icon={<Building2 size={19} />} label="Campus-attributed signals" value={filtered.filter((e) => e.campusId).length} tone="blush" />
    </div>

    {!filtered.length ? <div className="mt-6"><EmptyState icon={<Search size={24} />} title="No demand signals yet" description="Unmet searches appear here after a real search returns zero results. No placeholder data is shown." action={<Button onClick={() => { window.location.href = '/freelancers' }}>Explore freelancers</Button>} /></div> : <>
      <div className="mt-6 grid gap-6 lg:grid-cols-3">
        <Card className="p-5 lg:col-span-2"><h2 className="font-display text-lg font-bold">Top requested roles</h2><div className="mt-4 space-y-3">{byRole.slice(0, 10).map(([role, count]) => <button key={role} onClick={() => setDetail({ kind: 'role', value: role })} className="block w-full text-left"><div className="flex justify-between text-xs"><span className="font-semibold">{role}</span><span className="text-muted">{count}</span></div><Progress value={(count / byRole[0][1]) * 100} className="mt-1.5 h-2" /></button>)}</div></Card>
        <Card className="p-5"><h2 className="font-display text-lg font-bold">Demand by cluster</h2><div className="mt-5 flex items-center gap-5"><div className="h-32 w-32 shrink-0 rounded-full" style={{ background: `conic-gradient(${byCluster.map((x, i) => `${x.c.color} ${i * (100 / byCluster.length)}% ${(i + 1) * (100 / byCluster.length)}%`).join(',')})` }}><div className="flex h-full w-full items-center justify-center"><div className="flex h-16 w-16 items-center justify-center rounded-full surface font-display text-lg font-bold">{filtered.length}</div></div></div><div className="space-y-1.5">{byCluster.map((x) => <button key={x.c.id} onClick={() => setDetail({ kind: 'cluster', value: x.c.id })} className="flex w-full items-center gap-2 text-[11px] hover:text-violet"><span className="h-2 w-2 rounded-full" style={{ background: x.c.color }} /><span className="flex-1 text-left">{x.c.name}</span><b>{x.count}</b></button>)}</div></div>{unnamed > 0 && <p className="mt-3 text-xs text-amber-600">{unnamed} unclassified signal(s)</p>}</Card>
      </div>

      <Card className="mt-6 p-5"><h2 className="font-display text-lg font-bold">Search interest over time</h2><svg viewBox="0 0 100 44" className="mt-4 h-32 w-full"><polyline points={points} fill="none" stroke="#7965C1" strokeWidth="1.5" vectorEffect="non-scaling-stroke" />{daily.map((v, i) => <circle key={i} cx={(i / 6) * 100} cy={40 - (v / maxDaily) * 34} r="1.4" fill="#7965C1" />)}</svg><div className="flex justify-between text-[10px] text-muted"><span>{days ? `${days}d ago` : 'Start'}</span><span>Today</span></div></Card>

      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <Card className="overflow-x-auto p-5"><h2 className="font-display text-lg font-bold">Most requested roles</h2><table className="mt-4 w-full min-w-[520px] text-sm"><thead className="border-b border-app text-left text-[11px] uppercase text-muted"><tr><th className="py-2">Role / skill</th><th>Cluster</th><th>Searches</th><th>Requesters</th><th>Last</th></tr></thead><tbody>{byRole.slice(0, 12).map(([role, count]) => { const events = filtered.filter((e) => (e.classifiedRole || e.originalQuery) === role); const t = trend(events, days || 30); return <tr key={role} className="border-b border-app last:border-0"><td className="py-2 font-semibold">{role}</td><td className="text-xs text-muted">{data.demandClusters.find((c) => c.id === events[0]?.clusterId)?.name || 'Unclassified'}</td><td>{count}</td><td>{new Set(events.map((e) => e.requesterRef)).size}</td><td className="text-xs text-muted">{t.pct !== null ? `${t.pct > 0 ? '+' : ''}${t.pct}%` : 'new'}</td></tr> })}</tbody></table></Card>
        <Card className="p-5"><h2 className="font-display text-lg font-bold">{isOwner ? 'State-wise demand' : 'Campus-wise demand'}</h2><div className="mt-4 space-y-2">{(isOwner ? data.states.map((s) => ({ name: s.name, count: filtered.filter((e) => e.stateId === s.id).length })) : data.campuses.filter((c) => c.stateId === currentUser?.stateId).map((c) => ({ name: c.name, count: filtered.filter((e) => e.campusId === c.id).length }))).filter((x) => x.count > 0).sort((a, b) => b.count - a.count).map((x) => <div key={x.name} className="flex items-center justify-between rounded-xl border border-app p-3 text-sm"><span className="font-medium">{x.name}</span><Badge tone="lavender">{x.count}</Badge></div>)}</div><p className="mt-3 text-[11px] text-muted">Only scopes explicitly recorded with the search are shown. Unknown geography stays unassigned.</p></Card>
      </div>

      <Card className="mt-6 p-5"><div className="flex flex-wrap items-center justify-between gap-3"><div><h2 className="font-display text-lg font-bold">Unclassified demand</h2><p className="text-xs text-muted">Review ambiguous phrases. Classifications are audited.</p></div><Badge tone={unclassified.length ? 'amber' : 'sage'}>{unclassified.length} pending</Badge></div>
        {unclassified.length ? <div className="mt-4 space-y-3">{unclassified.slice(0, 8).map((e) => <div key={e.id} className="rounded-xl border border-app p-4"><div className="flex flex-wrap items-center justify-between gap-2"><div><div className="font-semibold">{e.originalQuery}</div><div className="text-[11px] text-muted">{e.searchType} · {timeAgo(e.createdAt)} · {e.stateId ? data.states.find((s) => s.id === e.stateId)?.name : 'Unassigned location'}</div></div><Badge tone="gray">confidence {e.classificationConfidence}</Badge></div><div className="mt-3 flex flex-wrap gap-2">{isOwner ? <><Button size="sm" variant="soft" disabled={!data.demandClusters.some((c) => c.keywords.some((k) => e.originalQuery.toLowerCase().includes(k)))} onClick={() => applySuggestion(e)}><Check size={13} /> Apply mapping</Button><Button size="sm" onClick={() => review(e, 'classified')}><Check size={13} /> Classify</Button></> : <Button size="sm" variant="soft" onClick={() => audit({ actorId: currentUser?.id || 'system', actorRole: currentUser?.role || 'state_admin', stateId: currentUser?.stateId, action: 'Suggested demand classification', targetType: 'search_demand_event', targetId: e.id, outcome: 'success', reason: note || e.originalQuery })}><Plus size={13} /> Suggest mapping</Button>}<Button size="sm" variant="ghost" onClick={() => review(e, 'irrelevant')}><Ban size={13} /> Irrelevant</Button></div></div>)}<div className="mt-3"><Textarea label="Review note (recorded in audit)" value={note} onChange={(ev) => setNote(ev.target.value)} rows={2} /></div></div> : <p className="mt-3 text-sm text-muted">Nothing to review — all recorded searches were classified.</p>}
      </Card>

      {isOwner && <Card className="mt-6 p-5"><h2 className="font-display text-lg font-bold">Demand taxonomy</h2><p className="text-xs text-muted">Owner-only: add clusters and keywords as new roles emerge.</p><div className="mt-4 space-y-2">{data.demandClusters.map((c) => <div key={c.id} className="flex flex-wrap items-center gap-3 rounded-xl border border-app p-3"><span className="h-3 w-3 rounded-full" style={{ background: c.color }} /><span className="flex-1 text-sm font-semibold">{c.name}</span><span className="text-xs text-muted">{c.keywords.length} keywords</span><Button size="sm" variant="ghost" onClick={() => updateDemandCluster(c.id, { active: !c.active })}>{c.active ? 'Deactivate' : 'Activate'}</Button></div>)}</div><div className="mt-4 flex flex-wrap gap-2"><Input value={newCluster} onChange={(e) => setNewCluster(e.target.value)} placeholder="New cluster name" className="!w-64" /><Button onClick={() => { if (newCluster.trim()) { addDemandCluster({ id: uid('dc'), name: newCluster.trim(), description: '', color: '#A99BEA', keywords: [], roles: [], active: true }); setNewCluster('') } }}><Plus size={14} /> Add cluster</Button></div></Card>}
    </>}

    <Modal open={!!detail} onClose={() => setDetail(null)} title={detail?.kind === 'cluster' ? detailCluster?.name || 'Cluster detail' : detail?.value || 'Role detail'} size="lg">{detail && <div><div className="flex flex-wrap gap-2"><Badge tone="lavender">{detail.kind}</Badge><Badge tone="sage">{detailEvents.length} searches</Badge><Badge tone="gray">{new Set(detailEvents.map((e) => e.requesterRef)).size} requesters</Badge></div>
      <div className="mt-4"><div className="text-sm font-bold">Search phrases (sanitized)</div><div className="mt-2 flex flex-wrap gap-1">{[...new Set(detailEvents.map((e) => e.originalQuery))].slice(0, 20).map((q) => <Badge key={q} tone="gray">{q}</Badge>)}{!detailEvents.length && <span className="text-sm text-muted">No phrases in this period.</span>}</div></div>
      <div className="mt-4 grid gap-3 sm:grid-cols-3">{[
        ['Total attempts', detailEvents.length],
        ['Distinct requesters', new Set(detailEvents.map((e) => e.requesterRef)).size],
        ['Last searched', detailEvents[0] ? formatDate(detailEvents[0].createdAt) : '—'],
      ].map(([l, v]) => <div key={String(l)} className="rounded-xl border border-app p-3 text-center"><div className="font-display text-xl font-bold text-violet">{v}</div><div className="text-[10px] text-muted">{l}</div></div>)}</div>
      <div className="mt-4"><div className="text-sm font-bold">Search types</div><div className="mt-2 flex flex-wrap gap-1">{[...new Set(detailEvents.map((e) => e.searchType))].map((t) => <Badge key={t} tone="lavender">{t}</Badge>)}</div></div>
      {isOwner && <div className="mt-4"><div className="text-sm font-bold">State distribution</div><div className="mt-2 flex flex-wrap gap-1">{[...new Set(detailEvents.map((e) => e.stateId).filter(Boolean))].map((s) => <Badge key={String(s)} tone="sage">{data.states.find((x) => x.id === s)?.name || 'Unknown'}</Badge>)}</div></div>}
      <p className="mt-4 text-xs text-muted">Requester identities, emails and private activity are never shown here.</p>
    </div>}</Modal>
  </div>
}
