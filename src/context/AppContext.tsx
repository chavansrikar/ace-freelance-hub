import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import type { AppData, User, Project, Proposal, Service, Message, Notification, Report, Deliverable, Campus, Category, Role, State, StateSettings, CampusApplication, ApplicationStatus, Course, Department, Skill, AdminInvitation, AdminAuditLog, ModerationAction, SearchDemandEvent, DemandSearchType, DemandCluster } from '../types'
import { buildSeed, PRIMARY_CAMPUS_ID } from '../data/seed'
import { uid } from '../lib/utils'
import { classifyQuery, isDuplicate, requesterRef, sanitizeQuery } from '../lib/demand'

const DATA_KEY = 'afh_data_v1'
const USER_KEY = 'afh_user_v1'
const THEME_KEY = 'afh_theme_v1'

function loadData(): AppData {
  const fresh = buildSeed()
  try {
    const raw = localStorage.getItem(DATA_KEY)
    if (raw) {
      const saved = JSON.parse(raw) as Partial<AppData>
      // Additive V1.1 migration: never drop existing accounts or records.
      // Merge seed-only demo admin accounts without overwriting existing records.
      const existingIds = new Set((saved.users || []).map((u) => u.id))
      const existingEmails = new Set((saved.users || []).map((u) => u.email.toLowerCase()))
      const mergedUsers = [
        ...(saved.users || []),
        ...fresh.users.filter((u) => !existingIds.has(u.id) && !existingEmails.has(u.email.toLowerCase())),
      ]
      return {
        ...fresh, ...saved,
        users: mergedUsers,
        states: saved.states?.length ? saved.states : fresh.states,
        stateSettings: saved.stateSettings?.length ? saved.stateSettings : fresh.stateSettings,
        campusApplications: saved.campusApplications ?? fresh.campusApplications,
        courses: saved.courses?.length ? saved.courses : fresh.courses,
        departments: saved.departments?.length ? saved.departments : fresh.departments,
        skills: saved.skills?.length ? [...saved.skills, ...fresh.skills.filter((s) => !saved.skills!.some((x) => x.id === s.id))] : fresh.skills,
        adminInvitations: saved.adminInvitations ?? fresh.adminInvitations,
        adminAuditLogs: saved.adminAuditLogs ?? fresh.adminAuditLogs,
        moderationActions: saved.moderationActions ?? fresh.moderationActions,
        demandEvents: saved.demandEvents ?? fresh.demandEvents,
        demandClusters: saved.demandClusters?.length ? saved.demandClusters : fresh.demandClusters,
      }
    }
  } catch { /* fall through to seed */ }
  return fresh
}

type RegisterInput = {
  fullName: string; email: string; password: string; role: Role; campusId: string
  department: string; academicYear: string; graduationYear: string; phone: string
  avatar: string; skills: string[]; courseId?: string; departmentId?: string
  stateId?: string; intro?: string
}

