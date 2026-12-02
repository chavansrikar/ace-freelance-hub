import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import type { AppData, User, Project, Proposal, Service, Message, Notification, Report, Deliverable, Campus, Category, Role } from '../types'
import { buildSeed, PRIMARY_CAMPUS_ID } from '../data/seed'
import { uid } from '../lib/utils'

const DATA_KEY = 'cfh_data_v1'
const USER_KEY = 'cfh_user_v1'
const THEME_KEY = 'cfh_theme_v1'

function loadData(): AppData {
  try {
    const raw = localStorage.getItem(DATA_KEY)
    if (raw) return JSON.parse(raw) as AppData
  } catch { /* fall through to seed */ }
  return buildSeed()
}

type RegisterInput = {
  fullName: string; email: string; password: string; role: Role; campusId: string
  department: string; academicYear: string; graduationYear: string; phone: string
  avatar: string; skills: string[]
}

interface AppContextValue {
  data: AppData
  currentUser: User | null
  theme: 'light' | 'dark'
  toggleTheme: () => void
  login: (email: string, password: string) => { ok: boolean; error?: string }
  register: (input: RegisterInput) => { ok: boolean; error?: string; requiresVerification: boolean }
  logout: () => void
  getUser: (id: string) => User | undefined
  currentCampus: Campus | undefined
  updateUser: (id: string, patch: Partial<User>) => void
  addProject: (project: Project) => void
  updateProject: (id: string, patch: Partial<Project>) => void
  addProposal: (proposal: Proposal) => void
  updateProposal: (id: string, patch: Partial<Proposal>) => void
  addService: (service: Service) => void
  updateService: (id: string, patch: Partial<Service>) => void
  startConversation: (otherId: string, projectId?: string) => string
  sendMessage: (conversationId: string, body: string, attachmentName?: string) => void
  notify: (userId: string, title: string, body: string, type?: Notification['type'], link?: string) => void
  markNotificationsRead: (userId: string) => void
  toggleSaved: (projectId: string) => void
  addReport: (report: Report) => void
  updateReport: (id: string, status: Report['status']) => void
  addDeliverable: (d: Deliverable) => void
  updateDeliverable: (id: string, status: Deliverable['status']) => void
  addCampus: (campus: Campus) => void
  updateCampus: (id: string, patch: Partial<Campus>) => void
  addCategory: (category: Category) => void
  removeCategory: (id: string) => void
  logActivity: (action: string, detail: string) => void
  resetDemo: () => void
}

const AppContext = createContext<AppContextValue | null>(null)

