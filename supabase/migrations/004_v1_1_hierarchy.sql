-- V1.1 — four-level administration hierarchy. ADDITIVE ONLY.
-- Apply after 001_schema.sql, 002_rls.sql and (optionally) 003_seed.sql.
-- Safe to re-run: guarded by IF NOT EXISTS / DROP POLICY IF EXISTS.
-- Neon: replace auth.uid() in helper functions with current_setting('app.user_id', true)::uuid.

-- ---------------------------------------------------------------------------
-- 1. Extend existing tables
-- ---------------------------------------------------------------------------
ALTER TABLE public.users ADD COLUMN IF NOT EXISTS state_id uuid;
ALTER TABLE public.users ADD COLUMN IF NOT EXISTS course_id uuid;
ALTER TABLE public.users ADD COLUMN IF NOT EXISTS department_id uuid;

ALTER TABLE public.campuses ADD COLUMN IF NOT EXISTS state_id uuid;
ALTER TABLE public.campuses ADD COLUMN IF NOT EXISTS logo_url text;
ALTER TABLE public.campuses ADD COLUMN IF NOT EXISTS banner_url text;
ALTER TABLE public.campuses ADD COLUMN IF NOT EXISTS institution_type text NOT NULL DEFAULT 'Other';
ALTER TABLE public.campuses ADD COLUMN IF NOT EXISTS address text NOT NULL DEFAULT '';

ALTER TABLE public.skills ADD COLUMN IF NOT EXISTS description text NOT NULL DEFAULT '';
ALTER TABLE public.skills ADD COLUMN IF NOT EXISTS category text NOT NULL DEFAULT 'General';
ALTER TABLE public.skills ADD COLUMN IF NOT EXISTS department_id uuid;
ALTER TABLE public.skills ADD COLUMN IF NOT EXISTS course_id uuid;
ALTER TABLE public.skills ADD COLUMN IF NOT EXISTS level text NOT NULL DEFAULT 'Foundational';
ALTER TABLE public.skills ADD COLUMN IF NOT EXISTS active boolean NOT NULL DEFAULT true;
ALTER TABLE public.skills ADD COLUMN IF NOT EXISTS recommended boolean NOT NULL DEFAULT true;
ALTER TABLE public.skills ADD COLUMN IF NOT EXISTS created_by uuid;

ALTER TABLE public.departments ADD COLUMN IF NOT EXISTS course_id uuid;
ALTER TABLE public.departments ADD COLUMN IF NOT EXISTS description text NOT NULL DEFAULT '';
ALTER TABLE public.departments ADD COLUMN IF NOT EXISTS image_color text NOT NULL DEFAULT '#7965C1';
ALTER TABLE public.departments ADD COLUMN IF NOT EXISTS active boolean NOT NULL DEFAULT true;

