import { useState, type ReactNode } from 'react'
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import {
  Menu, X, Bell, Search, ChevronDown, LogOut, Settings, User as UserIcon, Sun, Moon,
  LayoutDashboard, BriefcaseBusiness, Users, Sparkles, Files, MessageSquare,
  ShieldCheck, Building2, SlidersHorizontal, Flag, ChartNoAxesCombined, Bookmark,
  Plus, GraduationCap, Home, PanelLeftClose, ClipboardCheck, Mail, History, Layers, Presentation, HelpCircle, TrendingUp,
} from 'lucide-react'
import { useApp } from '../../context/AppContext'
import InstallPrompt from '../shared/InstallPrompt'
import { Avatar, Badge } from '../ui'
import { cn } from '../../lib/utils'
import { PLATFORM_NAME } from '../../lib/constants'
import type { Role } from '../../types'

export function Logo({ light = false, compact = false, responsive = false }: { light?: boolean; compact?: boolean; responsive?: boolean }) {
  return <Link to="/" className="flex shrink-0 items-center gap-2.5 whitespace-nowrap">
    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-violet font-display text-lg font-extrabold text-white shadow-soft">A</span>
    {!compact && <span className={cn('whitespace-nowrap font-display text-[18px] font-extrabold tracking-tight', light ? 'text-white' : 'text-[var(--text)]', responsive && 'hidden sm:inline')}>{PLATFORM_NAME}</span>}
  </Link>
}

export function ThemeToggle() {
  const { theme, toggleTheme } = useApp()
  return <button onClick={toggleTheme} className="rounded-xl border border-app p-2 text-muted transition hover:text-violet" aria-label="Toggle theme">{theme === 'light' ? <Moon size={17} /> : <Sun size={17} />}</button>
}

const publicLinks = [
  { to: '/projects', label: 'Explore Projects' },
  { to: '/freelancers', label: 'Find Talent' },
  { to: '/services', label: 'Services' },
  { to: '/overview', label: 'Overview' },
  { to: '/impact', label: 'Impact' },
  { to: '/how-it-works', label: 'How it works' },
  { to: '/about', label: 'About' },
  { to: '/campus/apply', label: 'For campuses' },
]