type InvitationInput = {
  role: Role; email: string; fullName: string; stateId?: string; campusId?: string
  departmentId?: string; permissions: string[]; avatar?: string; phone?: string
  designation?: string; courseId?: string
}
type ApplicationInput = Omit<CampusApplication, 'id' | 'status' | 'submittedAt' | 'updatedAt' | 'notes'>
type StateInput = Omit<State, 'id' | 'createdAt'>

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
  // ---- V1.1 administrative hierarchy ----
  audit: (entry: Omit<AdminAuditLog, 'id' | 'createdAt'>) => void
  createAdminInvitation: (input: InvitationInput) => { ok: boolean; token?: string; error?: string }
  acceptInvitation: (token: string, password: string, fullName?: string, avatar?: string) => { ok: boolean; error?: string }
  revokeInvitation: (id: string) => void
  createState: (input: StateInput) => void
  updateState: (id: string, patch: Partial<State>) => void
  updateStateSettings: (stateId: string, patch: Partial<StateSettings>) => void
  submitApplication: (input: ApplicationInput) => void
  updateApplication: (id: string, patch: Partial<ApplicationInput>) => void
  reviewApplication: (id: string, status: ApplicationStatus, reviewerId: string, note?: string, reason?: string) => void
  approveApplication: (id: string, reviewerId: string) => { ok: boolean; campusId?: string; token?: string; error?: string }
  generateCampusAdminInvitation: (applicationId: string) => { ok: boolean; token?: string; error?: string }
  addCourse: (course: Course) => void
  updateCourse: (id: string, patch: Partial<Course>) => void
  deleteCourse: (id: string) => void
  addDepartment: (department: Department) => void
  updateDepartment: (id: string, patch: Partial<Department>) => void
  deleteDepartment: (id: string) => void
  addSkill: (skill: Skill) => void
  updateSkill: (id: string, patch: Partial<Skill>) => void
  deleteSkill: (id: string) => void
  assignDepartmentAdmin: (userId: string, departmentId: string) => void
  addModerationAction: (reportId: string, action: ModerationAction['action'], note: string) => void
  // ---- V1.4 Demand Intelligence ----
  recordDemandEvent: (query: string, searchType: DemandSearchType, resultCount: number, scope: { stateId?: string; campusId?: string; departmentId?: string }, filters?: Record<string, string>) => boolean
  reviewDemandEvent: (id: string, status: SearchDemandEvent['classificationStatus'], clusterId?: string, note?: string) => void
  addDemandCluster: (cluster: DemandCluster) => void
  updateDemandCluster: (id: string, patch: Partial<DemandCluster>) => void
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
      stateId: input.stateId || campus?.stateId, courseId: input.courseId, departmentId: input.departmentId,
      avatar: input.avatar, bio: '', intro: input.intro || '', skills: input.skills, github: '', linkedin: '',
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

  // ---- V1.1 administrative hierarchy actions ----
  const audit = useCallback((entry: Omit<AdminAuditLog, 'id' | 'createdAt'>) => {
    setData((d) => ({ ...d, adminAuditLogs: [{ ...entry, id: uid('aud'), createdAt: new Date().toISOString() }, ...d.adminAuditLogs] }))
  }, [])

  const createAdminInvitation = useCallback((input: InvitationInput) => {
    const email = input.email.trim().toLowerCase()
    if (data.users.some((u) => u.email.toLowerCase() === email)) return { ok: false, error: 'An account with this email already exists.' }
    if (data.adminInvitations.some((i) => i.email.toLowerCase() === email && i.status === 'pending')) return { ok: false, error: 'A pending invitation already exists for this email.' }
    const token = `invite_${Math.random().toString(36).slice(2, 10)}${Math.random().toString(36).slice(2, 6)}`
    const user: User = {
      id: uid('usr'), campusId: input.campusId || PRIMARY_CAMPUS_ID,
      fullName: input.fullName, email, password: '!invited!', role: input.role,
      department: input.designation || 'Administration', designation: input.designation || 'Administrator',
      stateId: input.stateId, courseId: input.courseId, departmentId: input.departmentId,
      academicYear: '', graduationYear: '', phone: input.phone || '', avatar: input.avatar || '',
      bio: `Invited ${input.role.replace('_', ' ')} administrator.`, skills: [], github: '', linkedin: '',
      availability: 'available', verification: 'pending', profileCompletion: 35,
      joinedAt: new Date().toISOString(), rating: 0, reviewsCount: 0, completedProjects: 0,
      experience: [], portfolio: [], privacy: 'private',
    }
    const invitation: AdminInvitation = {
      id: uid('inv'), role: input.role, stateId: input.stateId, campusId: input.campusId,
      departmentId: input.departmentId, email, fullName: input.fullName, token, status: 'pending',
      permissions: input.permissions, createdBy: currentUser?.id || 'system',
      createdAt: new Date().toISOString(), expiresAt: new Date(Date.now() + 7 * 86400000).toISOString(),
    }
    setData((d) => ({ ...d, users: [...d.users, user], adminInvitations: [invitation, ...d.adminInvitations] }))
    audit({ actorId: currentUser?.id || 'system', actorRole: currentUser?.role || 'super_admin', stateId: input.stateId, campusId: input.campusId, departmentId: input.departmentId, action: `Created ${input.role.replace('_', ' ')} invitation`, targetType: 'admin_invitation', targetId: invitation.id, outcome: 'success', metadata: `email: ${email}` })
    return { ok: true, token }
  }, [data.users, data.adminInvitations, currentUser, audit])

  const acceptInvitation = useCallback((token: string, password: string, fullName?: string, avatar?: string) => {
    const invite = data.adminInvitations.find((i) => i.token === token && i.status === 'pending')
    if (!invite) return { ok: false, error: 'This invitation is invalid or has already been used.' }
    if (new Date(invite.expiresAt).getTime() < Date.now()) return { ok: false, error: 'This invitation has expired. Ask an administrator to send a new one.' }
    if (password.length < 6) return { ok: false, error: 'Password must be at least 6 characters.' }
    setData((d) => ({
      ...d,
      users: d.users.map((u) => u.email.toLowerCase() === invite.email.toLowerCase() ? { ...u, password, verification: 'verified', fullName: fullName || u.fullName, avatar: avatar || u.avatar, profileCompletion: u.avatar || avatar ? 85 : 65 } : u),
      adminInvitations: d.adminInvitations.map((i) => i.id === invite.id ? { ...i, status: 'accepted' } : i),
    }))
    audit({ actorId: data.users.find((u) => u.email.toLowerCase() === invite.email.toLowerCase())?.id || 'system', actorRole: invite.role, stateId: invite.stateId, campusId: invite.campusId, departmentId: invite.departmentId, action: 'Accepted administrator invitation', targetType: 'admin_invitation', targetId: invite.id, outcome: 'success' })
    return { ok: true }
  }, [data.adminInvitations, data.users, audit])

  const revokeInvitation = useCallback((id: string) => {
    setData((d) => ({ ...d, adminInvitations: d.adminInvitations.map((i) => i.id === id ? { ...i, status: 'revoked' } : i) }))
    audit({ actorId: currentUser?.id || 'system', actorRole: currentUser?.role || 'super_admin', action: 'Revoked administrator invitation', targetType: 'admin_invitation', targetId: id, outcome: 'success' })
  }, [currentUser, audit])

  const createState = useCallback((input: StateInput) => {
    const id = uid('st')
    setData((d) => ({ ...d, states: [...d.states, { ...input, id, createdAt: new Date().toISOString() }], stateSettings: [...d.stateSettings, { stateId: id, requireDocumentReview: true, autoApproveDomain: false, onboardingEnabled: true }] }))
    audit({ actorId: currentUser?.id || 'system', actorRole: currentUser?.role || 'super_admin', stateId: id, action: 'Created state', targetType: 'state', targetId: id, outcome: 'success', metadata: input.name })
  }, [currentUser, audit])

  const updateState = useCallback((id: string, patch: Partial<State>) => {
    setData((d) => ({ ...d, states: d.states.map((s) => s.id === id ? { ...s, ...patch } : s) }))
    audit({ actorId: currentUser?.id || 'system', actorRole: currentUser?.role || 'super_admin', stateId: id, action: 'Updated state', targetType: 'state', targetId: id, outcome: 'success' })
  }, [currentUser, audit])

  const updateStateSettings = useCallback((stateId: string, patch: Partial<StateSettings>) => {
    setData((d) => ({ ...d, stateSettings: d.stateSettings.map((s) => s.stateId === stateId ? { ...s, ...patch } : s) }))
    audit({ actorId: currentUser?.id || 'system', actorRole: currentUser?.role || 'super_admin', stateId, action: 'Updated state settings', targetType: 'state_settings', targetId: stateId, outcome: 'success' })
  }, [currentUser, audit])

  const submitApplication = useCallback((input: ApplicationInput) => {
    const id = uid('app')
    setData((d) => ({ ...d, campusApplications: [{ ...input, id, status: 'submitted', submittedAt: new Date().toISOString(), updatedAt: new Date().toISOString(), notes: [] }, ...d.campusApplications] }))
    const admin = data.users.find((u) => u.role === 'state_admin' && u.stateId === input.stateId)
    if (admin) notify(admin.id, 'New campus application', `${input.institutionName} applied to join your state.`, 'info', '/admin/applications')
    audit({ actorId: currentUser?.id || 'system', actorRole: currentUser?.role || 'guest', stateId: input.stateId, action: 'Submitted campus application', targetType: 'campus_application', targetId: id, outcome: 'success' })
  }, [data.users, currentUser, notify, audit])

  const updateApplication = useCallback((id: string, patch: Partial<ApplicationInput>) => {
    setData((d) => ({ ...d, campusApplications: d.campusApplications.map((a) => a.id === id ? { ...a, ...patch, status: 'submitted', updatedAt: new Date().toISOString() } : a) }))
    audit({ actorId: currentUser?.id || 'system', actorRole: currentUser?.role || 'guest', action: 'Updated and resubmitted campus application', targetType: 'campus_application', targetId: id, outcome: 'success' })
  }, [currentUser, audit])

  const reviewApplication = useCallback((id: string, status: ApplicationStatus, reviewerId: string, note?: string, reason?: string) => {
    setData((d) => ({ ...d, campusApplications: d.campusApplications.map((a) => a.id === id ? {
      ...a, status, reviewedBy: reviewerId, decidedAt: new Date().toISOString(), rejectionReason: reason || a.rejectionReason,
      updatedAt: new Date().toISOString(), notes: note ? [...a.notes, { id: uid('note'), authorId: reviewerId, note, createdAt: new Date().toISOString() }] : a.notes,
    } : a) }))
    const app = data.campusApplications.find((a) => a.id === id)
    if (app) notify(app.applicantEmail === currentUser?.email ? currentUser.id : 'system', 'Campus application update', `${app.institutionName}: ${status.replace(/_/g, ' ')}`, status === 'approved' ? 'success' : 'warning')
    audit({ actorId: reviewerId, actorRole: currentUser?.role || 'state_admin', stateId: app?.stateId, action: `Reviewed campus application — ${status}`, targetType: 'campus_application', targetId: id, outcome: 'success', reason })
  }, [data.campusApplications, currentUser, notify, audit])

  const approveApplication = useCallback((id: string, reviewerId: string) => {
    const app = data.campusApplications.find((a) => a.id === id)
    if (!app) return { ok: false, error: 'Application not found.' }
    if (data.campuses.some((c) => c.name.toLowerCase() === app.institutionName.toLowerCase())) return { ok: false, error: 'This campus is already on the platform.' }
    const campusId = uid('camp')
    const campus: Campus = {
      id: campusId, name: app.institutionName, slug: app.institutionName.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''),
      description: app.description, location: `${app.district}, ${app.stateId.replace('st_', '')}`, website: app.website,
      emailDomain: `@${app.website.replace(/^https?:\/\//, '').split('/')[0].split('.')[0]}.edu`,
      logoColor: app.logoColor, coverGradient: `from-[#7965C1] via-[#A99BEA] to-[#FAF9F6]`,
      stateId: app.stateId, logoUrl: '', bannerUrl: '', institutionType: app.institutionType, address: app.address, status: 'active',
      createdAt: new Date().toISOString(), settings: { allowStudentPosting: true, requireVerification: true, autoApproveDomain: false },
    }
    setData((d) => ({ ...d, campuses: [...d.campuses, campus], campusApplications: d.campusApplications.map((a) => a.id === id ? { ...a, status: 'approved', reviewedBy: reviewerId, decidedAt: new Date().toISOString(), updatedAt: new Date().toISOString() } : a) }))
    const token = `invite_${Math.random().toString(36).slice(2, 10)}`
    setData((d) => ({ ...d, adminInvitations: [{ id: uid('inv'), role: 'campus_admin', stateId: app.stateId, campusId, email: app.contactEmail, fullName: app.contactPerson, token, status: 'pending', permissions: ['campus_branding', 'course_management', 'department_management', 'user_verification'], createdBy: reviewerId, createdAt: new Date().toISOString(), expiresAt: new Date(Date.now() + 7 * 86400000).toISOString() }, ...d.adminInvitations] }))
    audit({ actorId: reviewerId, actorRole: currentUser?.role || 'state_admin', stateId: app.stateId, campusId, action: 'Approved campus application and generated admin invitation', targetType: 'campus_application', targetId: id, outcome: 'success', metadata: `campus: ${app.institutionName}` })
    notify(app.applicantEmail === currentUser?.email ? currentUser.id : 'system', 'Campus approved', `${app.institutionName} is approved. A secure administrator invitation has been generated.`, 'success', '/admin/applications')
    return { ok: true, campusId, token }
  }, [data.campusApplications, data.campuses, currentUser, audit, notify])

  /** State Admin / Owner can (re)generate the campus login invitation after approval. */
  const generateCampusAdminInvitation = useCallback((applicationId: string) => {
    const app = data.campusApplications.find((a) => a.id === applicationId)
    if (!app) return { ok: false, error: 'Application not found.' }
    if (app.status !== 'approved') return { ok: false, error: 'Only approved campuses can receive an administrator invitation.' }
    const role = currentUser?.role
    if (role !== 'super_admin' && !(role === 'state_admin' && currentUser?.stateId === app.stateId)) {
      audit({ actorId: currentUser?.id || 'system', actorRole: role || 'guest', stateId: app.stateId, action: 'Denied campus invitation generation', targetType: 'campus_application', targetId: applicationId, outcome: 'denied', reason: 'Outside assigned state or role' })
      return { ok: false, error: 'You cannot generate credentials for a campus outside your assigned state.' }
    }
    const campus = data.campuses.find((c) => c.name.toLowerCase() === app.institutionName.toLowerCase())
    if (!campus) return { ok: false, error: 'Approved campus record not found.' }
    const existing = data.adminInvitations.find((i) => i.campusId === campus.id && i.status === 'pending')
    if (existing) return { ok: true, token: existing.token }
    const token = `invite_${Math.random().toString(36).slice(2, 10)}${Math.random().toString(36).slice(2, 6)}`
    const invitation: AdminInvitation = {
      id: uid('inv'), role: 'campus_admin', stateId: app.stateId, campusId: campus.id,
      email: app.contactEmail, fullName: app.contactPerson, token, status: 'pending',
      permissions: ['campus_branding', 'course_management', 'department_management', 'user_verification'],
      createdBy: currentUser?.id || 'system', createdAt: new Date().toISOString(),
      expiresAt: new Date(Date.now() + 7 * 86400000).toISOString(),
    }
    setData((d) => ({ ...d, adminInvitations: [invitation, ...d.adminInvitations] }))
    audit({ actorId: currentUser?.id || 'system', actorRole: role || 'super_admin', stateId: app.stateId, campusId: campus.id, action: 'Generated campus admin invitation', targetType: 'admin_invitation', targetId: invitation.id, outcome: 'success', metadata: `campus: ${campus.name}` })
    notify(app.applicantEmail === currentUser?.email ? currentUser.id : 'system', 'Campus admin invitation ready', `A secure onboarding link is ready for ${campus.name}.`, 'success', '/admin/invitations')
    return { ok: true, token }
  }, [data.campusApplications, data.campuses, data.adminInvitations, currentUser, audit, notify])

  const addCourse = useCallback((course: Course) => { setData((d) => ({ ...d, courses: [...d.courses, course] })); audit({ actorId: currentUser?.id || 'system', actorRole: currentUser?.role || 'campus_admin', campusId: course.campusId, action: 'Created course', targetType: 'course', targetId: course.id, outcome: 'success' }) }, [currentUser, audit])
  const updateCourse = useCallback((id: string, patch: Partial<Course>) => { setData((d) => ({ ...d, courses: d.courses.map((c) => c.id === id ? { ...c, ...patch } : c) })); audit({ actorId: currentUser?.id || 'system', actorRole: currentUser?.role || 'campus_admin', action: 'Updated course', targetType: 'course', targetId: id, outcome: 'success' }) }, [currentUser, audit])
  const deleteCourse = useCallback((id: string) => {
    if (data.departments.some((d) => d.courseId === id)) { audit({ actorId: currentUser?.id || 'system', actorRole: currentUser?.role || 'campus_admin', action: 'Blocked course deletion', targetType: 'course', targetId: id, outcome: 'denied', reason: 'Course still has departments' }); return }
    setData((d) => ({ ...d, courses: d.courses.filter((c) => c.id !== id) }))
    audit({ actorId: currentUser?.id || 'system', actorRole: currentUser?.role || 'campus_admin', action: 'Deleted course', targetType: 'course', targetId: id, outcome: 'success' })
  }, [data.departments, currentUser, audit])

  const addDepartment = useCallback((department: Department) => { setData((d) => ({ ...d, departments: [...d.departments, department] })); audit({ actorId: currentUser?.id || 'system', actorRole: currentUser?.role || 'campus_admin', campusId: department.campusId, action: 'Created department', targetType: 'department', targetId: department.id, outcome: 'success' }) }, [currentUser, audit])
  const updateDepartment = useCallback((id: string, patch: Partial<Department>) => { setData((d) => ({ ...d, departments: d.departments.map((x) => x.id === id ? { ...x, ...patch } : x) })); audit({ actorId: currentUser?.id || 'system', actorRole: currentUser?.role || 'campus_admin', action: 'Updated department', targetType: 'department', targetId: id, outcome: 'success' }) }, [currentUser, audit])
  const deleteDepartment = useCallback((id: string) => {
    if (data.skills.some((s) => s.departmentId === id)) { audit({ actorId: currentUser?.id || 'system', actorRole: currentUser?.role || 'campus_admin', action: 'Blocked department deletion', targetType: 'department', targetId: id, outcome: 'denied', reason: 'Department still has skills' }); return }
    setData((d) => ({ ...d, departments: d.departments.filter((x) => x.id !== id) }))
    audit({ actorId: currentUser?.id || 'system', actorRole: currentUser?.role || 'campus_admin', action: 'Deleted department', targetType: 'department', targetId: id, outcome: 'success' })
  }, [data.skills, currentUser, audit])

  const addSkill = useCallback((skill: Skill) => { setData((d) => ({ ...d, skills: [...d.skills, skill] })); audit({ actorId: skill.createdBy, actorRole: currentUser?.role || 'department_admin', campusId: skill.campusId, departmentId: skill.departmentId, action: 'Added skill', targetType: 'skill', targetId: skill.id, outcome: 'success' }) }, [currentUser, audit])
  const updateSkill = useCallback((id: string, patch: Partial<Skill>) => { setData((d) => ({ ...d, skills: d.skills.map((s) => s.id === id ? { ...s, ...patch } : s) })); audit({ actorId: currentUser?.id || 'system', actorRole: currentUser?.role || 'department_admin', action: 'Updated skill', targetType: 'skill', targetId: id, outcome: 'success' }) }, [currentUser, audit])
  const deleteSkill = useCallback((id: string) => { setData((d) => ({ ...d, skills: d.skills.filter((s) => s.id !== id) })); audit({ actorId: currentUser?.id || 'system', actorRole: currentUser?.role || 'department_admin', action: 'Deleted skill', targetType: 'skill', targetId: id, outcome: 'success' }) }, [currentUser, audit])

  const assignDepartmentAdmin = useCallback((userId: string, departmentId: string) => {
    const dept = data.departments.find((d) => d.id === departmentId)
    updateUser(userId, { role: 'department_admin', departmentId, courseId: dept?.courseId })
    audit({ actorId: currentUser?.id || 'system', actorRole: currentUser?.role || 'campus_admin', campusId: dept?.campusId, departmentId, action: 'Assigned department admin', targetType: 'user', targetId: userId, outcome: 'success' })
  }, [data.departments, currentUser, updateUser, audit])

  const addModerationAction = useCallback((reportId: string, action: ModerationAction['action'], note: string) => {
    setData((d) => ({ ...d, moderationActions: [{ id: uid('ma'), reportId, actorId: currentUser?.id || 'system', action, note, createdAt: new Date().toISOString() }, ...d.moderationActions] }))
    if (action === 'suspended') {
      const report = data.reports.find((r) => r.id === reportId)
      const target = report?.targetType === 'user' ? data.users.find((u) => u.id === report.targetId) : undefined
      if (target) updateUser(target.id, { verification: 'suspended' })
    }
    audit({ actorId: currentUser?.id || 'system', actorRole: currentUser?.role || 'campus_admin', action: `Moderation action — ${action}`, targetType: 'report', targetId: reportId, outcome: 'success', reason: note })
  }, [currentUser, data.reports, data.users, updateUser, audit])

  // ---- V1.4 Demand Intelligence ----
  const recordDemandEvent = useCallback((query: string, searchType: DemandSearchType, resultCount: number, scope: { stateId?: string; campusId?: string; departmentId?: string }, filters: Record<string, string> = {}) => {
    const cleaned = sanitizeQuery(query)
    if (!cleaned || resultCount !== 0) return false
    if (isDuplicate(cleaned, searchType, `${scope.stateId || ''}:${scope.campusId || ''}`)) return false
    const classified = classifyQuery(cleaned, data.demandClusters, data.skills.map((s) => ({ id: s.id, name: s.name })))
    const event: SearchDemandEvent = {
      id: uid('dem'), searchType, originalQuery: cleaned,
      normalizedQuery: classified.normalizedQuery, classifiedRole: classified.classifiedRole,
      clusterId: classified.clusterId, matchedSkillId: classified.matchedSkillId,
      resultCount, stateId: scope.stateId, campusId: scope.campusId, departmentId: scope.departmentId,
      filters: Object.fromEntries(Object.entries(filters).filter(([, v]) => typeof v === 'string' && v.length <= 80).slice(0, 8)),
      requesterRef: requesterRef(), classificationStatus: classified.classificationStatus,
      classificationConfidence: classified.classificationConfidence, createdAt: new Date().toISOString(),
    }
    setData((d) => ({ ...d, demandEvents: [event, ...d.demandEvents] }))
    return true
  }, [data.demandClusters, data.skills])

  const reviewDemandEvent = useCallback((id: string, status: SearchDemandEvent['classificationStatus'], clusterId?: string, note?: string) => {
    setData((d) => ({ ...d, demandEvents: d.demandEvents.map((e) => e.id === id ? {
      ...e, classificationStatus: status, clusterId: clusterId || e.clusterId,
      reviewedBy: currentUser?.id, reviewedAt: new Date().toISOString(), reviewNote: note,
      classificationConfidence: status === 'classified' ? 1 : e.classificationConfidence,
    } : e) }))
    audit({ actorId: currentUser?.id || 'system', actorRole: currentUser?.role || 'super_admin', stateId: currentUser?.stateId, action: `Reviewed demand classification — ${status}`, targetType: 'search_demand_event', targetId: id, outcome: 'success', reason: note })
  }, [currentUser, audit])

  const addDemandCluster = useCallback((cluster: DemandCluster) => {
    setData((d) => ({ ...d, demandClusters: [...d.demandClusters, cluster] }))
    audit({ actorId: currentUser?.id || 'system', actorRole: currentUser?.role || 'super_admin', action: 'Created demand cluster', targetType: 'demand_cluster', targetId: cluster.id, outcome: 'success' })
  }, [currentUser, audit])

  const updateDemandCluster = useCallback((id: string, patch: Partial<DemandCluster>) => {
    setData((d) => ({ ...d, demandClusters: d.demandClusters.map((c) => c.id === id ? { ...c, ...patch } : c) }))
    audit({ actorId: currentUser?.id || 'system', actorRole: currentUser?.role || 'super_admin', action: 'Updated demand cluster', targetType: 'demand_cluster', targetId: id, outcome: 'success' })
  }, [currentUser, audit])

  const value: AppContextValue = {
    data, currentUser, theme, toggleTheme: () => setTheme((t) => t === 'light' ? 'dark' : 'light'),
    login, register, logout, getUser, currentCampus, updateUser,
    addProject, updateProject, addProposal, updateProposal, addService, updateService,
    startConversation, sendMessage, notify, markNotificationsRead, toggleSaved,
    addReport, updateReport, addDeliverable, updateDeliverable,
    addCampus, updateCampus, addCategory, removeCategory, logActivity, resetDemo,
    audit, createAdminInvitation, acceptInvitation, revokeInvitation,
    createState, updateState, updateStateSettings,
    submitApplication, updateApplication, reviewApplication, approveApplication, generateCampusAdminInvitation,
    addCourse, updateCourse, deleteCourse, addDepartment, updateDepartment, deleteDepartment,
    addSkill, updateSkill, deleteSkill, assignDepartmentAdmin, addModerationAction,
    recordDemandEvent, reviewDemandEvent, addDemandCluster, updateDemandCluster,
  }

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>
}

export function useApp() {
  const ctx = useContext(AppContext)
  if (!ctx) throw new Error('useApp must be used within AppProvider')
  return ctx
}
