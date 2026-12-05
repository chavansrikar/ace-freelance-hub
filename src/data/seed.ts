import type { AppData, Campus, User, Project, Proposal, Service, Conversation, Message, Notification, Review, Deliverable, Category, Report, ActivityLog, State, StateSettings, CampusApplication, Course, Department, Skill, AdminInvitation, AdminAuditLog, ModerationAction, DemandCluster } from '../types'

const daysAgo = (d: number) => new Date(Date.now() - d * 86400000).toISOString()
const daysFromNow = (d: number) => new Date(Date.now() + d * 86400000).toISOString()

const C = {
  northbridge: 'camp_northbridge',
  lakeside: 'camp_lakeside',
  westfield: 'camp_westfield',
}

const campuses: Campus[] = [
  {
    id: C.northbridge, name: 'Northbridge Institute of Technology', slug: 'northbridge',
    description: 'A premier technology campus building the next generation of engineers, designers and problem solvers.',
    location: 'Hyderabad, Telangana', website: 'https://northbridge.edu', emailDomain: '@northbridge.edu',
    logoColor: '#7965C1', coverGradient: 'from-[#7965C1] via-[#A99BEA] to-[#F4E9ED]', stateId: 'st_telangana',
    institutionType: 'Institute of Technology', address: 'Northbridge Campus Road, Hyderabad, Telangana', status: 'active',
    createdAt: daysAgo(420),
    settings: { allowStudentPosting: true, requireVerification: true, autoApproveDomain: true },
  },
  {
    id: C.lakeside, name: 'Lakeside College of Arts & Science', slug: 'lakeside',
    description: 'A vibrant liberal arts campus where creativity meets rigorous academic inquiry.',
    location: 'Bengaluru, Karnataka', website: 'https://lakeside.edu', emailDomain: '@lakeside.edu',
    logoColor: '#5E8C78', coverGradient: 'from-[#5E8C78] via-[#DCE8DF] to-[#FAF9F6]', stateId: 'st_karnataka',
    institutionType: 'Degree College', address: 'Lakeside Road, Bengaluru, Karnataka', status: 'active',
    createdAt: daysAgo(300),
    settings: { allowStudentPosting: true, requireVerification: true, autoApproveDomain: false },
  },
  {
    id: C.westfield, name: 'Westfield University', slug: 'westfield',
    description: 'A research-led university connecting ambitious students with meaningful industry collaboration.',
    location: 'Pune, Maharashtra', website: 'https://westfield.edu', emailDomain: '@westfield.edu',
    logoColor: '#C08A5E', coverGradient: 'from-[#C08A5E] via-[#F4E9ED] to-[#FAF9F6]', stateId: 'st_maharashtra',
    institutionType: 'University', address: 'Westfield Avenue, Pune, Maharashtra', status: 'inactive',
    createdAt: daysAgo(180),
    settings: { allowStudentPosting: false, requireVerification: true, autoApproveDomain: false },
  },
  {
    id: 'camp_ace', name: 'ACE Engineering College', slug: 'ace-engineering-college',
    description: 'An engineering campus in Telangana with strong programs in computer science, electronics and applied sciences.',
    location: 'Ghatkesar, Telangana', website: 'https://aceengineering.edu', emailDomain: '@ace.edu',
    logoColor: '#4E7C9C', coverGradient: 'from-[#4E7C9C] via-[#DCE8DF] to-[#FAF9F6]', stateId: 'st_telangana',
    institutionType: 'Engineering College', address: 'Ghatkesar, Medchal District, Telangana 501301', status: 'active',
    createdAt: daysAgo(60),
    settings: { allowStudentPosting: true, requireVerification: true, autoApproveDomain: true },
  },
]

const u = (
  id: string, campusId: string, fullName: string, email: string, role: User['role'],
  department: string, designation: string, extra: Partial<User> = {},
): User => ({
  id, campusId, fullName, email, password: 'demo1234', role, department, designation,
  academicYear: '', graduationYear: '', phone: '', avatar: '', bio: '', skills: [],
  github: '', linkedin: '', availability: 'available', verification: 'verified',
  profileCompletion: 90, joinedAt: daysAgo(120), rating: 4.8, reviewsCount: 8,
  completedProjects: 6, experience: [], portfolio: [], privacy: 'campus', ...extra,
})