-- ---------------------------------------------------------------------------
-- 2. New tables
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.states (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL UNIQUE,
  slug text NOT NULL UNIQUE,
  description text NOT NULL DEFAULT '',
  cover_color text NOT NULL DEFAULT '#7965C1',
  admin_id uuid,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.state_settings (
  state_id uuid PRIMARY KEY REFERENCES public.states(id) ON DELETE CASCADE,
  require_document_review boolean NOT NULL DEFAULT true,
  auto_approve_domain boolean NOT NULL DEFAULT false,
  onboarding_enabled boolean NOT NULL DEFAULT true,
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.campus_applications (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  state_id uuid NOT NULL REFERENCES public.states(id) ON DELETE RESTRICT,
  institution_name text NOT NULL,
  institution_type text NOT NULL DEFAULT 'Other',
  district text NOT NULL DEFAULT '',
  address text NOT NULL DEFAULT '',
  website text NOT NULL DEFAULT '',
  official_email text NOT NULL DEFAULT '',
  contact_person text NOT NULL DEFAULT '',
  contact_email text NOT NULL,
  logo_url text,
  banner_url text,
  logo_color text NOT NULL DEFAULT '#7965C1',
  banner_color text NOT NULL DEFAULT '#A99BEA',
  description text NOT NULL DEFAULT '',
  courses text[] NOT NULL DEFAULT '{}',
  departments text[] NOT NULL DEFAULT '{}',
  student_population text NOT NULL DEFAULT '',
  documents text[] NOT NULL DEFAULT '{}',
  status text NOT NULL DEFAULT 'submitted' CHECK (status IN
    ('draft','submitted','under_review','additional_info_required','approved','rejected')),
  applicant_name text NOT NULL DEFAULT '',
  applicant_email text NOT NULL,
  submitted_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  reviewed_by uuid,
  decided_at timestamptz,
  rejection_reason text NOT NULL DEFAULT ''
);
CREATE INDEX IF NOT EXISTS idx_applications_state_status ON public.campus_applications(state_id, status, submitted_at DESC);

CREATE TABLE IF NOT EXISTS public.campus_application_notes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  application_id uuid NOT NULL REFERENCES public.campus_applications(id) ON DELETE CASCADE,
  author_id uuid NOT NULL REFERENCES public.users(id),
  note text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.courses (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  campus_id uuid NOT NULL REFERENCES public.campuses(id) ON DELETE CASCADE,
  name text NOT NULL,
  code text NOT NULL DEFAULT '',
  duration text NOT NULL DEFAULT '',
  degree_type text NOT NULL DEFAULT 'B.Tech',
  level text NOT NULL DEFAULT 'Undergraduate',
  description text NOT NULL DEFAULT '',
  active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (campus_id, name)
);

-- departments existed in 001; add the missing FK now that courses exist.
DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'departments_course_id_fkey') THEN
    ALTER TABLE public.departments
      ADD CONSTRAINT departments_course_id_fkey FOREIGN KEY (course_id) REFERENCES public.courses(id) ON DELETE SET NULL;
  END IF;
END $$;

CREATE TABLE IF NOT EXISTS public.department_admins (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  campus_id uuid NOT NULL REFERENCES public.campuses(id) ON DELETE CASCADE,
  department_id uuid NOT NULL REFERENCES public.departments(id) ON DELETE CASCADE,
  user_id uuid NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  assigned_by uuid REFERENCES public.users(id),
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (department_id, user_id)
);

CREATE TABLE IF NOT EXISTS public.department_skills (
  department_id uuid NOT NULL REFERENCES public.departments(id) ON DELETE CASCADE,
  skill_id uuid NOT NULL REFERENCES public.skills(id) ON DELETE CASCADE,
  campus_id uuid NOT NULL REFERENCES public.campuses(id) ON DELETE CASCADE,
  PRIMARY KEY (department_id, skill_id)
);

CREATE TABLE IF NOT EXISTS public.course_skills (
  course_id uuid NOT NULL REFERENCES public.courses(id) ON DELETE CASCADE,
  skill_id uuid NOT NULL REFERENCES public.skills(id) ON DELETE CASCADE,
  campus_id uuid NOT NULL REFERENCES public.campuses(id) ON DELETE CASCADE,
  PRIMARY KEY (course_id, skill_id)
);

-- Extends user_skills with academic context (composite PK from 001 unchanged).
ALTER TABLE public.user_skills ADD COLUMN IF NOT EXISTS course_id uuid;
ALTER TABLE public.user_skills ADD COLUMN IF NOT EXISTS department_id uuid;

CREATE TABLE IF NOT EXISTS public.admin_invitations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  role text NOT NULL CHECK (role IN ('super_admin','state_admin','campus_admin','department_admin')),
  state_id uuid REFERENCES public.states(id) ON DELETE CASCADE,
  campus_id uuid REFERENCES public.campuses(id) ON DELETE CASCADE,
  department_id uuid REFERENCES public.departments(id) ON DELETE CASCADE,
  email text NOT NULL,
  full_name text NOT NULL DEFAULT '',
  token text NOT NULL UNIQUE,
  status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending','accepted','revoked','expired')),
  permissions text[] NOT NULL DEFAULT '{}',
  created_by uuid NOT NULL REFERENCES public.users(id),
  created_at timestamptz NOT NULL DEFAULT now(),
  expires_at timestamptz NOT NULL
);
-- Invitation tokens are write-only to clients; never expose passwords.

CREATE TABLE IF NOT EXISTS public.admin_audit_logs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  actor_id uuid NOT NULL,
  actor_role text NOT NULL,
  state_id uuid,
  campus_id uuid,
  department_id uuid,
  action text NOT NULL,
  target_type text NOT NULL DEFAULT '',
  target_id uuid,
  outcome text NOT NULL CHECK (outcome IN ('success','denied','failed')),
  metadata text NOT NULL DEFAULT '',
  reason text NOT NULL DEFAULT '',
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_audit_scope ON public.admin_audit_logs(state_id, campus_id, department_id, created_at DESC);

CREATE TABLE IF NOT EXISTS public.moderation_actions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  report_id uuid NOT NULL REFERENCES public.reports(id) ON DELETE CASCADE,
  actor_id uuid NOT NULL REFERENCES public.users(id),
  action text NOT NULL CHECK (action IN ('opened','investigating','escalated','resolved','dismissed','suspended')),
  note text NOT NULL DEFAULT '',
  created_at timestamptz NOT NULL DEFAULT now()
);

