// Centralized domain types. Every tenant-scoped entity carries campusId.
export type Role = 'student' | 'faculty' | 'alumni' | 'campus_admin' | 'super_admin'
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
  academicYear: string
  graduationYear: string
  phone: string
  avatar: string // data URL or empty
  bio: string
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
}