const users: User[] = [
  u('usr_aarav', C.northbridge, 'Aarav Sharma', 'student@campus.dev', 'student', 'Computer Science', 'B.Tech 3rd Year', {
    avatar: 'https://i.pravatar.cc/160?u=aarav', bio: 'Full-stack developer who loves turning messy problems into clean interfaces. Available for web and Python work.',
    skills: ['React', 'Node.js', 'Python', 'SQL', 'Figma'], github: 'github.com/aaravsharma', linkedin: 'linkedin.com/in/aaravsharma',
    academicYear: '3rd Year', profileCompletion: 100, rating: 4.9, reviewsCount: 14, completedProjects: 11,
    portfolio: [
      { id: 'pf1', title: 'Campus Event Platform', link: 'https://github.com/aaravsharma', description: 'Full-stack event management app with registration and QR check-in.' },
      { id: 'pf2', title: 'Attendance Analytics', link: 'https://github.com/aaravsharma', description: 'Python dashboard that predicts attendance risk using past data.' },
    ],
    experience: [{ title: 'Frontend Intern', org: 'Bright Labs', period: 'May – Jul 2025' }],
  }),
  u('usr_diya', C.northbridge, 'Diya Nair', 'diya@northbridge.edu', 'student', 'Design', 'B.Des 2nd Year', {
    avatar: 'https://i.pravatar.cc/160?u=diya', bio: 'Visual designer specialising in presentations, posters and brand identity for academic projects.',
    skills: ['Graphic Design', 'Canva', 'PowerPoint', 'Figma'], academicYear: '2nd Year',
    rating: 4.8, reviewsCount: 9, completedProjects: 8,
    portfolio: [{ id: 'pf3', title: 'Conference Poster Series', link: '', description: 'A set of research posters for a national-level technical conference.' }],
  }),
  u('usr_kabir', C.northbridge, 'Kabir Malhotra', 'kabir@northbridge.edu', 'student', 'Electronics & Communication', 'B.Tech 4th Year', {
    bio: 'Data analysis and Excel automation enthusiast. I make spreadsheets behave.',
    skills: ['Excel', 'Data Analysis', 'Python', 'Statistics'], academicYear: '4th Year', rating: 4.7, completedProjects: 7,
  }),
  u('usr_ishita', C.northbridge, 'Ishita Rao', 'ishita@northbridge.edu', 'student', 'Computer Science', 'M.Tech 1st Year', {
    bio: 'ML engineer and research assistant. Comfortable with Python, documentation and reports.',
    skills: ['Machine Learning', 'Python', 'Documentation', 'Research'], rating: 4.9, completedProjects: 5,
  }),
  u('usr_meera', C.northbridge, 'Dr. Meera Iyer', 'faculty@campus.dev', 'faculty', 'Computer Science', 'Associate Professor', {
    avatar: 'https://i.pravatar.cc/160?u=meera', bio: 'Teaching algorithms and data structures. Always looking for student collaborators on course material and research.',
    skills: ['Research', 'Documentation', 'Data Analysis'], designation: 'Associate Professor',
    experience: [{ title: 'Associate Professor', org: 'Northbridge Institute of Technology', period: '2019 – Present' }],
  }),
  u('usr_arjun', C.northbridge, 'Prof. Arjun Desai', 'arjun@northbridge.edu', 'faculty', 'Mathematics', 'Assistant Professor', {
    bio: 'Mathematics faculty working on applied statistics and visualisation tools for classrooms.',
    skills: ['Statistics', 'Data Analysis', 'PowerPoint'],
  }),
  u('usr_rohan', C.northbridge, 'Rohan Verma', 'alumni@campus.dev', 'alumni', 'Computer Science', 'Senior Software Engineer', {
    avatar: 'https://i.pravatar.cc/160?u=rohan', bio: 'Alumni (2021) working in product engineering. Happy to mentor and hire fellow campus talent.',
    skills: ['Java', 'Web Development', 'System Design', 'Mentoring'], graduationYear: '2021',
    experience: [{ title: 'Senior Software Engineer', org: 'Cloudscale', period: '2023 – Present' }, { title: 'Software Engineer', org: 'Fintra', period: '2021 – 2023' }],
    portfolio: [{ id: 'pf4', title: 'Fintra Design System', link: '', description: 'Led a design system adoption across 6 product teams.' }],
    rating: 5, reviewsCount: 6, completedProjects: 9,
  }),
  u('usr_ananya', C.northbridge, 'Ananya Bose', 'ananya@northbridge.edu', 'alumni', 'Design', 'Product Designer', {
    bio: 'Product designer and 2020 graduate. I mentor students on portfolios and design craft.',
    skills: ['Figma', 'Graphic Design', 'Mentoring'], graduationYear: '2020',
  }),
  u('usr_krao', C.northbridge, 'Prof. K. Rao', 'admin@campus.dev', 'campus_admin', 'Computer Science', 'Campus Administrator', {
    avatar: 'https://i.pravatar.cc/160?u=krao', bio: 'Campus administrator responsible for verification and marketplace health at Northbridge.',
  }),
  u('usr_super', C.northbridge, 'Platform Admin', 'super@campus.dev', 'super_admin', 'Administration', 'Super Administrator', {
    bio: 'Platform super administrator with access across all campuses.', privacy: 'private',
  }),
  u('usr_sana', C.lakeside, 'Sana Qureshi', 'sana@lakeside.edu', 'student', 'English & Humanities', 'BA 2nd Year', {
    bio: 'Writer and content designer. I craft clear, compelling academic content.', skills: ['Content Writing', 'Documentation'],
  }),
  u('usr_dev', C.lakeside, 'Dev Patel', 'dev@lakeside.edu', 'student', 'Design', 'B.Des 3rd Year', {
    bio: 'Poster and presentation designer at Lakeside.', skills: ['Poster Design', 'Canva', 'Graphic Design'],
  }),
  u('usr_profL', C.lakeside, 'Dr. Leena George', 'leena@lakeside.edu', 'faculty', 'Physics', 'Professor', {
    bio: 'Physics professor who frequently needs lab manuals and question banks.', skills: ['Research'],
  }),
  u('usr_adminL', C.lakeside, 'Campus Admin (Lakeside)', 'lakeside_admin@campus.dev', 'campus_admin', 'Administration', 'Campus Administrator', {}),
  u('usr_wstu', C.westfield, 'Westfield Student', 'student@westfield.edu', 'student', 'Mechanical Engineering', 'B.Tech 2nd Year', { verification: 'pending' }),
  u('usr_stateT', C.northbridge, 'Anitha Reddy', 'state@campus.dev', 'state_admin', 'Administration', 'Telangana State Admin', {
    avatar: 'https://i.pravatar.cc/160?u=statet', stateId: 'st_telangana',
    bio: 'State administrator responsible for campus onboarding and approvals across Telangana.', privacy: 'private',
  }),
  u('usr_aceAdmin', 'camp_ace', 'Dr. Ramesh Babu', 'aceadmin@campus.dev', 'campus_admin', 'Computer Science', 'Campus Administrator', {
    avatar: 'https://i.pravatar.cc/160?u=aceadmin', stateId: 'st_telangana',
    bio: 'Campus administrator for ACE Engineering College.', privacy: 'private',
  }),
  u('usr_deptAIML', 'camp_ace', 'Priya Nair', 'dept@campus.dev', 'department_admin', 'Computer Science', 'CSE-AIML Skills Admin', {
    avatar: 'https://i.pravatar.cc/160?u=deptaiml', stateId: 'st_telangana', courseId: 'crs_ace_btech', departmentId: 'dep_ace_aiml',
    bio: 'Manages the skill catalogue for CSE – Artificial Intelligence and Machine Learning at ACE.', privacy: 'private',
  }),
  u('usr_aceStudent', 'camp_ace', 'Siddharth Rao', 'student@ace.edu', 'student', 'CSE - AIML', 'B.Tech 3rd Year', {
    avatar: 'https://i.pravatar.cc/160?u=acestudent', stateId: 'st_telangana', courseId: 'crs_ace_btech', departmentId: 'dep_ace_aiml',
    skills: ['Python', 'Machine Learning', 'SQL'], academicYear: '3rd Year', bio: 'Interested in applied ML and data engineering.',
  }),
  // Dev/staging-only demo hierarchy accounts. Passwords are demo-only; live environments
  // create these through scripts/seed-demo-admins.mjs using Supabase Auth instead.
  u('usr_demo_owner', C.northbridge, 'Platform Owner', 'owner@campusfreelancehub.demo', 'super_admin', 'Administration', 'Platform Owner', {
    bio: 'Demo Platform Owner — full platform access.', privacy: 'private',
  }),
  u('usr_demo_state', C.northbridge, 'Telangana State Admin', 'telangana.admin@campusfreelancehub.demo', 'state_admin', 'Administration', 'Telangana State Admin', {
    stateId: 'st_telangana', bio: 'Demo State Admin for Telangana.', privacy: 'private',
  }),
  u('usr_demo_campus', 'camp_ace', 'ACE Campus Admin', 'ace.admin@campusfreelancehub.demo', 'campus_admin', 'Computer Science', 'ACE Campus Admin', {
    stateId: 'st_telangana', bio: 'Demo Campus Admin for ACE Engineering College.', privacy: 'private',
  }),
  u('usr_demo_dept', 'camp_ace', 'ACE CSE-AIML Department Admin', 'cseaiml.admin@campusfreelancehub.demo', 'department_admin', 'CSE - AIML', 'Department / Skills Admin', {
    stateId: 'st_telangana', courseId: 'crs_ace_btech', departmentId: 'dep_ace_aiml',
    bio: 'Demo Skills Admin for B.Tech CSE–AIML at ACE.', privacy: 'private',
  }),
]