-- ---------------------------------------------------------------------------
-- 3. Authorization helpers
-- ---------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.is_state_admin_of(p_state uuid)
RETURNS boolean LANGUAGE sql STABLE AS $$
  SELECT public.is_super() OR EXISTS (
    SELECT 1 FROM public.users u
    WHERE u.id = public.current_app_user_id() AND u.role = 'state_admin'
      AND u.state_id = p_state AND u.verification_status = 'verified'
  )
$$;

CREATE OR REPLACE FUNCTION public.is_campus_admin_of(p_campus uuid)
RETURNS boolean LANGUAGE sql STABLE AS $$
  SELECT public.is_super() OR EXISTS (
    SELECT 1 FROM public.users u
    WHERE u.id = public.current_app_user_id() AND u.role = 'campus_admin'
      AND u.campus_id = p_campus AND u.verification_status = 'verified'
  ) OR EXISTS (
    SELECT 1 FROM public.users u
    WHERE u.id = public.current_app_user_id() AND u.role = 'state_admin'
      AND u.state_id = (SELECT state_id FROM public.campuses WHERE id = p_campus)
  )
$$;

CREATE OR REPLACE FUNCTION public.is_department_admin_of(p_campus uuid, p_department uuid)
RETURNS boolean LANGUAGE sql STABLE AS $$
  SELECT public.is_campus_admin_of(p_campus) OR EXISTS (
    SELECT 1 FROM public.department_admins a
    WHERE a.user_id = public.current_app_user_id() AND a.campus_id = p_campus AND a.department_id = p_department
  )
$$;

-- ---------------------------------------------------------------------------
-- 4. RLS policies (additive; existing policies untouched)
-- ---------------------------------------------------------------------------
ALTER TABLE public.states ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.state_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.campus_applications ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.campus_application_notes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.courses ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.department_admins ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.department_skills ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.course_skills ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.admin_invitations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.admin_audit_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.moderation_actions ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS st_read ON public.states;
CREATE POLICY st_read ON public.states FOR SELECT USING (true);
DROP POLICY IF EXISTS st_write ON public.states;
CREATE POLICY st_write ON public.states FOR ALL USING (public.is_super()) WITH CHECK (public.is_super());

DROP POLICY IF EXISTS sts_read ON public.state_settings;
CREATE POLICY sts_read ON public.state_settings FOR SELECT USING (public.is_state_admin_of(state_id) OR public.is_super());
DROP POLICY IF EXISTS sts_write ON public.state_settings;
CREATE POLICY sts_write ON public.state_settings FOR ALL USING (public.is_super()) WITH CHECK (public.is_super());

DROP POLICY IF EXISTS app_read ON public.campus_applications;
CREATE POLICY app_read ON public.campus_applications FOR SELECT USING (
  public.is_state_admin_of(state_id) OR applicant_email = (SELECT email FROM public.users WHERE id = public.current_app_user_id())
);
DROP POLICY IF EXISTS app_insert ON public.campus_applications;
-- Public submissions must go through a SECURITY DEFINER RPC that validates input;
-- direct anon INSERTs are intentionally blocked.
CREATE POLICY app_insert ON public.campus_applications FOR INSERT WITH CHECK (
  applicant_email = (SELECT email FROM public.users WHERE id = public.current_app_user_id())
);
DROP POLICY IF EXISTS app_update ON public.campus_applications;
CREATE POLICY app_update ON public.campus_applications FOR UPDATE USING (
  public.is_state_admin_of(state_id) OR applicant_email = (SELECT email FROM public.users WHERE id = public.current_app_user_id())
) WITH CHECK (
  public.is_state_admin_of(state_id) OR applicant_email = (SELECT email FROM public.users WHERE id = public.current_app_user_id())
);

DROP POLICY IF EXISTS note_read ON public.campus_application_notes;
CREATE POLICY note_read ON public.campus_application_notes FOR SELECT USING (
  public.is_state_admin_of((SELECT state_id FROM public.campus_applications WHERE id = application_id))
);
DROP POLICY IF EXISTS note_write ON public.campus_application_notes;
CREATE POLICY note_write ON public.campus_application_notes FOR ALL USING (
  public.is_state_admin_of((SELECT state_id FROM public.campus_applications WHERE id = application_id))
) WITH CHECK (
  public.is_state_admin_of((SELECT state_id FROM public.campus_applications WHERE id = application_id))
);