export function PublicLayout() {
  const { currentUser, data, currentCampus } = useApp()
  const [open, setOpen] = useState(false)
  const navigate = useNavigate()
  const unread = currentUser ? data.notifications.filter((n) => n.userId === currentUser.id && !n.read).length : 0
  return <div className="min-h-screen">
    <header className="sticky top-0 z-50 border-b border-app surface/90 backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-[1400px] items-center justify-between gap-3 px-4 sm:px-6">
        <Logo responsive />
        <nav className="hidden items-center gap-4 xl:flex">{publicLinks.map((l) => <NavLink key={l.to} to={l.to} className={({ isActive }) => cn('relative shrink-0 whitespace-nowrap py-1 text-sm font-medium transition hover:text-violet', isActive ? 'text-violet' : 'text-muted')}>
          {({ isActive }) => <>{l.label}{isActive && <motion.span layoutId="public-nav-underline" className="absolute inset-x-0 -bottom-0.5 h-0.5 rounded-full bg-violet" />}</>}
        </NavLink>)}</nav>
        <div className="flex shrink-0 items-center gap-2 whitespace-nowrap">
          {currentUser && currentCampus && <span className="hidden items-center gap-1.5 rounded-full bg-sage/60 px-3 py-1.5 text-xs font-semibold text-[#3f6b52] 2xl:inline-flex"><span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />{currentCampus.name.split(' ').slice(0, 2).join(' ')}</span>}
          <ThemeToggle />
          {currentUser ? <button onClick={() => navigate('/app/dashboard')} className="btn-primary !px-3 !py-2"><Avatar name={currentUser.fullName} src={currentUser.avatar} size={26} /><span className="hidden sm:inline">Dashboard</span>{unread > 0 && <span className="rounded-full bg-white/25 px-1.5 text-[10px]">{unread}</span>}</button> : <><Link to="/login" className="btn-ghost !px-3 !py-2 hidden sm:inline-flex">Log in</Link><Link to="/register" className="btn-primary !px-3 !py-2">Join Now</Link></>}
          <button className="rounded-xl border border-app p-2 xl:hidden" onClick={() => setOpen(!open)} aria-label="Menu">{open ? <X size={18} /> : <Menu size={18} />}</button>
        </div>
      </div>
      {open && <motion.nav initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} className="overflow-hidden border-t border-app surface xl:hidden"><div className="flex flex-col p-4">{publicLinks.map((l) => <NavLink key={l.to} to={l.to} onClick={() => setOpen(false)} className="rounded-lg px-3 py-2.5 text-sm font-medium hover:bg-lavender/10">{l.label}</NavLink>)}{!currentUser && <><Link to="/login" onClick={() => setOpen(false)} className="mt-2 rounded-lg px-3 py-2.5 text-sm font-medium hover:bg-lavender/10">Log in</Link><Link to="/register" onClick={() => setOpen(false)} className="btn-primary mt-2">Join Now</Link></>}</div></motion.nav>}
    </header>
    <main><Outlet /></main>
    <footer className="mt-20 border-t border-app">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-12 sm:px-6 md:grid-cols-4">
        <div><Logo /><p className="mt-4 max-w-xs text-sm text-muted">A trusted campus marketplace where students, faculty and alumni turn great ideas into real collaborations.</p><div className="mt-4 flex items-center gap-2"><Badge tone="sage">Delhi · Hyderabad · Bengaluru</Badge></div></div>
        <div><h4 className="mb-3 text-sm font-bold">Marketplace</h4><div className="flex flex-col gap-2 text-sm text-muted"><Link to="/projects" className="hover:text-violet">Find projects</Link><Link to="/freelancers" className="hover:text-violet">Find freelancers</Link><Link to="/services" className="hover:text-violet">Browse services</Link><Link to="/faculty-quick-tasks" className="hover:text-violet">Faculty Quick Tasks</Link></div></div>
        <div><h4 className="mb-3 text-sm font-bold">Platform</h4><div className="flex flex-col gap-2 text-sm text-muted"><Link to="/how-it-works" className="hover:text-violet">How it works</Link><Link to="/demo-guide" className="hover:text-violet">Demo guide</Link><Link to="/about" className="hover:text-violet">About us</Link><Link to="/overview" className="hover:text-violet">Pitch deck / overview</Link><Link to="/pitch-script" className="hover:text-violet">Speaker script</Link><Link to="/impact" className="hover:text-violet">Impact & opportunity</Link><Link to="/register" className="hover:text-violet">Join your campus</Link><Link to="/login" className="hover:text-violet">Sign in</Link></div></div>
        <div><h4 className="mb-3 text-sm font-bold">Campus & legal</h4><div className="flex flex-col gap-2 text-sm text-muted"><Link to="/campus/apply" className="hover:text-violet">Campus Registration</Link><Link to="/contact" className="hover:text-violet">Contact</Link><Link to="/privacy" className="hover:text-violet">Privacy Policy</Link><Link to="/terms" className="hover:text-violet">Terms of Service</Link></div></div>
      </div>
      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-app py-4"><span className="text-xs text-muted">© {new Date().getFullYear()} {PLATFORM_NAME}. V1 demo build — sample data, no real payments.</span><InstallPrompt /></div>
    </footer>
  </div>
}

type NavItem = { to: string; label: string; icon: ReactNode; roles?: Role[] }