const p = (
  id: string, campusId: string, ownerId: string, title: string, description: string,
  category: string, skills: string[], budget: number, deadlineDays: number,
  publishedDaysAgo: number, status: Project['status'], extra: Partial<Project> = {},
): Project => ({
  id, campusId, ownerId, title, description, category, skills, budget,
  paymentType: 'fixed', deadline: daysFromNow(deadlineDays), status,
  publishedAt: daysAgo(publishedDaysAgo), deliverables: [], isQuickTask: false,
  attachments: [], ...extra,
})

const projects: Project[] = [
  p('prj_1', C.northbridge, 'usr_meera', 'Design an interactive Data Structures presentation',
    'I need a polished 20-slide PowerPoint deck explaining trees and graphs for my B.Tech class. The deck should include clean diagrams, a consistent visual style and a few worked examples. I will provide the outline and reference notes.',
    'Presentation Design', ['PowerPoint', 'Graphic Design'], 2500, 6, 1, 'open',
    { isQuickTask: true, deliverables: ['Editable PPTX (20 slides)', 'PDF version'], attachments: ['ds_outline.pdf'] }),
  p('prj_2', C.northbridge, 'usr_arjun', 'Statistics question bank with answer key',
    'Prepare a question bank of 80 questions (MCQ + descriptive) on probability and distributions across three difficulty levels, with a detailed answer key.',
    'Academic Content', ['Statistics', 'Documentation'], 3200, 8, 2, 'open',
    { isQuickTask: true, deliverables: ['Question bank DOCX', 'Answer key PDF'] }),
  p('prj_3', C.northbridge, 'usr_rohan', 'Build a lightweight internal task tracker',
    'Looking for a React + Node developer to build a small internal task tracking tool for my team. Needs auth, kanban board and simple reporting. Clean code matters more than feature count.',
    'Web Development', ['React', 'Node.js', 'SQL'], 18000, 21, 3, 'open',
    { paymentType: 'fixed', deliverables: ['Source code', 'Deployment', 'README'] }),
  p('prj_4', C.northbridge, 'usr_meera', 'Research report on student study habits',
    'Analyse a survey dataset (~500 responses) and write a short research report with charts, key findings and recommendations. Comfortable with Python or Excel.',
    'Research Report', ['Data Analysis', 'Python', 'Documentation'], 6000, 12, 4, 'open',
    { deliverables: ['Analysis notebook', 'Report PDF', 'Charts'] }),
  p('prj_5', C.northbridge, 'usr_arjun', 'Lab manual for Applied Mathematics',
    'Create a lab manual with 10 experiments, each with aim, theory, procedure, sample observations, result and viva questions.',
    'Documentation', ['Documentation', 'Mathematics'], 2800, 10, 5, 'open',
    { isQuickTask: true, deliverables: ['Lab manual PDF'] }),
  p('prj_6', C.northbridge, 'usr_rohan', 'Logo and brand kit for a student club',
    'Design a modern logo plus a mini brand kit (colours, typography, usage rules) for our campus coding club. Must work on dark and light backgrounds.',
    'Graphic Design', ['Logo Design', 'Graphic Design', 'Figma'], 3500, 9, 6, 'in_progress',
    { deliverables: ['Logo files (SVG/PNG)', 'Brand guideline PDF'], selectedProposalId: 'prop_1' }),
  p('prj_7', C.northbridge, 'usr_meera', 'Video editing for a course intro',
    'Edit a 3-minute course introduction video from raw clips. Add captions, simple transitions and the department branding.',
    'Video Editing', ['Video Editing'], 4500, 14, 7, 'open',
    { deliverables: ['Final MP4', 'Captions file'] }),
  p('prj_8', C.northbridge, 'usr_ananya', 'Portfolio review and mentorship sessions',
    'Looking for an alumni mentor to review 5 student design portfolios and run two group feedback sessions this month.',
    'Other', ['Mentoring', 'Figma'], 5000, 18, 2, 'open',
    { deliverables: ['Written feedback', '2 live sessions'] }),
  p('prj_9', C.northbridge, 'usr_aarav', 'Need help with Excel automation',
    'I have a workbook with 12 sheets that needs a macro to consolidate monthly data and generate a summary report. Looking for someone strong with Excel/VBA.',
    'Excel Automation', ['Excel'], 1800, 5, 1, 'open',
    { deliverables: ['Macro-enabled workbook'] }),
  p('prj_10', C.northbridge, 'usr_meera', 'Conference research poster design',
    'Design a print-ready A0 poster summarising our research findings. Will provide text, data and rough sketches.',
    'Graphic Design', ['Graphic Design', 'Canva'], 2200, 7, 8, 'completed',
    { isQuickTask: true, deliverables: ['Print-ready poster'] }),
  p('prj_11', C.lakeside, 'usr_profL', 'Physics lab manual with 12 experiments',
    'Need a well-structured physics lab manual for the odd semester with theory, procedure, observation tables and viva questions.',
    'Documentation', ['Documentation', 'Physics'], 3000, 11, 3, 'open',
    { isQuickTask: true, deliverables: ['Lab manual PDF'] }),
  p('prj_12', C.lakeside, 'usr_sana', 'Content for a department newsletter',
    'Write and format a 4-page department newsletter with student features, event highlights and a short faculty interview.',
    'Documentation', ['Content Writing'], 1600, 6, 1, 'open',
    { deliverables: ['Newsletter PDF', 'Editable source'] }),
  p('prj_13', C.westfield, 'usr_wstu', 'Poster for a mechanical engineering symposium',
    'Design a poster for our department symposium. Campus is currently under onboarding, so this listing is not publicly visible.',
    'Graphic Design', ['Graphic Design'], 1200, 9, 2, 'open', { isQuickTask: true }),
]

const pr = (
  id: string, campusId: string, projectId: string, freelancerId: string,
  coverMessage: string, price: number, deliveryDays: number, status: Proposal['status'],
  submittedDaysAgo: number,
): Proposal => ({
  id, campusId, projectId, freelancerId, coverMessage, price, deliveryDays,
  portfolioLink: 'https://github.com', details: '', status, submittedAt: daysAgo(submittedDaysAgo),
})