DROP POLICY IF EXISTS course_read ON public.courses;
CREATE POLICY course_read ON public.courses FOR SELECT USING (public.is_member_of(campus_id));
DROP POLICY IF EXISTS course_write ON public.courses;
CREATE POLICY course_write ON public.courses FOR ALL USING (public.is_campus_admin_of(campus_id)) WITH CHECK (public.is_campus_admin_of(campus_id));

DROP POLICY IF EXISTS dept_read_v11 ON public.departments;
CREATE POLICY dept_read_v11 ON public.departments FOR SELECT USING (public.is_member_of(campus_id));
DROP POLICY IF EXISTS dept_write_v11 ON public.departments;
CREATE POLICY dept_write_v11 ON public.departments FOR ALL USING (public.is_campus_admin_of(campus_id)) WITH CHECK (public.is_campus_admin_of(campus_id));

DROP POLICY IF EXISTS da_read ON public.department_admins;
CREATE POLICY da_read ON public.department_admins FOR SELECT USING (public.is_campus_admin_of(campus_id));
DROP POLICY IF EXISTS da_write ON public.department_admins;
CREATE POLICY da_write ON public.department_admins FOR ALL USING (public.is_campus_admin_of(campus_id)) WITH CHECK (public.is_campus_admin_of(campus_id));

DROP POLICY IF EXISTS ds_read ON public.department_skills;
CREATE POLICY ds_read ON public.department_skills FOR SELECT USING (public.is_member_of(campus_id));
DROP POLICY IF EXISTS ds_write ON public.department_skills;
CREATE POLICY ds_write ON public.department_skills FOR ALL USING (public.is_department_admin_of(campus_id, department_id)) WITH CHECK (public.is_department_admin_of(campus_id, department_id));

DROP POLICY IF EXISTS cs_read ON public.course_skills;
CREATE POLICY cs_read ON public.course_skills FOR SELECT USING (public.is_member_of(campus_id));
DROP POLICY IF EXISTS cs_write ON public.course_skills;
CREATE POLICY cs_write ON public.course_skills FOR ALL USING (public.is_campus_admin_of(campus_id)) WITH CHECK (public.is_campus_admin_of(campus_id));

DROP POLICY IF EXISTS inv_read ON public.admin_invitations;
CREATE POLICY inv_read ON public.admin_invitations FOR SELECT USING (
  public.is_super() OR public.is_state_admin_of(state_id) OR public.is_campus_admin_of(campus_id)
);
DROP POLICY IF EXISTS inv_insert ON public.admin_invitations;
CREATE POLICY inv_insert ON public.admin_invitations FOR INSERT WITH CHECK (
  public.is_super() OR public.is_state_admin_of(state_id) OR public.is_campus_admin_of(campus_id)
);
DROP POLICY IF EXISTS inv_update ON public.admin_invitations;
CREATE POLICY inv_update ON public.admin_invitations FOR UPDATE USING (
  public.is_super() OR public.is_state_admin_of(state_id) OR created_by = public.current_app_user_id()
);

DROP POLICY IF EXISTS audit_read ON public.admin_audit_logs;
CREATE POLICY audit_read ON public.admin_audit_logs FOR SELECT USING (
  public.is_super() OR public.is_state_admin_of(state_id) OR public.is_campus_admin_of(campus_id)
  OR public.is_department_admin_of(campus_id, department_id)
);
DROP POLICY IF EXISTS audit_insert ON public.admin_audit_logs;
CREATE POLICY audit_insert ON public.admin_audit_logs FOR INSERT WITH CHECK (
  actor_id = public.current_app_user_id()
);
-- Intentionally no UPDATE or DELETE policy: audit entries are append-only.

DROP POLICY IF EXISTS ma_read ON public.moderation_actions;
CREATE POLICY ma_read ON public.moderation_actions FOR SELECT USING (
  public.is_admin_of((SELECT campus_id FROM public.reports WHERE id = report_id))
);
DROP POLICY IF EXISTS ma_insert ON public.moderation_actions;
CREATE POLICY ma_insert ON public.moderation_actions FOR INSERT WITH CHECK (
  public.is_admin_of((SELECT campus_id FROM public.reports WHERE id = report_id))
);

-- Role/tenant columns on users may only be written by super/state/campus admins.
DROP POLICY IF EXISTS users_admin_scope_v11 ON public.users;
CREATE POLICY users_admin_scope_v11 ON public.users FOR UPDATE
  USING (public.is_super() OR public.is_state_admin_of(state_id) OR public.is_campus_admin_of(campus_id))
  WITH CHECK (public.is_super() OR public.is_state_admin_of(state_id) OR public.is_campus_admin_of(campus_id));