const studentNav: NavItem[] = [
  { to: '/app/dashboard', label: 'Overview', icon: <LayoutDashboard size={18} /> },
  { to: '/app/projects', label: 'Find work', icon: <BriefcaseBusiness size={18} /> },
  { to: '/app/my-proposals', label: 'My proposals', icon: <Files size={18} /> },
  { to: '/app/my-services', label: 'My services', icon: <Sparkles size={18} /> },
  { to: '/app/freelancers', label: 'Freelancers', icon: <Users size={18} /> },
  { to: '/app/services', label: 'Browse services', icon: <Sparkles size={18} /> },
]
const facultyNav: NavItem[] = [
  { to: '/app/dashboard', label: 'Overview', icon: <LayoutDashboard size={18} /> },
  { to: '/app/quick-tasks', label: 'Quick Tasks', icon: <Sparkles size={18} /> },
  { to: '/app/my-projects', label: 'My projects', icon: <BriefcaseBusiness size={18} /> },
  { to: '/app/freelancers', label: 'Find talent', icon: <Users size={18} /> },
  { to: '/app/messages', label: 'Messages', icon: <MessageSquare size={18} /> },
]
const alumniNav: NavItem[] = [
  { to: '/app/dashboard', label: 'Overview', icon: <LayoutDashboard size={18} /> },
  { to: '/app/projects', label: 'Projects', icon: <BriefcaseBusiness size={18} /> },
  { to: '/app/my-services', label: 'My services', icon: <Sparkles size={18} /> },
  { to: '/app/my-proposals', label: 'My proposals', icon: <Files size={18} /> },
  { to: '/app/freelancers', label: 'Community', icon: <Users size={18} /> },
]
const commonNav: NavItem[] = [
  { to: '/app/profile', label: 'My profile', icon: <UserIcon size={18} /> },
  { to: '/app/saved', label: 'Saved', icon: <Bookmark size={18} /> },
  { to: '/app/notifications', label: 'Notifications', icon: <Bell size={18} /> },
  { to: '/app/settings', label: 'Settings', icon: <Settings size={18} /> },
]

export function navForRole(role: Role): NavItem[] {
  if (['super_admin', 'state_admin', 'department_admin', 'campus_admin'].includes(role)) return [
    { to: '/admin', label: 'Administration', icon: <LayoutDashboard size={18} /> },
    { to: '/app/dashboard', label: 'Dashboard', icon: <Home size={18} /> },
    ...commonNav,
  ]
  if (role === 'faculty') return [...facultyNav, ...commonNav.slice(0, 1), ...commonNav.slice(2)]
  if (role === 'alumni') return [...alumniNav, ...commonNav.slice(0, 1), ...commonNav.slice(2)]
  return [...studentNav, ...commonNav]
}

function SidebarContent({ items, onNavigate, footer }: { items: NavItem[]; onNavigate?: () => void; footer?: ReactNode }) {
  return <div className="flex h-full flex-col"><div className="px-5 py-5"><Logo /></div><nav className="flex-1 space-y-1 overflow-y-auto px-3">{items.map((n) => <NavLink key={n.to} to={n.to} onClick={onNavigate} end={n.to === '/app/dashboard' || n.to === '/admin'} className={({ isActive }) => cn('flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition', isActive ? 'bg-violet/10 text-violet' : 'text-muted hover:bg-[var(--muted)]/8 hover:text-[var(--text)]')}>{n.icon}{n.label}</NavLink>)}</nav>{footer && <div className="border-t border-app p-3">{footer}</div>}</div>
}