const proposals: Proposal[] = [
  pr('prop_1', C.northbridge, 'prj_6', 'usr_diya', 'I have designed 12+ logos for student clubs and understand the need for a flexible mark that works across contexts. Happy to share sketches early.', 3200, 7, 'accepted', 5),
  pr('prop_2', C.northbridge, 'prj_6', 'usr_kabir', 'I can put together a clean minimal logo set quickly. Would love to help the coding club.', 2800, 5, 'rejected', 4),
  pr('prop_3', C.northbridge, 'prj_1', 'usr_diya', 'I specialise in academic presentations and have made decks for 3 faculty members this semester. I will focus on clarity and readable diagrams.', 2400, 5, 'pending', 1),
  pr('prop_4', C.northbridge, 'prj_1', 'usr_aarav', 'I can build this deck with clean vector diagrams and consistent styling. Available to start immediately.', 2200, 6, 'shortlisted', 0.5),
  pr('prop_5', C.northbridge, 'prj_2', 'usr_ishita', 'I have experience creating question banks for probability and statistics courses. I will ensure balanced difficulty and clear answer keys.', 3000, 7, 'pending', 1),
  pr('prop_6', C.northbridge, 'prj_3', 'usr_aarav', 'I have built similar full-stack apps with React, Node and Postgres. I can ship a clean MVP with auth, kanban and reporting in three weeks.', 17000, 20, 'pending', 2),
  pr('prop_7', C.northbridge, 'prj_3', 'usr_rohan', 'I can architect this and review code weekly, though I would subcontract part of the build. Happy to discuss.', 19500, 21, 'pending', 1),
  pr('prop_8', C.northbridge, 'prj_4', 'usr_ishita', 'I will analyse the dataset in Python, produce reproducible notebook and a concise report with actionable findings.', 5500, 10, 'shortlisted', 3),
  pr('prop_9', C.northbridge, 'prj_5', 'usr_kabir', 'I can prepare a thorough lab manual with all 10 experiments and viva questions.', 2700, 9, 'pending', 2),
  pr('prop_10', C.northbridge, 'prj_7', 'usr_diya', 'I edit short academic videos regularly and can add clean captions and branding.', 4200, 12, 'pending', 4),
  pr('prop_11', C.lakeside, 'prj_11', 'usr_dev', 'I can put together a complete physics lab manual with neat diagrams and observation tables.', 2900, 10, 'pending', 1),
]

const svc = (
  id: string, campusId: string, freelancerId: string, title: string, description: string,
  category: string, skills: string[], price: number, deliveryDays: number, coverColor: string,
): Service => ({
  id, campusId, freelancerId, title, description, category, skills, price, deliveryDays,
  revisions: 2, coverColor, portfolio: [], publishedAt: daysAgo(20), status: 'active',
})

const services: Service[] = [
  svc('svc_1', C.northbridge, 'usr_diya', 'Professional PPT design that professors love',
    'Clean, exam-ready presentation decks for lectures, seminars and viva. Consistent visuals, readable type and diagrams included.',
    'PPT Design', ['PowerPoint', 'Graphic Design'], 1200, 2, '#A99BEA'),
  svc('svc_2', C.northbridge, 'usr_diya', 'Academic poster & research poster design',
    'Print-ready posters for conferences and department displays. You get an editable source file too.',
    'Poster Design', ['Canva', 'Graphic Design'], 900, 2, '#F4E9ED'),
  svc('svc_3', C.northbridge, 'usr_aarav', 'React website for your project or club',
    'A polished, responsive website built with React. Ideal for final-year projects, club pages and portfolios.',
    'Website Development', ['React', 'Node.js'], 8000, 10, '#DCE8DF'),
  svc('svc_4', C.northbridge, 'usr_aarav', 'Python scripts & automation',
    'From data cleanup to small automation scripts — reliable, documented Python code delivered quickly.',
    'Python Development', ['Python'], 2500, 4, '#7965C1'),
  svc('svc_5', C.northbridge, 'usr_kabir', 'Excel automation & dashboard building',
    'Formulas, macros and clean dashboards that save hours of manual work. Great for reports and attendance tracking.',
    'Excel Automation', ['Excel', 'Data Analysis'], 1500, 3, '#DCE8DF'),
  svc('svc_6', C.northbridge, 'usr_ishita', 'Data analysis & visualization report',
    'Exploratory analysis, clear charts and a short write-up you can drop straight into a report or presentation.',
    'Data Analysis', ['Python', 'Data Analysis'], 3500, 5, '#A99BEA'),
  svc('svc_7', C.northbridge, 'usr_rohan', 'Java project guidance & code review',
    'Alumni mentor with production experience. Get your academic Java project reviewed and shipped cleanly.',
    'Java Development', ['Java'], 3000, 5, '#F4E9ED'),
  svc('svc_8', C.northbridge, 'usr_diya', 'Logo design with a mini brand kit',
    'A memorable logo plus colours, fonts and basic usage guidelines for your club or event.',
    'Logo Design', ['Logo Design', 'Figma'], 1800, 4, '#7965C1'),
  svc('svc_9', C.lakeside, 'usr_dev', 'Event poster design in 24 hours',
    'Eye-catching posters for college fests, workshops and drives. Fast turnaround and unlimited minor tweaks.',
    'Poster Design', ['Canva'], 700, 1, '#DCE8DF'),
  svc('svc_10', C.northbridge, 'usr_ishita', 'Technical documentation that reads well',
    'Project reports, user manuals and READMEs written clearly with the right level of detail.',
    'Documentation', ['Documentation'], 2000, 4, '#A99BEA'),
]

const conversations: Conversation[] = [
  { id: 'conv_1', campusId: C.northbridge, projectId: 'prj_6', title: 'Logo design — Meera Iyer & Diya Nair', memberIds: ['usr_meera', 'usr_diya'], createdAt: daysAgo(5) },
  { id: 'conv_2', campusId: C.northbridge, projectId: 'prj_1', title: 'DS presentation — Aarav Sharma', memberIds: ['usr_meera', 'usr_aarav'], createdAt: daysAgo(1) },
  { id: 'conv_3', campusId: C.northbridge, title: 'Rohan Verma & Aarav Sharma', memberIds: ['usr_rohan', 'usr_aarav'], createdAt: daysAgo(9) },
]

const messages: Message[] = [
  { id: 'msg_1', campusId: C.northbridge, conversationId: 'conv_1', senderId: 'usr_meera', body: 'Hi Diya! Congratulations on being selected. I have shared the club brief in the attachments.', sentAt: daysAgo(5), readBy: ['usr_diya'] },
  { id: 'msg_2', campusId: C.northbridge, conversationId: 'conv_1', senderId: 'usr_diya', body: 'Thank you, ma’am! I’ll go through it and share two initial concepts by tomorrow evening.', sentAt: daysAgo(4.8), readBy: ['usr_meera'] },
  { id: 'msg_3', campusId: C.northbridge, conversationId: 'conv_1', senderId: 'usr_meera', body: 'That works. Please keep the mark simple — it will be printed on small badges too.', sentAt: daysAgo(4), readBy: ['usr_meera'] },
  { id: 'msg_4', campusId: C.northbridge, conversationId: 'conv_1', senderId: 'usr_diya', body: 'Understood. I’ll make sure it stays legible at small sizes.', sentAt: daysAgo(3.9), readBy: ['usr_meera'] },
  { id: 'msg_5', campusId: C.northbridge, conversationId: 'conv_2', senderId: 'usr_meera', body: 'Hi Aarav, thanks for the proposal. Could you share a sample slide style before I confirm?', sentAt: daysAgo(0.8), readBy: ['usr_aarav'] },
  { id: 'msg_6', campusId: C.northbridge, conversationId: 'conv_2', senderId: 'usr_aarav', body: 'Absolutely! I’ll put together a two-slide style sample today.', sentAt: daysAgo(0.6), readBy: ['usr_aarav'] },
  { id: 'msg_7', campusId: C.northbridge, conversationId: 'conv_3', senderId: 'usr_rohan', body: 'Hey Aarav, are you free for a quick chat about the task tracker project?', sentAt: daysAgo(2), readBy: ['usr_aarav'] },
]

