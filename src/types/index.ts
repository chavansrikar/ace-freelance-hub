// Centralized domain types. Every tenant-scoped entity carries campusId.
export type Role = 'student' | 'faculty' | 'alumni' | 'campus_admin' | 'super_admin' | 'state_admin' | 'department_admin'
export type VerificationStatus = 'pending' | 'verified' | 'rejected' | 'suspended'
export type ProjectStatus =
  | 'open'
  | 'proposal_received'
  | 'in_progress'
  | 'submitted'
  | 'revision_requested'
  | 'completed'
  | 'cancelled'

export interface Campus {
  id: string
  name: string
  slug: string
  description: string
  location: string
  website: string
  emailDomain: string
  logoColor: string
  coverGradient: string
  stateId?: string
  logoUrl?: string
  bannerUrl?: string
  institutionType?: string
  address?: string
  status: 'active' | 'inactive'
  createdAt: string
  settings: {
    allowStudentPosting: boolean
    requireVerification: boolean
    autoApproveDomain: boolean
  }
}

export interface User {
  id: string
  campusId: string
  fullName: string
  email: string
  password: string
  role: Role
  department: string
  designation: string
  stateId?: string
  courseId?: string
  departmentId?: string
  academicYear: string
  graduationYear: string
  phone: string
  avatar: string // data URL or empty
  bio: string
  intro?: string
  skills: string[]
  github: string
  linkedin: string
  availability: 'available' | 'busy' | 'unavailable'
  verification: VerificationStatus
  profileCompletion: number
  joinedAt: string
  rating: number
  reviewsCount: number
  completedProjects: number
  experience: { title: string; org: string; period: string }[]
  portfolio: { id: string; title: string; link: string; description: string }[]
  privacy: 'public' | 'campus' | 'private'
}

export interface Project {
  id: string
  campusId: string
  ownerId: string
  title: string
  description: string
  category: string
  skills: string[]
  budget: number
  paymentType: 'fixed' | 'hourly'
  deadline: string
  status: ProjectStatus
  publishedAt: string
  deliverables: string[]
  isQuickTask: boolean
  attachments: string[]
  selectedProposalId?: string
}

export interface Proposal {
  id: string
  campusId: string
  projectId: string
  freelancerId: string
  coverMessage: string
  price: number
  deliveryDays: number
  portfolioLink: string
  details: string
  status: 'pending' | 'shortlisted' | 'accepted' | 'rejected'
  submittedAt: string
}

export interface Service {
  id: string
  campusId: string
  freelancerId: string
  title: string
  description: string
  category: string
  skills: string[]
  price: number
  deliveryDays: number
  revisions: number
  coverColor: string
  portfolio: string[]
  publishedAt: string
  status: 'active' | 'paused' | 'removed'
}

export interface Conversation {
  id: string
  campusId: string
  projectId?: string
  title: string
  memberIds: string[]
  createdAt: string
}

export interface Message {
  id: string
  campusId: string
  conversationId: string
  senderId: string
  body: string
  sentAt: string
  readBy: string[]
  attachmentName?: string
}

export interface Notification {
  id: string
  campusId: string
  userId: string
  title: string
  body: string
  type: 'info' | 'success' | 'warning'
  read: boolean
  createdAt: string
  link?: string
}

export interface Review {
  id: string
  campusId: string
  projectId: string
  reviewerId: string
  revieweeId: string
  rating: number
  comment: string
  createdAt: string
}

export interface Deliverable {
  id: string
  campusId: string
  projectId: string
  freelancerId: string
  title: string
  note: string
  fileName: string
  submittedAt: string
  status: 'submitted' | 'revision_requested' | 'approved'
}

export interface Category {
  id: string
  campusId: string | 'global'
  type: 'project' | 'service'
  name: string
  icon: string
  count: number
}

export interface Report {
  id: string
  campusId: string
  reporterId: string
  targetType: 'project' | 'service' | 'user'
  targetId: string
  reason: string
  status: 'open' | 'resolved' | 'dismissed'
  createdAt: string
}

export interface ActivityLog {
  id: string
  campusId: string
  actorId: string
  action: string
  detail: string
  createdAt: string
}