function Topbar({ title }: { title?: string }) {
  const { currentUser, currentCampus, data, logout } = useApp()
  const navigate = useNavigate()
  const [profileOpen, setProfileOpen] = useState(false)
  const unread = currentUser ? data.notifications.filter((n) => n.userId === currentUser.id && !n.read).length : 0
  const role = currentUser?.role
  const isAdminRole = ['super_admin', 'state_admin', 'campus_admin', 'department_admin'].includes(role || '')
  const scopeLabel = role === 'super_admin' ? 'All campuses'
    : role === 'state_admin' ? data.states.find((s) => s.id === currentUser?.stateId)?.name
    : role === 'campus_admin' ? data.campuses.find((c) => c.id === currentUser?.campusId)?.name
    : role === 'department_admin' ? data.departments.find((d) => d.id === currentUser?.departmentId)?.name
    : undefined
  return <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-3 border-b border-app surface/90 px-4 backdrop-blur-xl sm:px-6">
    <div className="flex min-w-0 items-center gap-3"><span className={cn('truncate', title ? 'font-display text-base font-extrabold text-[var(--text)]' : 'text-sm font-semibold text-muted')}>{title || (isAdminRole ? 'Administration' : 'Workspace')}</span>{isAdminRole ? <Badge tone="sage" className="hidden shrink-0 sm:inline-flex">{scopeLabel || 'Administration'}</Badge> : currentCampus && <Badge tone="sage" className="hidden shrink-0 sm:inline-flex">{currentCampus.name}</Badge>}</div>
    <div className="flex items-center gap-2"><Link to="/demo-guide" className="hidden rounded-xl border border-app p-2 text-muted transition hover:text-violet sm:inline-flex" title="How to use this demo" aria-label="Demo guide"><HelpCircle size={17} /></Link><Link to="/overview" className="hidden rounded-xl border border-app p-2 text-muted transition hover:text-violet sm:inline-flex" title="Product overview & pitch deck" aria-label="Product overview"><Presentation size={17} /></Link><ThemeToggle /><button onClick={() => navigate('/app/notifications')} className="relative rounded-xl border border-app p-2 text-muted hover:text-violet"><Bell size={17} />{unread > 0 && <span className="absolute -right-1 -top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-violet px-1 text-[9px] font-bold text-white">{unread}</span>}</button>
      <div className="relative"><button onClick={() => setProfileOpen(!profileOpen)} className="flex items-center gap-2 rounded-xl border border-app py-1 pl-1 pr-2"><Avatar name={currentUser?.fullName || 'User'} src={currentUser?.avatar} size={28} /><ChevronDown size={14} className="text-muted" /></button>
        {profileOpen && <div className="surface absolute right-0 top-12 w-60 rounded-2xl border border-app p-2 shadow-lift"><div className="border-b border-app px-2 py-2"><div className="text-sm font-bold">{currentUser?.fullName}</div><div className="text-xs text-muted">{currentUser?.email}</div></div><button onClick={() => { navigate('/app/profile'); setProfileOpen(false) }} className="mt-1 flex w-full items-center gap-2 rounded-lg px-2 py-2 text-sm hover:bg-lavender/10"><UserIcon size={15} /> My profile</button><button onClick={() => { navigate('/app/settings'); setProfileOpen(false) }} className="flex w-full items-center gap-2 rounded-lg px-2 py-2 text-sm hover:bg-lavender/10"><Settings size={15} /> Settings</button><button onClick={() => { logout(); navigate('/') }} className="flex w-full items-center gap-2 rounded-lg px-2 py-2 text-sm text-rose-600 hover:bg-rose-50"><LogOut size={15} /> Log out</button></div>}
      </div>
    </div>
  </header>
}

export function AppLayout() {
  const { currentUser } = useApp()
  const [mobileOpen, setMobileOpen] = useState(false)
  const items = currentUser ? navForRole(currentUser.role) : []
  return <div className="min-h-screen">
    <aside className="fixed inset-y-0 left-0 z-40 hidden w-64 border-r border-app surface lg:block"><SidebarContent items={items} /></aside>
    {mobileOpen && <div className="fixed inset-0 z-40 bg-charcoal/50 lg:hidden" onClick={() => setMobileOpen(false)}><motion.aside initial={{ x: -260 }} animate={{ x: 0 }} className="h-full w-64 surface" onClick={(e) => e.stopPropagation()}><SidebarContent items={items} onNavigate={() => setMobileOpen(false)} /></motion.aside></div>}
    <div className="lg:pl-64"><Topbar /><div className="mx-auto max-w-7xl px-4 pb-24 pt-6 sm:px-6 lg:pb-8 lg:py-8"><button className="mb-4 flex items-center gap-2 rounded-xl border border-app px-3 py-2 text-sm lg:hidden" onClick={() => setMobileOpen(true)}><Menu size={16} /> Menu</button><Outlet /></div></div>
    <nav className="fixed inset-x-0 bottom-0 z-40 flex items-center justify-around border-t border-app surface/95 px-2 pt-1.5 backdrop-blur-xl lg:hidden" style={{ paddingBottom: 'calc(0.5rem + env(safe-area-inset-bottom, 0px))' }}>
      {[
        { to: '/app/dashboard', label: 'Home', icon: <Home size={19} /> },
        { to: '/app/projects', label: 'Explore', icon: <BriefcaseBusiness size={19} /> },
        { to: '/app/messages', label: 'Inbox', icon: <MessageSquare size={19} /> },
        { to: '/app/profile', label: 'Profile', icon: <UserIcon size={19} /> },
      ].map((n) => <NavLink key={n.to} to={n.to} className={({ isActive }) => cn('flex min-w-[64px] flex-col items-center gap-0.5 rounded-xl px-2 py-1.5 text-[11px] font-semibold transition', isActive ? 'text-violet' : 'text-muted')}>
        {n.icon}<span>{n.label}</span>
      </NavLink>)}
    </nav>
  </div>
}