const notifications: Notification[] = [
  { id: 'nt_1', campusId: C.northbridge, userId: 'usr_meera', title: 'New proposal received', body: 'Diya Nair applied to your logo design project.', type: 'info', read: false, createdAt: daysAgo(0.2), link: '/projects/prj_6' },
  { id: 'nt_2', campusId: C.northbridge, userId: 'usr_meera', title: 'Proposal shortlisted', body: 'You shortlisted Aarav Sharma for the presentation project.', type: 'success', read: false, createdAt: daysAgo(0.3), link: '/projects/prj_1' },
  { id: 'nt_3', campusId: C.northbridge, userId: 'usr_aarav', title: 'Proposal shortlisted', body: 'Dr. Meera Iyer shortlisted your proposal for the Data Structures deck.', type: 'success', read: false, createdAt: daysAgo(0.5), link: '/my-proposals' },
  { id: 'nt_4', campusId: C.northbridge, userId: 'usr_aarav', title: 'New message', body: 'Dr. Meera Iyer sent you a message about the presentation project.', type: 'info', read: false, createdAt: daysAgo(0.8), link: '/messages' },
  { id: 'nt_5', campusId: C.northbridge, userId: 'usr_diya', title: 'Proposal accepted', body: 'Your proposal for the logo design project was accepted.', type: 'success', read: false, createdAt: daysAgo(5), link: '/my-projects' },
  { id: 'nt_6', campusId: C.northbridge, userId: 'usr_krao', title: 'Verification requests pending', body: '3 new campus members are awaiting verification.', type: 'warning', read: false, createdAt: daysAgo(0.4), link: '/admin/verifications' },
  { id: 'nt_7', campusId: C.northbridge, userId: 'usr_super', title: 'Weekly platform report ready', body: 'Campus activity for the past week has been summarised.', type: 'info', read: true, createdAt: daysAgo(1), link: '/admin' },
]

const reviews: Review[] = [
  { id: 'rev_1', campusId: C.northbridge, projectId: 'prj_10', reviewerId: 'usr_meera', revieweeId: 'usr_diya', rating: 5, comment: 'Excellent attention to detail and very responsive. The poster looked better than I imagined.', createdAt: daysAgo(6) },
  { id: 'rev_2', campusId: C.northbridge, projectId: 'prj_6', reviewerId: 'usr_rohan', revieweeId: 'usr_diya', rating: 5, comment: 'Great communication and a strong first concept. Would hire again.', createdAt: daysAgo(1) },
  { id: 'rev_3', campusId: C.northbridge, projectId: 'prj_4', reviewerId: 'usr_meera', revieweeId: 'usr_ishita', rating: 5, comment: 'Thorough analysis and a genuinely useful report.', createdAt: daysAgo(9) },
]

const deliverables: Deliverable[] = [
  { id: 'del_1', campusId: C.northbridge, projectId: 'prj_6', freelancerId: 'usr_diya', title: 'Initial logo concepts', note: 'Three directions for review — minimal, badge-style and wordmark.', fileName: 'logo_concepts_v1.pdf', submittedAt: daysAgo(1.5), status: 'submitted' },
]

const categories: Category[] = [
  ...['Web Development', 'Software Development', 'Presentation Design', 'Data Analysis', 'Documentation', 'Graphic Design', 'Video Editing', 'Research Report', 'Academic Content', 'Excel Automation'].map((name, i) => ({
    id: `cat_p_${i}`, campusId: 'global' as const, type: 'project' as const, name,
    icon: ['Code2', 'Blocks', 'Presentation', 'ChartColumn', 'FileText', 'Palette', 'Clapperboard', 'BookOpen', 'GraduationCap', 'Table'][i], count: [42, 28, 61, 35, 47, 39, 18, 14, 22, 16][i],
  })),
  ...['PPT Design', 'Poster Design', 'Website Development', 'Python Development', 'Java Development', 'Video Editing', 'Logo Design', 'Documentation', 'Data Analysis', 'Excel Automation'].map((name, i) => ({
    id: `cat_s_${i}`, campusId: 'global' as const, type: 'service' as const, name,
    icon: ['Presentation', 'Image', 'Globe', 'Terminal', 'Coffee', 'Clapperboard', 'Sparkles', 'FileText', 'ChartColumn', 'Table'][i], count: [88, 54, 41, 37, 22, 19, 33, 45, 29, 25][i],
  })),
]

const reports: Report[] = [
  { id: 'rep_1', campusId: C.northbridge, reporterId: 'usr_aarav', targetType: 'service', targetId: 'svc_9', reason: 'Possible duplicate listing from another campus.', status: 'open', createdAt: daysAgo(2) },
  { id: 'rep_2', campusId: C.northbridge, reporterId: 'usr_diya', targetType: 'project', targetId: 'prj_13', reason: 'Listing appears to belong to a different campus.', status: 'resolved', createdAt: daysAgo(6) },
]

const activityLogs: ActivityLog[] = [
  { id: 'log_1', campusId: C.northbridge, actorId: 'usr_krao', action: 'Verified user', detail: 'Diya Nair was verified as a student.', createdAt: daysAgo(1) },
  { id: 'log_2', campusId: C.northbridge, actorId: 'usr_krao', action: 'Suspended user', detail: 'One account was temporarily suspended for spam proposals.', createdAt: daysAgo(3) },
  { id: 'log_3', campusId: C.northbridge, actorId: 'usr_super', action: 'Created campus', detail: 'Northbridge Institute of Technology was configured.', createdAt: daysAgo(420) },
  { id: 'log_4', campusId: C.lakeside, actorId: 'usr_adminL', action: 'Updated settings', detail: 'Manual verification was enabled for Lakeside College.', createdAt: daysAgo(7) },
]

// ---------------- V1.1 administrative hierarchy seed ----------------
const states: State[] = [
  { id: 'st_telangana', name: 'Telangana', slug: 'telangana', description: 'A growing hub of engineering and technology campuses, connected through a shared verified marketplace.', coverColor: '#7965C1', adminId: 'usr_stateT', createdAt: daysAgo(200) },
  { id: 'st_karnataka', name: 'Karnataka', slug: 'karnataka', description: 'Colleges across Bengaluru and beyond building a trusted campus talent network.', coverColor: '#5E8C78', createdAt: daysAgo(180) },
  { id: 'st_maharashtra', name: 'Maharashtra', slug: 'maharashtra', description: 'Universities and institutes onboarding through the state approval workflow.', coverColor: '#C08A5E', createdAt: daysAgo(150) },
]

const stateSettings: StateSettings[] = states.map((s) => ({ stateId: s.id, requireDocumentReview: true, autoApproveDomain: false, onboardingEnabled: true }))