export function AppProvider({ children }: { children: ReactNode }) {
  const [data, setData] = useState<AppData>(loadData)
  const [userId, setUserId] = useState<string | null>(() => localStorage.getItem(USER_KEY))
  const [theme, setTheme] = useState<'light' | 'dark'>(() => (localStorage.getItem(THEME_KEY) as 'light' | 'dark') || 'light')

  useEffect(() => { localStorage.setItem(DATA_KEY, JSON.stringify(data)) }, [data])
  useEffect(() => {
    if (userId) localStorage.setItem(USER_KEY, userId)
    else localStorage.removeItem(USER_KEY)
  }, [userId])
  useEffect(() => {
    localStorage.setItem(THEME_KEY, theme)
    document.documentElement.classList.toggle('dark', theme === 'dark')
  }, [theme])

  const currentUser = useMemo(() => data.users.find((u) => u.id === userId) || null, [data.users, userId])
  const currentCampus = useMemo(() => data.campuses.find((c) => c.id === currentUser?.campusId), [data.campuses, currentUser])

  const getUser = useCallback((id: string) => data.users.find((u) => u.id === id), [data.users])

  const login = useCallback((email: string, password: string) => {
    const found = data.users.find((u) => u.email.toLowerCase() === email.trim().toLowerCase())
    if (!found) return { ok: false, error: 'No account found with that email address.' }
    if (found.password !== password) return { ok: false, error: 'Incorrect password. Please try again.' }
    if (found.verification === 'suspended') return { ok: false, error: 'This account has been suspended. Contact your campus administrator.' }
    setUserId(found.id)
    return { ok: true }
  }, [data.users])

  const register = useCallback((input: RegisterInput) => {
    if (data.users.some((u) => u.email.toLowerCase() === input.email.trim().toLowerCase())) {
      return { ok: false, error: 'An account with this email already exists.', requiresVerification: true }
    }
    const campus = data.campuses.find((c) => c.id === input.campusId)
    const domain = campus?.emailDomain || ''
    const domainMatches = !!domain && input.email.toLowerCase().endsWith(domain.toLowerCase())
    const autoVerified = domainMatches && !!campus?.settings.autoApproveDomain
    const newUser: User = {
      id: uid('usr'), campusId: input.campusId, fullName: input.fullName, email: input.email.trim(),
      password: input.password, role: input.role, department: input.department,
      designation: input.role === 'faculty' ? 'Faculty Member' : input.role === 'alumni' ? 'Alumni' : '',
      academicYear: input.academicYear, graduationYear: input.graduationYear, phone: input.phone,
      avatar: input.avatar, bio: '', skills: input.skills, github: '', linkedin: '',
      availability: 'available', verification: autoVerified ? 'verified' : 'pending',
      profileCompletion: input.avatar ? 55 : 40, joinedAt: new Date().toISOString(),
      rating: 0, reviewsCount: 0, completedProjects: 0, experience: [], portfolio: [], privacy: 'campus',
    }
    setData((d) => ({ ...d, users: [...d.users, newUser] }))
    setUserId(newUser.id)
    return { ok: true, requiresVerification: !autoVerified }
  }, [data.users, data.campuses])

  const logout = useCallback(() => setUserId(null), [])

  const updateUser = useCallback((id: string, patch: Partial<User>) => {
    setData((d) => ({ ...d, users: d.users.map((u) => u.id === id ? { ...u, ...patch } : u) }))
  }, [])

  const addProject = useCallback((project: Project) => setData((d) => ({ ...d, projects: [project, ...d.projects] })), [])
  const updateProject = useCallback((id: string, patch: Partial<Project>) => {
    setData((d) => ({ ...d, projects: d.projects.map((p) => p.id === id ? { ...p, ...patch } : p) }))
  }, [])
  const addProposal = useCallback((proposal: Proposal) => setData((d) => ({ ...d, proposals: [proposal, ...d.proposals] })), [])
  const updateProposal = useCallback((id: string, patch: Partial<Proposal>) => {
    setData((d) => ({ ...d, proposals: d.proposals.map((p) => p.id === id ? { ...p, ...patch } : p) }))
  }, [])
  const addService = useCallback((service: Service) => setData((d) => ({ ...d, services: [service, ...d.services] })), [])
  const updateService = useCallback((id: string, patch: Partial<Service>) => {
    setData((d) => ({ ...d, services: d.services.map((s) => s.id === id ? { ...s, ...patch } : s) }))
  }, [])

  const startConversation = useCallback((otherId: string, projectId?: string) => {
    const me = userId
    if (!me) return ''
    const existing = data.conversations.find((c) => c.memberIds.includes(me) && c.memberIds.includes(otherId) && (!projectId || c.projectId === projectId))
    if (existing) return existing.id
    const convId = uid('conv')
    const conv = {
      id: convId, campusId: data.users.find((u) => u.id === me)?.campusId || PRIMARY_CAMPUS_ID,
      projectId, title: `${data.users.find((u) => u.id === me)?.fullName || 'You'} & ${data.users.find((u) => u.id === otherId)?.fullName || 'Member'}`,
      memberIds: [me, otherId], createdAt: new Date().toISOString(),
    }
    setData((d) => ({ ...d, conversations: [conv, ...d.conversations] }))
    return convId
  }, [userId, data.conversations, data.users])

  const sendMessage = useCallback((conversationId: string, body: string, attachmentName?: string) => {
    if (!userId) return
    const msg: Message = {
      id: uid('msg'), campusId: data.users.find((u) => u.id === userId)?.campusId || PRIMARY_CAMPUS_ID,
      conversationId, senderId: userId, body, sentAt: new Date().toISOString(), readBy: [userId], attachmentName,
    }
    setData((d) => ({ ...d, messages: [...d.messages, msg] }))
  }, [userId, data.users])

  const notify = useCallback((targetId: string, title: string, body: string, type: Notification['type'] = 'info', link?: string) => {
    const n: Notification = {
      id: uid('nt'), campusId: data.users.find((u) => u.id === targetId)?.campusId || PRIMARY_CAMPUS_ID,
      userId: targetId, title, body, type, read: false, createdAt: new Date().toISOString(), link,
    }
    setData((d) => ({ ...d, notifications: [n, ...d.notifications] }))
  }, [data.users])

  const markNotificationsRead = useCallback((targetId: string) => {
    setData((d) => ({ ...d, notifications: d.notifications.map((n) => n.userId === targetId ? { ...n, read: true } : n) }))
  }, [])

  const toggleSaved = useCallback((projectId: string) => {
    if (!userId) return
    setData((d) => {
      const exists = d.savedProjects.some((s) => s.userId === userId && s.projectId === projectId)
      return { ...d, savedProjects: exists ? d.savedProjects.filter((s) => !(s.userId === userId && s.projectId === projectId)) : [...d.savedProjects, { userId, projectId }] }
    })
  }, [userId])

  const addReport = useCallback((report: Report) => setData((d) => ({ ...d, reports: [report, ...d.reports] })), [])
  const updateReport = useCallback((id: string, status: Report['status']) => setData((d) => ({ ...d, reports: d.reports.map((r) => r.id === id ? { ...r, status } : r) })), [])
  const addDeliverable = useCallback((d: Deliverable) => setData((s) => ({ ...s, deliverables: [d, ...s.deliverables] })), [])
  const updateDeliverable = useCallback((id: string, status: Deliverable['status']) => setData((s) => ({ ...s, deliverables: s.deliverables.map((d) => d.id === id ? { ...d, status } : d) })), [])
  const addCampus = useCallback((campus: Campus) => setData((d) => ({ ...d, campuses: [...d.campuses, campus] })), [])
  const updateCampus = useCallback((id: string, patch: Partial<Campus>) => setData((d) => ({ ...d, campuses: d.campuses.map((c) => c.id === id ? { ...c, ...patch } : c) })), [])
  const addCategory = useCallback((category: Category) => setData((d) => ({ ...d, categories: [...d.categories, category] })), [])
  const removeCategory = useCallback((id: string) => setData((d) => ({ ...d, categories: d.categories.filter((c) => c.id !== id) })), [])
  const logActivity = useCallback((action: string, detail: string) => {
    setData((d) => ({
      ...d,
      activityLogs: [{ id: uid('log'), campusId: currentUser?.campusId || PRIMARY_CAMPUS_ID, actorId: currentUser?.id || 'system', action, detail, createdAt: new Date().toISOString() }, ...d.activityLogs],
    }))
  }, [currentUser])

  const resetDemo = useCallback(() => {
    localStorage.removeItem(DATA_KEY)
    setData(buildSeed())
    setUserId(null)
  }, [])

  const value: AppContextValue = {
    data, currentUser, theme, toggleTheme: () => setTheme((t) => t === 'light' ? 'dark' : 'light'),
    login, register, logout, getUser, currentCampus, updateUser,
    addProject, updateProject, addProposal, updateProposal, addService, updateService,
    startConversation, sendMessage, notify, markNotificationsRead, toggleSaved,
    addReport, updateReport, addDeliverable, updateDeliverable,
    addCampus, updateCampus, addCategory, removeCategory, logActivity, resetDemo,
  }

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>
}

export function useApp() {
  const ctx = useContext(AppContext)
  if (!ctx) throw new Error('useApp must be used within AppProvider')
  return ctx
}