const adminNav: NavItem[] = [
  { to: '/admin', label: 'Overview', icon: <LayoutDashboard size={18} /> },
  { to: '/admin/users', label: 'User management', icon: <Users size={18} /> },
  { to: '/admin/verifications', label: 'Verifications', icon: <ShieldCheck size={18} /> },
  { to: '/admin/projects', label: 'Projects', icon: <BriefcaseBusiness size={18} /> },
  { to: '/admin/services', label: 'Services', icon: <Sparkles size={18} /> },
  { to: '/admin/categories', label: 'Categories', icon: <SlidersHorizontal size={18} /> },
  { to: '/admin/reports', label: 'Reports & moderation', icon: <Flag size={18} /> },
  { to: '/admin/analytics', label: 'Analytics', icon: <ChartNoAxesCombined size={18} /> },
  { to: '/admin/campuses', label: 'Campuses', icon: <Building2 size={18} /> },
  { to: '/admin/settings', label: 'Platform settings', icon: <Settings size={18} /> },
]
const v11Nav: NavItem[] = [
  { to: '/admin/applications', label: 'Campus applications', icon: <ClipboardCheck size={18} /> },
  { to: '/admin/invitations', label: 'Admin invitations', icon: <Mail size={18} /> },
  { to: '/admin/audit', label: 'Audit log', icon: <History size={18} /> },
  { to: '/admin/profile-audit', label: 'Profile auditing', icon: <Users size={18} /> },
  { to: '/admin/campus-setup', label: 'Campus setup', icon: <Building2 size={18} /> },
  { to: '/admin/skills', label: 'Skills management', icon: <Layers size={18} /> },
  { to: '/admin/moderation-center', label: 'Fraud & moderation', icon: <Flag size={18} /> },
  { to: '/admin/state-profile', label: 'State profile', icon: <GraduationCap size={18} /> },
  { to: '/admin/demand', label: 'Demand Intelligence', icon: <TrendingUp size={18} /> },
]

const stateAdminNav: NavItem[] = [
  adminNav[0], v11Nav[0], v11Nav[1], v11Nav[2], v11Nav[3], v11Nav[6], v11Nav[7], v11Nav[8], adminNav[7],
]
const campusAdminNav: NavItem[] = [
  adminNav[0], adminNav[1], adminNav[2], adminNav[3], adminNav[4], adminNav[5], adminNav[6],
  v11Nav[4], v11Nav[5], v11Nav[2], v11Nav[3], v11Nav[6], adminNav[9],
]
const departmentAdminNav: NavItem[] = [adminNav[0], v11Nav[5], v11Nav[2], v11Nav[3]]

export function AdminLayout() {
  const { currentUser } = useApp()
  const isSuper = currentUser?.role === 'super_admin'
  const isState = currentUser?.role === 'state_admin'
  const isDept = currentUser?.role === 'department_admin'
  const [mobileOpen, setMobileOpen] = useState(false)
  const items = isSuper ? [...adminNav, ...v11Nav] : isState ? stateAdminNav : isDept ? departmentAdminNav : campusAdminNav
  const footer = <Link to="/app/dashboard" className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-muted hover:bg-[var(--muted)]/8"><Home size={18} /> Back to marketplace</Link>
  return <div className="min-h-screen">
    <aside className="fixed inset-y-0 left-0 z-40 hidden w-64 border-r border-app surface lg:block"><SidebarContent items={items} footer={footer} /></aside>
    {mobileOpen && <div className="fixed inset-0 z-40 bg-charcoal/50 lg:hidden" onClick={() => setMobileOpen(false)}><motion.aside initial={{ x: -260 }} animate={{ x: 0 }} className="h-full w-64 surface" onClick={(e) => e.stopPropagation()}><SidebarContent items={items} footer={footer} onNavigate={() => setMobileOpen(false)} /></motion.aside></div>}
    <div className="lg:pl-64"><Topbar title={isSuper ? 'Platform Owner' : isState ? 'State Administration' : isDept ? 'Department Administration' : 'Campus Administration'} /><div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:py-8"><button className="mb-4 flex items-center gap-2 rounded-xl border border-app px-3 py-2 text-sm lg:hidden" onClick={() => setMobileOpen(true)}><PanelLeftClose size={16} /> Admin menu</button><Outlet /></div></div>
  </div>
}