const courses: Course[] = [
  { id: 'crs_nb_btech', campusId: C.northbridge, name: 'B.Tech', code: 'BTECH', duration: '4 years', degreeType: 'B.Tech', level: 'Undergraduate', description: 'Bachelor of Technology across engineering disciplines.', active: true },
  { id: 'crs_ace_btech', campusId: 'camp_ace', name: 'B.Tech', code: 'BTECH', duration: '4 years', degreeType: 'B.Tech', level: 'Undergraduate', description: 'Undergraduate engineering programme.', active: true },
  { id: 'crs_ace_mtech', campusId: 'camp_ace', name: 'M.Tech', code: 'MTECH', duration: '2 years', degreeType: 'M.Tech', level: 'Postgraduate', description: 'Postgraduate engineering specialisations.', active: true },
  { id: 'crs_ace_mba', campusId: 'camp_ace', name: 'MBA', code: 'MBA', duration: '2 years', degreeType: 'MBA', level: 'Postgraduate', description: 'Master of Business Administration.', active: true },
]

const dept = (id: string, campusId: string, courseId: string, name: string, description: string, imageColor: string): Department => ({ id, campusId, courseId, name, description, imageColor, active: true })
const departments: Department[] = [
  dept('dep_nb_cs', C.northbridge, 'crs_nb_btech', 'Computer Science & Engineering', 'Core computing, software and systems curriculum.', '#7965C1'),
  dept('dep_ace_cse', 'camp_ace', 'crs_ace_btech', 'Computer Science and Engineering', 'Foundations of computing, programming and software engineering.', '#7965C1'),
  dept('dep_ace_aiml', 'camp_ace', 'crs_ace_btech', 'CSE – Artificial Intelligence and Machine Learning', 'Applied AI, machine learning and intelligent systems specialisation.', '#4E7C9C'),
  dept('dep_ace_ds', 'camp_ace', 'crs_ace_btech', 'CSE – Data Science', 'Data engineering, statistics and analytics specialisation.', '#5E8C78'),
  dept('dep_ace_iot', 'camp_ace', 'crs_ace_btech', 'CSE – Internet of Things', 'Embedded connectivity and smart systems specialisation.', '#C08A5E'),
  dept('dep_ace_ece', 'camp_ace', 'crs_ace_btech', 'Electronics and Communication Engineering', 'Electronics, signal processing and communication systems.', '#9A5C73'),
  dept('dep_ace_eee', 'camp_ace', 'crs_ace_btech', 'Electrical and Electronics Engineering', 'Power systems, machines and electrical design.', '#B4774F'),
  dept('dep_ace_civil', 'camp_ace', 'crs_ace_btech', 'Civil Engineering', 'Structures, construction and infrastructure.', '#6B8E7F'),
  dept('dep_ace_mech', 'camp_ace', 'crs_ace_btech', 'Mechanical Engineering', 'Design, manufacturing and thermal systems.', '#4E7C9C'),
]

const sk = (id: string, name: string, category: string, campusId: string, departmentId: string, courseId: string, level = 'Foundational', recommended = true): Skill => ({
  id, name, description: `${name} — recommended skill for ${departments.find((d) => d.id === departmentId)?.name || 'this department'}.`,
  category, campusId, departmentId, courseId, level, active: true, recommended, createdBy: 'usr_deptAIML', createdAt: daysAgo(30),
})

const skills: Skill[] = [
  // CSE
  sk('sk_c', 'C', 'Programming', 'camp_ace', 'dep_ace_cse', 'crs_ace_btech'),
  sk('sk_cpp', 'C++', 'Programming', 'camp_ace', 'dep_ace_cse', 'crs_ace_btech'),
  sk('sk_java', 'Java', 'Programming', 'camp_ace', 'dep_ace_cse', 'crs_ace_btech'),
  sk('sk_python', 'Python', 'Programming', 'camp_ace', 'dep_ace_cse', 'crs_ace_btech'),
  sk('sk_js', 'JavaScript', 'Web', 'camp_ace', 'dep_ace_cse', 'crs_ace_btech'),
  sk('sk_html', 'HTML', 'Web', 'camp_ace', 'dep_ace_cse', 'crs_ace_btech'),
  sk('sk_css', 'CSS', 'Web', 'camp_ace', 'dep_ace_cse', 'crs_ace_btech'),
  sk('sk_react', 'React', 'Web', 'camp_ace', 'dep_ace_cse', 'crs_ace_btech', 'Intermediate'),
  sk('sk_node', 'Node.js', 'Web', 'camp_ace', 'dep_ace_cse', 'crs_ace_btech', 'Intermediate'),
  sk('sk_sql', 'SQL', 'Data', 'camp_ace', 'dep_ace_cse', 'crs_ace_btech'),
  sk('sk_git', 'Git', 'Tools', 'camp_ace', 'dep_ace_cse', 'crs_ace_btech'),
  sk('sk_dsa', 'Data Structures', 'Computer Science', 'camp_ace', 'dep_ace_cse', 'crs_ace_btech'),
  sk('sk_algo', 'Algorithms', 'Computer Science', 'camp_ace', 'dep_ace_cse', 'crs_ace_btech'),
  // CSE-AIML
  sk('sk_aiml_python', 'Python', 'Programming', 'camp_ace', 'dep_ace_aiml', 'crs_ace_btech'),
  sk('sk_ml', 'Machine Learning', 'AI/ML', 'camp_ace', 'dep_ace_aiml', 'crs_ace_btech', 'Intermediate'),
  sk('sk_dl', 'Deep Learning', 'AI/ML', 'camp_ace', 'dep_ace_aiml', 'crs_ace_btech', 'Advanced'),
  sk('sk_tf', 'TensorFlow', 'AI/ML', 'camp_ace', 'dep_ace_aiml', 'crs_ace_btech', 'Intermediate'),
  sk('sk_pt', 'PyTorch', 'AI/ML', 'camp_ace', 'dep_ace_aiml', 'crs_ace_btech', 'Intermediate'),
  sk('sk_nlp', 'Natural Language Processing', 'AI/ML', 'camp_ace', 'dep_ace_aiml', 'crs_ace_btech', 'Advanced'),
  sk('sk_cv', 'Computer Vision', 'AI/ML', 'camp_ace', 'dep_ace_aiml', 'crs_ace_btech', 'Advanced'),
  sk('sk_genai', 'Generative AI', 'AI/ML', 'camp_ace', 'dep_ace_aiml', 'crs_ace_btech', 'Advanced'),
  sk('sk_prompt', 'Prompt Engineering', 'AI/ML', 'camp_ace', 'dep_ace_aiml', 'crs_ace_btech', 'Foundational', false),
  // Data Science
  sk('sk_r', 'R', 'Data', 'camp_ace', 'dep_ace_ds', 'crs_ace_btech'),
  sk('sk_stats', 'Statistics', 'Data', 'camp_ace', 'dep_ace_ds', 'crs_ace_btech'),
  sk('sk_pbi', 'Power BI', 'Data', 'camp_ace', 'dep_ace_ds', 'crs_ace_btech'),
  sk('sk_tableau', 'Tableau', 'Data', 'camp_ace', 'dep_ace_ds', 'crs_ace_btech'),
  sk('sk_viz', 'Data Visualization', 'Data', 'camp_ace', 'dep_ace_ds', 'crs_ace_btech'),
  sk('sk_pandas', 'Pandas', 'Data', 'camp_ace', 'dep_ace_ds', 'crs_ace_btech'),
  sk('sk_numpy', 'NumPy', 'Data', 'camp_ace', 'dep_ace_ds', 'crs_ace_btech'),
  // ECE / EEE / Civil / Mechanical
  sk('sk_embedded', 'Embedded Systems', 'Hardware', 'camp_ace', 'dep_ace_ece', 'crs_ace_btech', 'Intermediate'),
  sk('sk_vlsi', 'VLSI', 'Hardware', 'camp_ace', 'dep_ace_ece', 'crs_ace_btech', 'Advanced'),
  sk('sk_verilog', 'Verilog', 'Hardware', 'camp_ace', 'dep_ace_ece', 'crs_ace_btech', 'Intermediate'),
  sk('sk_matlab', 'MATLAB', 'Tools', 'camp_ace', 'dep_ace_ece', 'crs_ace_btech'),
  sk('sk_iot', 'Internet of Things', 'Hardware', 'camp_ace', 'dep_ace_ece', 'crs_ace_btech', 'Intermediate'),
  sk('sk_pcb', 'PCB Design', 'Hardware', 'camp_ace', 'dep_ace_ece', 'crs_ace_btech', 'Intermediate'),
  sk('sk_power', 'Power Systems', 'Electrical', 'camp_ace', 'dep_ace_eee', 'crs_ace_btech', 'Intermediate'),
  sk('sk_machines', 'Electrical Machines', 'Electrical', 'camp_ace', 'dep_ace_eee', 'crs_ace_btech', 'Intermediate'),
  sk('sk_pe', 'Power Electronics', 'Electrical', 'camp_ace', 'dep_ace_eee', 'crs_ace_btech', 'Advanced'),
  sk('sk_electrical', 'Electrical Design', 'Electrical', 'camp_ace', 'dep_ace_eee', 'crs_ace_btech'),
  sk('sk_plc', 'PLC', 'Electrical', 'camp_ace', 'dep_ace_eee', 'crs_ace_btech', 'Intermediate'),
  sk('sk_autocad', 'AutoCAD', 'Design', 'camp_ace', 'dep_ace_civil', 'crs_ace_btech'),
  sk('sk_revit', 'Revit', 'Design', 'camp_ace', 'dep_ace_civil', 'crs_ace_btech', 'Intermediate'),
  sk('sk_struct', 'Structural Analysis', 'Civil', 'camp_ace', 'dep_ace_civil', 'crs_ace_btech', 'Intermediate'),
  sk('sk_staad', 'STAAD.Pro', 'Civil', 'camp_ace', 'dep_ace_civil', 'crs_ace_btech', 'Intermediate'),
  sk('sk_survey', 'Surveying', 'Civil', 'camp_ace', 'dep_ace_civil', 'crs_ace_btech'),
  sk('sk_solid', 'SolidWorks', 'Design', 'camp_ace', 'dep_ace_mech', 'crs_ace_btech', 'Intermediate'),
  sk('sk_catia', 'CATIA', 'Design', 'camp_ace', 'dep_ace_mech', 'crs_ace_btech', 'Advanced'),
  sk('sk_ansys', 'ANSYS', 'Design', 'camp_ace', 'dep_ace_mech', 'crs_ace_btech', 'Advanced'),
  sk('sk_manufacturing', 'Manufacturing', 'Mechanical', 'camp_ace', 'dep_ace_mech', 'crs_ace_btech'),
  // Northbridge
  sk('sk_nb_python', 'Python', 'Programming', C.northbridge, 'dep_nb_cs', 'crs_nb_btech'),
  sk('sk_nb_react', 'React', 'Web', C.northbridge, 'dep_nb_cs', 'crs_nb_btech', 'Intermediate'),
  sk('sk_nb_sql', 'SQL', 'Data', C.northbridge, 'dep_nb_cs', 'crs_nb_btech'),
  sk('sk_nb_ml', 'Machine Learning', 'AI/ML', C.northbridge, 'dep_nb_cs', 'crs_nb_btech', 'Advanced'),
]

