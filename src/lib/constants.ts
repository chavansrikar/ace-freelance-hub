import type { Role } from '../types'

export const ROLE_LABELS: Record<string, string> = {
  student: 'Student',
  faculty: 'Faculty',
  alumni: 'Alumni',
  campus_admin: 'Campus Admin',
  super_admin: 'Super Admin',
  state_admin: 'State Admin',
  department_admin: 'Department / Skills Admin',
  guest: 'Guest',
}

export const SKILLS = [
  'Python', 'Java', 'JavaScript', 'React', 'Node.js', 'SQL', 'Data Analysis', 'Excel',
  'PowerPoint', 'Graphic Design', 'Video Editing', 'Logo Design', 'Web Development',
  'Documentation', 'Research', 'Machine Learning', 'Figma', 'Content Writing',
  'Digital Marketing', 'Mobile Development', 'Statistics', 'Canva', 'Public Speaking',
]

export const DEPARTMENTS = [
  'Computer Science', 'Electronics & Communication', 'Mechanical Engineering',
  'Civil Engineering', 'Business Administration', 'Mathematics', 'Physics',
  'English & Humanities', 'Design', 'Biotechnology',
]

export const PROJECT_CATEGORIES = [
  'Web Development', 'Software Development', 'Presentation Design', 'Data Analysis',
  'Documentation', 'Graphic Design', 'Video Editing', 'Research Report',
  'Academic Content', 'Excel Automation', 'Mobile App', 'Other',
]

export const SERVICE_CATEGORIES = [
  'PPT Design', 'Poster Design', 'Website Development', 'Python Development',
  'Java Development', 'Video Editing', 'Logo Design', 'Documentation',
  'Data Analysis', 'Excel Automation',
]

export const QUICK_TASK_TEMPLATES = [
  {
    id: 'ppt', icon: 'Presentation', name: 'PowerPoint Presentation',
    title: 'Professional presentation deck',
    description: 'Create a polished, well-structured PowerPoint presentation on the given topic with clean visuals and speaker-ready layout.',
    skills: ['PowerPoint', 'Graphic Design'], budget: 1500, deliverables: ['Editable PPTX', 'PDF export'],
  },
  {
    id: 'notes', icon: 'NotebookPen', name: 'Lecture Notes',
    title: 'Comprehensive lecture notes',
    description: 'Prepare detailed, student-friendly lecture notes with examples, summaries and key takeaways from the provided material.',
    skills: ['Documentation', 'Content Writing'], budget: 1200, deliverables: ['Structured notes document'],
  },
  {
    id: 'qbank', icon: 'ListChecks', name: 'Question Bank',
    title: 'Curated question bank with answers',
    description: 'Build a question bank covering multiple difficulty levels with answer keys and brief explanations.',
    skills: ['Documentation', 'Research'], budget: 1800, deliverables: ['Question bank document', 'Answer key'],
  },
  {
    id: 'lab', icon: 'FlaskConical', name: 'Lab Manual',
    title: 'Lab manual with procedures',
    description: 'Draft a lab manual including aims, theory, procedures, observations, results and viva questions.',
    skills: ['Documentation'], budget: 2000, deliverables: ['Lab manual PDF'],
  },
  {
    id: 'poster', icon: 'Image', name: 'Academic Poster',
    title: 'Research poster design',
    description: 'Design a visually appealing academic poster suitable for a conference presentation or department display.',
    skills: ['Graphic Design', 'Canva'], budget: 1000, deliverables: ['Print-ready poster', 'Editable source'],
  },
  {
    id: 'viz', icon: 'ChartColumn', name: 'Data Visualization',
    title: 'Interactive data visualization',
    description: 'Turn the supplied dataset into clear, presentation-ready charts and an interactive dashboard.',
    skills: ['Data Analysis', 'Python'], budget: 2500, deliverables: ['Dashboard file', 'Chart images'],
  },
]

export const PROJECT_STATUSES = [
  'open', 'proposal_received', 'in_progress', 'submitted',
  'revision_requested', 'completed', 'cancelled',
] as const

export const DEMO_ACCOUNTS = [
  { role: 'Student', email: 'student@campus.dev', label: 'Aarav Sharma' },
  { role: 'Faculty', email: 'faculty@campus.dev', label: 'Dr. Meera Iyer' },
  { role: 'Alumni', email: 'alumni@campus.dev', label: 'Rohan Verma' },
  { role: 'Campus Admin', email: 'admin@campus.dev', label: 'Prof. K. Rao' },
  { role: 'State Admin', email: 'state@campus.dev', label: 'Telangana State Admin' },
  { role: 'Skills Admin', email: 'dept@campus.dev', label: 'ACE CSE-AIML Admin' },
  { role: 'Super Admin', email: 'super@campus.dev', label: 'Platform Admin' },
  { role: 'Platform Owner', email: 'owner@campusfreelancehub.demo', label: 'Platform Owner (demo)' },
  { role: 'State Admin', email: 'telangana.admin@campusfreelancehub.demo', label: 'Telangana State Admin (demo)' },
  { role: 'Campus Admin', email: 'ace.admin@campusfreelancehub.demo', label: 'ACE Campus Admin (demo)' },
  { role: 'Skills Admin', email: 'cseaiml.admin@campusfreelancehub.demo', label: 'ACE CSE-AIML Admin (demo)' },
]

/** Dev/staging only. Demo emails are intentionally not real institutional addresses. */
export const DEMO_ADMIN_ACCOUNTS = [
  { level: 'Platform Owner', email: 'owner@campusfreelancehub.demo', role: 'super_admin', scope: 'Entire platform' },
  { level: 'State Admin', email: 'telangana.admin@campusfreelancehub.demo', role: 'state_admin', scope: 'Telangana' },
  { level: 'Campus Admin', email: 'ace.admin@campusfreelancehub.demo', role: 'campus_admin', scope: 'ACE Engineering College, Telangana' },
  { level: 'Department Admin', email: 'cseaiml.admin@campusfreelancehub.demo', role: 'department_admin', scope: 'B.Tech → CSE–AIML, ACE' },
] as const

export const INSTITUTION_TYPES = ['University', 'Engineering College', 'Degree College', 'Polytechnic', 'Institute of Technology', 'Other']
export const DEGREE_TYPES = ['B.Tech', 'M.Tech', 'MBA', 'B.Pharm', 'M.Pharm', 'Diploma', 'B.Sc', 'M.Sc', 'BCA', 'MCA', 'Other']
export const ACADEMIC_LEVELS = ['Undergraduate', 'Postgraduate', 'Diploma', 'Doctoral']
export const INDIAN_STATES = [
  'Andhra Pradesh', 'Arunachal Pradesh', 'Assam', 'Bihar', 'Chhattisgarh', 'Goa', 'Gujarat',
  'Haryana', 'Himachal Pradesh', 'Jharkhand', 'Karnataka', 'Kerala', 'Madhya Pradesh',
  'Maharashtra', 'Manipur', 'Meghalaya', 'Mizoram', 'Nagaland', 'Odisha', 'Punjab', 'Rajasthan',
  'Sikkim', 'Tamil Nadu', 'Telangana', 'Tripura', 'Uttar Pradesh', 'Uttarakhand', 'West Bengal',
]

export const PLATFORM_NAME = 'Campus Freelance Hub'