// ---- V1.1 administrative hierarchy additions ----
export type ApplicationStatus =
  | 'draft' | 'submitted' | 'under_review' | 'additional_info_required' | 'approved' | 'rejected'

export interface State {
  id: string
  name: string
  slug: string
  description: string
  coverColor: string
  adminId?: string
  createdAt: string
}

export interface StateSettings {
  stateId: string
  requireDocumentReview: boolean
  autoApproveDomain: boolean
  onboardingEnabled: boolean
}

export interface CampusApplication {
  id: string
  stateId: string
  institutionName: string
  institutionType: string
  district: string
  address: string
  website: string
  officialEmail: string
  contactPerson: string
  contactEmail: string
  logoColor: string
  bannerColor: string
  description: string
  courses: string[]
  departments: string[]
  studentPopulation: string
  documents: string[]
  status: ApplicationStatus
  applicantName: string
  applicantEmail: string
  submittedAt: string
  updatedAt: string
  reviewedBy?: string
  decidedAt?: string
  rejectionReason?: string
  notes: { id: string; authorId: string; note: string; createdAt: string }[]
}

export interface Course {
  id: string
  campusId: string
  name: string
  code: string
  duration: string
  degreeType: string
  level: string
  description: string
  active: boolean
}

export interface Department {
  id: string
  campusId: string
  courseId: string
  name: string
  description: string
  imageColor: string
  active: boolean
}

export interface Skill {
  id: string
  name: string
  description: string
  category: string
  campusId?: string
  departmentId?: string
  courseId?: string
  level?: string
  active: boolean
  recommended: boolean
  createdBy: string
  createdAt: string
}

export interface AdminInvitation {
  id: string
  role: Role
  stateId?: string
  campusId?: string
  departmentId?: string
  email: string
  fullName: string
  token: string
  status: 'pending' | 'accepted' | 'revoked' | 'expired'
  permissions: string[]
  createdBy: string
  createdAt: string
  expiresAt: string
}

export interface AdminAuditLog {
  id: string
  actorId: string
  actorRole: Role | 'guest'
  stateId?: string
  campusId?: string
  departmentId?: string
  action: string
  targetType: string
  targetId?: string
  outcome: 'success' | 'denied' | 'failed'
  metadata?: string
  reason?: string
  createdAt: string
}

export interface ModerationAction {
  id: string
  reportId: string
  actorId: string
  action: 'opened' | 'investigating' | 'escalated' | 'resolved' | 'dismissed' | 'suspended'
  note: string
  createdAt: string
}

// ---- V1.4 Demand Intelligence ----
export type DemandSearchType = 'freelancer' | 'skill' | 'service' | 'project'
export type DemandClassificationStatus = 'unclassified' | 'classified' | 'irrelevant'

export interface SearchDemandEvent {
  id: string
  searchType: DemandSearchType
  originalQuery: string
  normalizedQuery: string
  classifiedRole: string
  clusterId: string
  matchedSkillId?: string
  resultCount: number
  stateId?: string
  campusId?: string
  departmentId?: string
  filters: Record<string, string>
  requesterRef: string
  classificationStatus: DemandClassificationStatus
  classificationConfidence: number
  reviewedBy?: string
  reviewedAt?: string
  reviewNote?: string
  createdAt: string
}

export interface DemandCluster {
  id: string
  name: string
  description: string
  color: string
  keywords: string[]
  roles: string[]
  active: boolean
}

export interface AppData {
  campuses: Campus[]
  users: User[]
  projects: Project[]
  proposals: Proposal[]
  services: Service[]
  conversations: Conversation[]
  messages: Message[]
  notifications: Notification[]
  reviews: Review[]
  deliverables: Deliverable[]
  categories: Category[]
  reports: Report[]
  activityLogs: ActivityLog[]
  savedProjects: { userId: string; projectId: string }[]
  states: State[]
  stateSettings: StateSettings[]
  campusApplications: CampusApplication[]
  courses: Course[]
  departments: Department[]
  skills: Skill[]
  adminInvitations: AdminInvitation[]
  adminAuditLogs: AdminAuditLog[]
  moderationActions: ModerationAction[]
  demandEvents: SearchDemandEvent[]
  demandClusters: DemandCluster[]
}