const campusApplications: CampusApplication[] = [
  {
    id: 'app_riverbend', stateId: 'st_telangana', institutionName: 'Riverbend Institute of Technology',
    institutionType: 'Engineering College', district: 'Medchal', address: 'Riverbend Road, Medchal, Telangana 501401',
    website: 'https://riverbend.edu', officialEmail: 'registrar@riverbend.edu', contactPerson: 'Dr. S. Lakshmi',
    contactEmail: 'registrar@riverbend.edu', logoColor: '#8A6FBE', bannerColor: '#A99BEA',
    description: 'A new engineering institute offering programs in computing and electronics, seeking to join the campus marketplace.',
    courses: ['B.Tech', 'M.Tech'], departments: ['Computer Science and Engineering', 'Electronics and Communication Engineering'],
    studentPopulation: '2400', documents: ['affiliation_certificate.pdf', 'gst_registration.pdf'],
    status: 'under_review', applicantName: 'Dr. S. Lakshmi', applicantEmail: 'registrar@riverbend.edu',
    submittedAt: daysAgo(3), updatedAt: daysAgo(1), reviewedBy: 'usr_stateT',
    notes: [{ id: 'note_1', authorId: 'usr_stateT', note: 'Affiliation certificate uploaded. Please add the official course structure.', createdAt: daysAgo(2) }],
  },
  {
    id: 'app_hillside', stateId: 'st_telangana', institutionName: 'Hillside Degree College',
    institutionType: 'Degree College', district: 'Rangareddy', address: 'Hillside Road, Shamshabad, Telangana',
    website: 'https://hillside.edu', officialEmail: 'principal@hillside.edu', contactPerson: 'Prof. M. Reddy',
    contactEmail: 'principal@hillside.edu', logoColor: '#5E8C78', bannerColor: '#DCE8DF',
    description: 'A degree college with strong humanities and commerce programs.',
    courses: ['BA', 'B.Com'], departments: ['English', 'Commerce', 'Economics'], studentPopulation: '1500',
    documents: ['institution_registration.pdf'], status: 'additional_info_required',
    applicantName: 'Prof. M. Reddy', applicantEmail: 'principal@hillside.edu',
    submittedAt: daysAgo(8), updatedAt: daysAgo(2), reviewedBy: 'usr_stateT',
    rejectionReason: 'Please upload the recognised institution identity proof.',
    notes: [{ id: 'note_2', authorId: 'usr_stateT', note: 'Requested institution identity proof before approval.', createdAt: daysAgo(2) }],
  },
]

const adminInvitations: AdminInvitation[] = [
  {
    id: 'inv_karnataka', role: 'state_admin', stateId: 'st_karnataka', email: 'state.karnataka@campus.dev',
    fullName: 'Karnataka State Admin', token: 'demo-invite-karnataka-8f3a', status: 'pending',
    permissions: ['campus_approval', 'campus_admin_creation', 'state_audit'], createdBy: 'usr_super',
    createdAt: daysAgo(4), expiresAt: daysFromNow(7),
  },
  {
    id: 'inv_ace', role: 'campus_admin', campusId: 'camp_ace', stateId: 'st_telangana',
    email: 'aceadmin@campus.dev', fullName: 'Dr. Ramesh Babu', token: 'demo-invite-ace-2b91', status: 'accepted',
    permissions: ['campus_branding', 'course_management', 'department_management', 'user_verification'],
    createdBy: 'usr_stateT', createdAt: daysAgo(60), expiresAt: daysAgo(53),
  },
]

