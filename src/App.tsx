import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom'
import type { ReactNode } from 'react'
import { AppProvider, useApp } from './context/AppContext'
import { AdminLayout, AppLayout, PublicLayout } from './components/layout'
import { EmptyState } from './components/ui'
import { LockKeyhole } from 'lucide-react'
import { Link } from 'react-router-dom'
import Landing from './pages/public/Landing'
import { ExploreFreelancers, ExploreProjects, ExploreServices } from './pages/public/Explore'
import { About, HowItWorks, Login, Register } from './pages/public/Auth'
import Dashboard from './pages/app/Dashboard'
import { MyProjects, MyProposals, PostProject, ProjectDetails, SavedProjects, SubmitProposal } from './pages/app/Projects'
import { MyServices, PostService } from './pages/app/Services'
import QuickTasks from './pages/app/QuickTasks'
import { EditProfile, FreelancerProfile, MyProfile, PortfolioManager } from './pages/app/Profile'
import { Messages, Notifications, Settings } from './pages/app/Communication'
import { AdminPage } from './pages/admin'
import {
  AdminHome, CampusApplications, AdminInvitations, AuditLogs, CampusSetup,
  SkillsManager, ModerationCenter, StateProfileManager,
} from './pages/admin/V11'
import {
  StateProfilePage, CampusProfilePage, CampusApplyPage, InviteAcceptPage,
} from './pages/public/V11'
import ProfileAudit from './pages/admin/V12'
import DemandIntelligence from './pages/admin/Demand'
import { ContactPage, PrivacyPage, TermsPage } from './pages/public/V12'
import Overview from './pages/public/Overview'
import Impact from './pages/public/Impact'
import DemoGuidePage from './pages/public/DemoGuidePage'
import PitchScriptPage from './pages/public/PitchScriptPage'
import DemoGuide from './components/shared/DemoGuide'

function RequireAuth({ children }: { children: ReactNode }) {
  const { currentUser } = useApp()
  const location = useLocation()
  if (!currentUser) return <Navigate to="/login" replace state={{ from: location.pathname }} />
  return <>{children}</>
}

function RequireRole({ roles, children }: { roles: string[]; children: ReactNode }) {
  const { currentUser } = useApp()
  if (!currentUser || !roles.includes(currentUser.role)) return <EmptyState icon={<LockKeyhole size={24} />} title="Access restricted" description="You do not have permission to view this area." action={<Link to="/app/dashboard" className="btn-primary">Back to dashboard</Link>} />
  return <>{children}</>
}

function AppRoutes() {
  return <Routes>
    <Route element={<PublicLayout />}>
      <Route index element={<Landing />} />
      <Route path="projects" element={<ExploreProjects />} />
      <Route path="projects/:id" element={<ProjectDetails />} />
      <Route path="freelancers" element={<ExploreFreelancers />} />
      <Route path="freelancers/:id" element={<FreelancerProfile />} />
      <Route path="services" element={<ExploreServices />} />
      <Route path="about" element={<About />} />
      <Route path="overview" element={<Overview />} />
      <Route path="impact" element={<Impact />} />
      <Route path="demo-guide" element={<DemoGuidePage />} />
      <Route path="pitch-script" element={<PitchScriptPage />} />
      <Route path="pitch-deck" element={<Overview />} />
      <Route path="how-it-works" element={<HowItWorks />} />
      <Route path="login" element={<Login />} />
      <Route path="register" element={<Register />} />
      <Route path="faculty-quick-tasks" element={<RequireAuth><Navigate to="/app/quick-tasks" replace /></RequireAuth>} />
      <Route path="campus/apply" element={<CampusApplyPage />} />
      <Route path="campus/:slug" element={<CampusProfilePage />} />
      <Route path="states/:slug" element={<StateProfilePage />} />
      <Route path="invite/:token" element={<InviteAcceptPage />} />
      <Route path="contact" element={<ContactPage />} />
      <Route path="privacy" element={<PrivacyPage />} />
      <Route path="terms" element={<TermsPage />} />
    </Route>

    <Route path="app" element={<RequireAuth><AppLayout /></RequireAuth>}>
      <Route path="dashboard" element={<Dashboard />} />
      <Route path="projects" element={<ExploreProjects />} />
      <Route path="projects/:id/apply" element={<SubmitProposal />} />
      <Route path="freelancers" element={<ExploreFreelancers />} />
      <Route path="freelancers/:id" element={<FreelancerProfile />} />
      <Route path="services" element={<ExploreServices />} />
      <Route path="my-projects" element={<MyProjects />} />
      <Route path="my-proposals" element={<MyProposals />} />
      <Route path="saved" element={<SavedProjects />} />
      <Route path="post-project" element={<PostProject />} />
      <Route path="post-service" element={<PostService />} />
      <Route path="my-services" element={<MyServices />} />
      <Route path="quick-tasks" element={<QuickTasks />} />
      <Route path="profile" element={<MyProfile />} />
      <Route path="edit-profile" element={<EditProfile />} />
      <Route path="portfolio" element={<PortfolioManager />} />
      <Route path="messages" element={<Messages />} />
      <Route path="notifications" element={<Notifications />} />
      <Route path="settings" element={<Settings />} />
    </Route>

    <Route path="admin" element={<RequireAuth><RequireRole roles={['super_admin', 'state_admin', 'campus_admin', 'department_admin']}><AdminLayout /></RequireRole></RequireAuth>}>
      <Route index element={<AdminHome />} />
      <Route path="applications" element={<RequireRole roles={['super_admin', 'state_admin']}><CampusApplications /></RequireRole>} />
      <Route path="invitations" element={<AdminInvitations />} />
      <Route path="audit" element={<AuditLogs />} />
      <Route path="profile-audit" element={<ProfileAudit />} />
      <Route path="demand" element={<RequireRole roles={['super_admin', 'state_admin']}><DemandIntelligence /></RequireRole>} />
      <Route path="campus-setup" element={<RequireRole roles={['super_admin', 'campus_admin']}><CampusSetup /></RequireRole>} />
      <Route path="skills" element={<RequireRole roles={['super_admin', 'campus_admin', 'department_admin']}><SkillsManager /></RequireRole>} />
      <Route path="moderation-center" element={<ModerationCenter />} />
      <Route path="state-profile" element={<RequireRole roles={['state_admin', 'super_admin']}><StateProfileManager /></RequireRole>} />
      <Route path="users" element={<AdminPage page="users" />} />
      <Route path="verifications" element={<AdminPage page="verifications" />} />
      <Route path="projects" element={<AdminPage page="projects" />} />
      <Route path="services" element={<AdminPage page="services" />} />
      <Route path="categories" element={<AdminPage page="categories" />} />
      <Route path="reports" element={<AdminPage page="reports" />} />
      <Route path="analytics" element={<AdminPage page="analytics" />} />
      <Route path="campuses" element={<RequireRole roles={['super_admin']}><AdminPage page="campuses" /></RequireRole>} />
      <Route path="settings" element={<AdminPage page="settings" />} />
    </Route>

    <Route path="*" element={<EmptyState icon={<LockKeyhole size={24} />} title="Page not found" description="The page you are looking for does not exist." action={<Link to="/" className="btn-primary">Go home</Link>} />} />
  </Routes>
}

export default function App() {
  return <BrowserRouter><AppProvider><AppRoutes /><DemoGuide /></AppProvider></BrowserRouter>
}
