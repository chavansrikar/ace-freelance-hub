-- V1.2 — Academic user classification and profile auditing. ADDITIVE ONLY.
-- Apply after 001 → 002 → 003 → 004. Safe to re-run.

-- Short professional introduction displayed on profile cards.
ALTER TABLE public.users ADD COLUMN IF NOT EXISTS intro text NOT NULL DEFAULT '';

-- Fast dependent-dropdown lookups and scoped profile auditing.
CREATE INDEX IF NOT EXISTS idx_users_academic ON public.users(state_id, campus_id, course_id, department_id);
CREATE INDEX IF NOT EXISTS idx_users_role_status ON public.users(role, verification_status);
CREATE INDEX IF NOT EXISTS idx_user_skills_skill ON public.user_skills(skill_id);

-- Keep the academic identity columns consistent with the hierarchy.
DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'users_state_id_fkey') THEN
    ALTER TABLE public.users ADD CONSTRAINT users_state_id_fkey
      FOREIGN KEY (state_id) REFERENCES public.states(id) ON DELETE SET NULL;
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'users_course_id_fkey') THEN
    ALTER TABLE public.users ADD CONSTRAINT users_course_id_fkey
      FOREIGN KEY (course_id) REFERENCES public.courses(id) ON DELETE SET NULL;
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'users_department_id_fkey') THEN
    ALTER TABLE public.users ADD CONSTRAINT users_department_id_fkey
      FOREIGN KEY (department_id) REFERENCES public.departments(id) ON DELETE SET NULL;
  END IF;
END $$;

-- State admins can inspect profiles across their assigned state.
DROP POLICY IF EXISTS users_state_read_v12 ON public.users;
CREATE POLICY users_state_read_v12 ON public.users FOR SELECT
  USING (public.is_state_admin_of(state_id));

-- Department admins can inspect profiles in their assigned department.
DROP POLICY IF EXISTS users_dept_read_v12 ON public.users;
CREATE POLICY users_dept_read_v12 ON public.users FOR SELECT
  USING (public.is_department_admin_of(campus_id, department_id));

-- Registration is not proof of verified membership: only administrators may
-- move verification_status to 'verified' (existing escalation guard in 002_rls.sql
-- remains in force). This policy documents the V1.2 rule explicitly.
DROP POLICY IF EXISTS users_verification_admin_v12 ON public.users;
CREATE POLICY users_verification_admin_v12 ON public.users FOR UPDATE
  USING (
    public.is_super()
    OR public.is_state_admin_of(state_id)
    OR public.is_campus_admin_of(campus_id)
  )
  WITH CHECK (
    public.is_super()
    OR public.is_state_admin_of(state_id)
    OR public.is_campus_admin_of(campus_id)
  );

-- Public profile fields: keep personal contact and verification documents private.
-- Enforced in the application; RLS above limits which profiles an admin can read.