const adminAuditLogs: AdminAuditLog[] = [
  { id: 'aud_1', actorId: 'usr_stateT', actorRole: 'state_admin', stateId: 'st_telangana', action: 'Reviewed campus application', targetType: 'campus_application', targetId: 'app_riverbend', outcome: 'success', metadata: 'status: under_review', createdAt: daysAgo(2) },
  { id: 'aud_2', actorId: 'usr_stateT', actorRole: 'state_admin', stateId: 'st_telangana', action: 'Requested additional information', targetType: 'campus_application', targetId: 'app_hillside', outcome: 'success', reason: 'Missing identity proof', createdAt: daysAgo(2) },
  { id: 'aud_3', actorId: 'usr_aceAdmin', actorRole: 'campus_admin', campusId: 'camp_ace', action: 'Created course', targetType: 'course', targetId: 'crs_ace_btech', outcome: 'success', createdAt: daysAgo(40) },
  { id: 'aud_4', actorId: 'usr_aceAdmin', actorRole: 'campus_admin', campusId: 'camp_ace', action: 'Assigned department admin', targetType: 'user', targetId: 'usr_deptAIML', outcome: 'success', metadata: 'department: CSE-AIML', createdAt: daysAgo(25) },
  { id: 'aud_5', actorId: 'usr_deptAIML', actorRole: 'department_admin', campusId: 'camp_ace', departmentId: 'dep_ace_aiml', action: 'Added skill', targetType: 'skill', targetId: 'sk_genai', outcome: 'success', createdAt: daysAgo(20) },
  { id: 'aud_6', actorId: 'usr_super', actorRole: 'super_admin', action: 'Created state admin invitation', targetType: 'admin_invitation', targetId: 'inv_karnataka', outcome: 'success', createdAt: daysAgo(4) },
  { id: 'aud_7', actorId: 'usr_krao', actorRole: 'campus_admin', campusId: C.northbridge, action: 'Denied cross-campus access', targetType: 'campus', targetId: 'camp_ace', outcome: 'denied', reason: 'Admin scope is Northbridge only', createdAt: daysAgo(1) },
]

const moderationActions: ModerationAction[] = [
  { id: 'ma_1', reportId: 'rep_1', actorId: 'usr_krao', action: 'investigating', note: 'Checking whether the service listing belongs to another campus.', createdAt: daysAgo(1) },
]

// Demand clusters are starter taxonomy, editable by the Platform Owner.
const demandClusters: DemandCluster[] = [
  { id: 'dc_web', name: 'Software & Web Development', description: 'Frontend, backend, full stack and language specialists.', color: '#7965C1', keywords: ['developer', 'frontend', 'backend', 'full stack', 'react', 'python', 'java', 'node'], roles: ['Frontend Developer', 'Backend Developer', 'Full Stack Developer', 'React Developer', 'Node.js Developer', 'Python Developer', 'Java Developer'], active: true },
  { id: 'dc_ai', name: 'AI & Machine Learning', description: 'ML, deep learning, NLP, computer vision and generative AI.', color: '#A99BEA', keywords: ['ai', 'machine learning', 'ml', 'deep learning', 'nlp', 'computer vision', 'generative', 'prompt', 'tensorflow', 'pytorch', 'langchain'], roles: ['AI Engineer', 'Machine Learning Engineer', 'Deep Learning Engineer', 'NLP Engineer', 'Computer Vision Engineer', 'Generative AI Developer', 'Prompt Engineer'], active: true },
  { id: 'dc_data', name: 'Data & Analytics', description: 'Analysis, science, engineering and BI tooling.', color: '#5E8C78', keywords: ['data', 'analyst', 'scientist', 'power bi', 'tableau', 'sql', 'analytics'], roles: ['Data Analyst', 'Data Scientist', 'Data Engineer', 'Power BI Developer', 'Tableau Developer'], active: true },
  { id: 'dc_mobile', name: 'Mobile Development', description: 'Native and cross-platform app specialists.', color: '#C08A5E', keywords: ['android', 'ios', 'flutter', 'react native', 'mobile app'], roles: ['Android Developer', 'iOS Developer', 'Flutter Developer', 'React Native Developer'], active: true },
  { id: 'dc_design', name: 'Design & Creative', description: 'Product design, graphics, branding and video.', color: '#9A5C73', keywords: ['design', 'ui', 'ux', 'graphic', 'logo', 'video', 'motion'], roles: ['UI/UX Designer', 'Graphic Designer', 'Logo Designer', 'Video Editor', 'Motion Graphics Designer'], active: true },
  { id: 'dc_marketing', name: 'Digital Marketing', description: 'SEO, social, content and growth roles.', color: '#B4774F', keywords: ['seo', 'social media', 'content', 'marketing'], roles: ['SEO Specialist', 'Social Media Manager', 'Content Writer', 'Digital Marketing Specialist'], active: true },
  { id: 'dc_engineering', name: 'Engineering & Technical', description: 'Hardware, embedded, VLSI and CAD disciplines.', color: '#4E7C9C', keywords: ['embedded', 'iot', 'vlsi', 'verilog', 'cad', 'autocad'], roles: ['Embedded Systems Developer', 'IoT Developer', 'VLSI Engineer', 'CAD Designer', 'AutoCAD Designer'], active: true },
  { id: 'dc_academic', name: 'Academic & Documentation', description: 'Presentation, writing, research and spreadsheet work.', color: '#6B8E7F', keywords: ['ppt', 'powerpoint', 'technical writer', 'research', 'documentation', 'excel'], roles: ['PPT Designer', 'Technical Writer', 'Research Assistant', 'Documentation Specialist', 'Excel Specialist'], active: true },
]

export function buildSeed(): AppData {
  return {
    campuses: structuredClone(campuses), users: structuredClone(users), projects: structuredClone(projects),
    proposals: structuredClone(proposals), services: structuredClone(services),
    conversations: structuredClone(conversations), messages: structuredClone(messages),
    notifications: structuredClone(notifications), reviews: structuredClone(reviews),
    deliverables: structuredClone(deliverables), categories: structuredClone(categories),
    reports: structuredClone(reports), activityLogs: structuredClone(activityLogs),
    savedProjects: [{ userId: 'usr_aarav', projectId: 'prj_4' }, { userId: 'usr_aarav', projectId: 'prj_7' }],
    states: structuredClone(states), stateSettings: structuredClone(stateSettings),
    campusApplications: structuredClone(campusApplications), courses: structuredClone(courses),
    departments: structuredClone(departments), skills: structuredClone(skills),
    adminInvitations: structuredClone(adminInvitations), adminAuditLogs: structuredClone(adminAuditLogs),
    moderationActions: structuredClone(moderationActions),
    demandEvents: [], // No fabricated demand: events are recorded from real zero-result searches only.
    demandClusters: structuredClone(demandClusters),
  }
}

export const PRIMARY_CAMPUS_ID = C.northbridge
