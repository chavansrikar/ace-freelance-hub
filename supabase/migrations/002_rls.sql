-- Row Level Security — tenant isolation and role-based access.
-- Supabase flavour (uses auth.uid()). For Neon, replace auth.uid() with
-- nullif(current_setting('app.user_id', true),'')::uuid set per request.

CREATE OR REPLACE FUNCTION public.current_app_user_id()
RETURNS uuid LANGUAGE sql STABLE AS $$ SELECT auth.uid() $$;

CREATE OR REPLACE FUNCTION public.campus_of(p_user uuid)
RETURNS uuid LANGUAGE sql STABLE AS $$
  SELECT campus_id FROM public.users WHERE id = p_user LIMIT 1
$$;

CREATE OR REPLACE FUNCTION public.is_super()
RETURNS boolean LANGUAGE sql STABLE AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.campus_admins a
    WHERE a.user_id = public.current_app_user_id() AND a.level = 'super'
  )
$$;

CREATE OR REPLACE FUNCTION public.is_member_of(p_campus uuid)
RETURNS boolean LANGUAGE sql STABLE AS $$
  SELECT public.is_super() OR EXISTS (
    SELECT 1 FROM public.users u
    WHERE u.id = public.current_app_user_id()
      AND u.campus_id = p_campus
      AND u.verification_status <> 'suspended'
  )
$$;

CREATE OR REPLACE FUNCTION public.is_admin_of(p_campus uuid)
RETURNS boolean LANGUAGE sql STABLE AS $$
  SELECT public.is_super() OR EXISTS (
    SELECT 1 FROM public.campus_admins a
    WHERE a.user_id = public.current_app_user_id()
      AND a.campus_id = p_campus
      AND a.level = 'campus'
  )
$$;

-- Enable RLS everywhere.
DO $$
DECLARE t text;
BEGIN
  FOREACH t IN ARRAY ARRAY[
    'campuses','campus_domains','campus_settings','platform_settings','users','user_profiles',
    'user_verifications','campus_admins','departments','skills','user_skills','portfolios',
    'portfolio_items','project_categories','service_categories','projects','project_skills',
    'project_attachments','proposals','services','service_attachments','project_invitations',
    'conversations','conversation_members','messages','message_attachments',
    'project_deliverables','reviews','saved_projects','notifications','reports','admin_activity_logs'
  ] LOOP
    EXECUTE format('ALTER TABLE public.%I ENABLE ROW LEVEL SECURITY', t);
  END LOOP;
END $$;

-- Campuses ------------------------------------------------------------------
DROP POLICY IF EXISTS campus_read ON public.campuses;
CREATE POLICY campus_read ON public.campuses FOR SELECT
  USING (public.is_member_of(id) OR public.is_super() OR status = 'active');
DROP POLICY IF EXISTS campus_super_write ON public.campuses;
CREATE POLICY campus_super_write ON public.campuses FOR ALL
  USING (public.is_super()) WITH CHECK (public.is_super());

-- Campus configuration -------------------------------------------------------
DROP POLICY IF EXISTS campus_cfg_read ON public.campus_domains;
CREATE POLICY campus_cfg_read ON public.campus_domains FOR SELECT USING (public.is_member_of(campus_id));
DROP POLICY IF EXISTS campus_cfg_write ON public.campus_domains;
CREATE POLICY campus_cfg_write ON public.campus_domains FOR ALL
  USING (public.is_admin_of(campus_id)) WITH CHECK (public.is_admin_of(campus_id));

DROP POLICY IF EXISTS campus_settings_read ON public.campus_settings;
CREATE POLICY campus_settings_read ON public.campus_settings FOR SELECT USING (public.is_member_of(campus_id));
DROP POLICY IF EXISTS campus_settings_write ON public.campus_settings;
CREATE POLICY campus_settings_write ON public.campus_settings FOR ALL
  USING (public.is_admin_of(campus_id)) WITH CHECK (public.is_admin_of(campus_id));

DROP POLICY IF EXISTS platform_settings_read ON public.platform_settings;
CREATE POLICY platform_settings_read ON public.platform_settings FOR SELECT USING (true);
DROP POLICY IF EXISTS platform_settings_write ON public.platform_settings;
CREATE POLICY platform_settings_write ON public.platform_settings FOR ALL
  USING (public.is_super()) WITH CHECK (public.is_super());

-- Users ---------------------------------------------------------------------
DROP POLICY IF EXISTS users_read ON public.users;
CREATE POLICY users_read ON public.users FOR SELECT
  USING (id = public.current_app_user_id() OR public.is_member_of(campus_id) OR public.is_super());
DROP POLICY IF EXISTS users_self_insert ON public.users;
CREATE POLICY users_self_insert ON public.users FOR INSERT
  WITH CHECK (
    campus_id IN (SELECT id FROM public.campuses WHERE status = 'active')
    AND role IN ('student','faculty','alumni')
    AND verification_status = 'pending'
  );
DROP POLICY IF EXISTS users_self_update ON public.users;
CREATE POLICY users_self_update ON public.users FOR UPDATE
  USING (id = public.current_app_user_id() OR public.is_admin_of(campus_id))
  WITH CHECK (
    CASE WHEN id = public.current_app_user_id() AND NOT public.is_admin_of(campus_id)
      THEN role IN ('student','faculty','alumni') AND verification_status <> 'verified'
      ELSE true END
  );
-- NOTE: role and verification_status changes must go through a SECURITY DEFINER
-- admin function or the admin policies above; never trust a client role field.

-- Profiles / verification / admins ------------------------------------------
DROP POLICY IF EXISTS profiles_read ON public.user_profiles;
CREATE POLICY profiles_read ON public.user_profiles FOR SELECT USING (public.is_member_of(campus_id));
DROP POLICY IF EXISTS profiles_write ON public.user_profiles;
CREATE POLICY profiles_write ON public.user_profiles FOR ALL
  USING (user_id = public.current_app_user_id() OR public.is_admin_of(campus_id))
  WITH CHECK (user_id = public.current_app_user_id() OR public.is_admin_of(campus_id));

DROP POLICY IF EXISTS verifications_read ON public.user_verifications;
CREATE POLICY verifications_read ON public.user_verifications FOR SELECT
  USING (user_id = public.current_app_user_id() OR public.is_admin_of(campus_id));
DROP POLICY IF EXISTS verifications_admin ON public.user_verifications;
CREATE POLICY verifications_admin ON public.user_verifications FOR ALL
  USING (public.is_admin_of(campus_id)) WITH CHECK (public.is_admin_of(campus_id));

DROP POLICY IF EXISTS admins_read ON public.campus_admins;
CREATE POLICY admins_read ON public.campus_admins FOR SELECT USING (public.is_member_of(campus_id));
DROP POLICY IF EXISTS admins_super ON public.campus_admins;
CREATE POLICY admins_super ON public.campus_admins FOR ALL
  USING (public.is_super()) WITH CHECK (public.is_super());

-- Skills / departments / categories ----------------------------------------
DROP POLICY IF EXISTS depts_read ON public.departments;
CREATE POLICY depts_read ON public.departments FOR SELECT USING (public.is_member_of(campus_id));
DROP POLICY IF EXISTS depts_write ON public.departments;
CREATE POLICY depts_write ON public.departments FOR ALL
  USING (public.is_admin_of(campus_id)) WITH CHECK (public.is_admin_of(campus_id));

DROP POLICY IF EXISTS skills_read ON public.skills;
CREATE POLICY skills_read ON public.skills FOR SELECT USING (true);
DROP POLICY IF EXISTS skills_write ON public.skills;
CREATE POLICY skills_write ON public.skills FOR ALL USING (public.is_super()) WITH CHECK (public.is_super());

DROP POLICY IF EXISTS cat_read ON public.project_categories;
CREATE POLICY cat_read ON public.project_categories FOR SELECT
  USING (campus_id IS NULL OR public.is_member_of(campus_id));
DROP POLICY IF EXISTS cat_write ON public.project_categories;
CREATE POLICY cat_write ON public.project_categories FOR ALL
  USING (public.is_admin_of(campus_id)) WITH CHECK (public.is_admin_of(campus_id));

DROP POLICY IF EXISTS svc_cat_read ON public.service_categories;
CREATE POLICY svc_cat_read ON public.service_categories FOR SELECT
  USING (campus_id IS NULL OR public.is_member_of(campus_id));
DROP POLICY IF EXISTS svc_cat_write ON public.service_categories;
CREATE POLICY svc_cat_write ON public.service_categories FOR ALL
  USING (public.is_admin_of(campus_id)) WITH CHECK (public.is_admin_of(campus_id));

-- Portfolios & user skills --------------------------------------------------
DROP POLICY IF EXISTS user_skills_read ON public.user_skills;
CREATE POLICY user_skills_read ON public.user_skills FOR SELECT USING (public.is_member_of(campus_id));
DROP POLICY IF EXISTS user_skills_write ON public.user_skills;
CREATE POLICY user_skills_write ON public.user_skills FOR ALL
  USING (user_id = public.current_app_user_id()) WITH CHECK (user_id = public.current_app_user_id());

DROP POLICY IF EXISTS portfolios_read ON public.portfolios;
CREATE POLICY portfolios_read ON public.portfolios FOR SELECT USING (public.is_member_of(campus_id));
DROP POLICY IF EXISTS portfolios_write ON public.portfolios;
CREATE POLICY portfolios_write ON public.portfolios FOR ALL
  USING (user_id = public.current_app_user_id()) WITH CHECK (user_id = public.current_app_user_id());

DROP POLICY IF EXISTS portfolio_items_read ON public.portfolio_items;
CREATE POLICY portfolio_items_read ON public.portfolio_items FOR SELECT USING (public.is_member_of(campus_id));
DROP POLICY IF EXISTS portfolio_items_write ON public.portfolio_items;
CREATE POLICY portfolio_items_write ON public.portfolio_items FOR ALL
  USING (public.is_member_of(campus_id) AND EXISTS (
    SELECT 1 FROM public.portfolios p WHERE p.id = portfolio_id AND p.user_id = public.current_app_user_id()
  ))
  WITH CHECK (public.is_member_of(campus_id) AND EXISTS (
    SELECT 1 FROM public.portfolios p WHERE p.id = portfolio_id AND p.user_id = public.current_app_user_id()
  ));

-- Projects ------------------------------------------------------------------
DROP POLICY IF EXISTS projects_read ON public.projects;
CREATE POLICY projects_read ON public.projects FOR SELECT USING (public.is_member_of(campus_id));
DROP POLICY IF EXISTS projects_insert ON public.projects;
CREATE POLICY projects_insert ON public.projects FOR INSERT WITH CHECK (
  owner_id = public.current_app_user_id() AND public.is_member_of(campus_id)
);
DROP POLICY IF EXISTS projects_update ON public.projects;
CREATE POLICY projects_update ON public.projects FOR UPDATE USING (
  owner_id = public.current_app_user_id() OR public.is_admin_of(campus_id)
);
DROP POLICY IF EXISTS projects_delete ON public.projects;
CREATE POLICY projects_delete ON public.projects FOR DELETE USING (
  owner_id = public.current_app_user_id() OR public.is_admin_of(campus_id)
);

DROP POLICY IF EXISTS project_skills_read ON public.project_skills;
CREATE POLICY project_skills_read ON public.project_skills FOR SELECT USING (public.is_member_of(campus_id));
DROP POLICY IF EXISTS project_skills_write ON public.project_skills;
CREATE POLICY project_skills_write ON public.project_skills FOR ALL USING (
  EXISTS (SELECT 1 FROM public.projects p WHERE p.id = project_id AND p.owner_id = public.current_app_user_id())
) WITH CHECK (
  EXISTS (SELECT 1 FROM public.projects p WHERE p.id = project_id AND p.owner_id = public.current_app_user_id())
);

DROP POLICY IF EXISTS project_attachments_read ON public.project_attachments;
CREATE POLICY project_attachments_read ON public.project_attachments FOR SELECT USING (public.is_member_of(campus_id));
DROP POLICY IF EXISTS project_attachments_write ON public.project_attachments;
CREATE POLICY project_attachments_write ON public.project_attachments FOR ALL USING (
  EXISTS (SELECT 1 FROM public.projects p WHERE p.id = project_id AND p.owner_id = public.current_app_user_id())
) WITH CHECK (
  EXISTS (SELECT 1 FROM public.projects p WHERE p.id = project_id AND p.owner_id = public.current_app_user_id())
);

-- Proposals -----------------------------------------------------------------
DROP POLICY IF EXISTS proposals_read ON public.proposals;
CREATE POLICY proposals_read ON public.proposals FOR SELECT USING (
  public.is_admin_of(campus_id)
  OR freelancer_id = public.current_app_user_id()
  OR EXISTS (SELECT 1 FROM public.projects p WHERE p.id = project_id AND p.owner_id = public.current_app_user_id())
);
DROP POLICY IF EXISTS proposals_insert ON public.proposals;
CREATE POLICY proposals_insert ON public.proposals FOR INSERT WITH CHECK (
  freelancer_id = public.current_app_user_id()
  AND public.is_member_of(campus_id)
  AND EXISTS (SELECT 1 FROM public.projects p WHERE p.id = project_id AND p.status = 'open')
);
-- Only the project owner may change proposal status.
DROP POLICY IF EXISTS proposals_owner_update ON public.proposals;
CREATE POLICY proposals_owner_update ON public.proposals FOR UPDATE USING (
  EXISTS (SELECT 1 FROM public.projects p WHERE p.id = project_id AND p.owner_id = public.current_app_user_id())
);

-- Services ------------------------------------------------------------------
DROP POLICY IF EXISTS services_read ON public.services;
CREATE POLICY services_read ON public.services FOR SELECT USING (public.is_member_of(campus_id));
DROP POLICY IF EXISTS services_write ON public.services;
CREATE POLICY services_write ON public.services FOR ALL
  USING (freelancer_id = public.current_app_user_id() OR public.is_admin_of(campus_id))
  WITH CHECK (freelancer_id = public.current_app_user_id());

DROP POLICY IF EXISTS service_attachments_read ON public.service_attachments;
CREATE POLICY service_attachments_read ON public.service_attachments FOR SELECT USING (public.is_member_of(campus_id));
DROP POLICY IF EXISTS service_attachments_write ON public.service_attachments;
CREATE POLICY service_attachments_write ON public.service_attachments FOR ALL USING (
  EXISTS (SELECT 1 FROM public.services s WHERE s.id = service_id AND s.freelancer_id = public.current_app_user_id())
) WITH CHECK (
  EXISTS (SELECT 1 FROM public.services s WHERE s.id = service_id AND s.freelancer_id = public.current_app_user_id())
);

DROP POLICY IF EXISTS invitations_read ON public.project_invitations;
CREATE POLICY invitations_read ON public.project_invitations FOR SELECT USING (
  freelancer_id = public.current_app_user_id()
  OR EXISTS (SELECT 1 FROM public.projects p WHERE p.id = project_id AND p.owner_id = public.current_app_user_id())
);
DROP POLICY IF EXISTS invitations_write ON public.project_invitations;
CREATE POLICY invitations_write ON public.project_invitations FOR ALL USING (
  EXISTS (SELECT 1 FROM public.projects p WHERE p.id = project_id AND p.owner_id = public.current_app_user_id())
) WITH CHECK (
  EXISTS (SELECT 1 FROM public.projects p WHERE p.id = project_id AND p.owner_id = public.current_app_user_id())
);

-- Messaging: membership is the authority, not just campus -------------------
DROP POLICY IF EXISTS conv_read ON public.conversations;
CREATE POLICY conv_read ON public.conversations FOR SELECT USING (
  public.is_super() OR EXISTS (
    SELECT 1 FROM public.conversation_members m
    WHERE m.conversation_id = id AND m.user_id = public.current_app_user_id()
  )
);
DROP POLICY IF EXISTS conv_insert ON public.conversations;
CREATE POLICY conv_insert ON public.conversations FOR INSERT WITH CHECK (
  public.is_member_of(campus_id) AND EXISTS (
    SELECT 1 FROM public.conversation_members m
    WHERE m.conversation_id = id AND m.user_id = public.current_app_user_id()
  )
);

DROP POLICY IF EXISTS conv_members_read ON public.conversation_members;
CREATE POLICY conv_members_read ON public.conversation_members FOR SELECT USING (
  public.is_super() OR user_id = public.current_app_user_id() OR EXISTS (
    SELECT 1 FROM public.conversation_members x
    WHERE x.conversation_id = conversation_id AND x.user_id = public.current_app_user_id()
  )
);
DROP POLICY IF EXISTS conv_members_write ON public.conversation_members;
CREATE POLICY conv_members_write ON public.conversation_members FOR ALL USING (
  user_id = public.current_app_user_id() OR public.is_admin_of(campus_id)
) WITH CHECK (
  user_id = public.current_app_user_id() OR public.is_admin_of(campus_id)
);

DROP POLICY IF EXISTS messages_read ON public.messages;
CREATE POLICY messages_read ON public.messages FOR SELECT USING (
  public.is_super() OR EXISTS (
    SELECT 1 FROM public.conversation_members m
    WHERE m.conversation_id = conversation_id AND m.user_id = public.current_app_user_id()
  )
);
DROP POLICY IF EXISTS messages_insert ON public.messages;
CREATE POLICY messages_insert ON public.messages FOR INSERT WITH CHECK (
  sender_id = public.current_app_user_id() AND EXISTS (
    SELECT 1 FROM public.conversation_members m
    WHERE m.conversation_id = conversation_id AND m.user_id = public.current_app_user_id()
  )
);

DROP POLICY IF EXISTS msg_attachments_read ON public.message_attachments;
CREATE POLICY msg_attachments_read ON public.message_attachments FOR SELECT USING (
  EXISTS (SELECT 1 FROM public.messages m WHERE m.id = message_id AND public.is_member_of(m.campus_id))
);
DROP POLICY IF EXISTS msg_attachments_write ON public.message_attachments;
CREATE POLICY msg_attachments_write ON public.message_attachments FOR ALL USING (
  EXISTS (SELECT 1 FROM public.messages m WHERE m.id = message_id AND m.sender_id = public.current_app_user_id())
) WITH CHECK (
  EXISTS (SELECT 1 FROM public.messages m WHERE m.id = message_id AND m.sender_id = public.current_app_user_id())
);

-- Deliverables, reviews, saves ----------------------------------------------
DROP POLICY IF EXISTS deliverables_read ON public.project_deliverables;
CREATE POLICY deliverables_read ON public.project_deliverables FOR SELECT USING (
  freelancer_id = public.current_app_user_id()
  OR EXISTS (SELECT 1 FROM public.projects p WHERE p.id = project_id AND p.owner_id = public.current_app_user_id())
);
DROP POLICY IF EXISTS deliverables_freelancer ON public.project_deliverables;
CREATE POLICY deliverables_freelancer ON public.project_deliverables FOR INSERT WITH CHECK (
  freelancer_id = public.current_app_user_id() AND public.is_member_of(campus_id)
);
DROP POLICY IF EXISTS deliverables_owner_update ON public.project_deliverables;
CREATE POLICY deliverables_owner_update ON public.project_deliverables FOR UPDATE USING (
  EXISTS (SELECT 1 FROM public.projects p WHERE p.id = project_id AND p.owner_id = public.current_app_user_id())
);

DROP POLICY IF EXISTS reviews_read ON public.reviews;
CREATE POLICY reviews_read ON public.reviews FOR SELECT USING (public.is_member_of(campus_id));
DROP POLICY IF EXISTS reviews_insert ON public.reviews;
CREATE POLICY reviews_insert ON public.reviews FOR INSERT WITH CHECK (
  reviewer_id = public.current_app_user_id() AND public.is_member_of(campus_id)
);

DROP POLICY IF EXISTS saved_read ON public.saved_projects;
CREATE POLICY saved_read ON public.saved_projects FOR SELECT USING (user_id = public.current_app_user_id());
DROP POLICY IF EXISTS saved_write ON public.saved_projects;
CREATE POLICY saved_write ON public.saved_projects FOR ALL
  USING (user_id = public.current_app_user_id()) WITH CHECK (user_id = public.current_app_user_id());

-- Notifications, reports, logs ----------------------------------------------
DROP POLICY IF EXISTS notifications_read ON public.notifications;
CREATE POLICY notifications_read ON public.notifications FOR SELECT USING (user_id = public.current_app_user_id());
DROP POLICY IF EXISTS notifications_update ON public.notifications;
CREATE POLICY notifications_update ON public.notifications FOR UPDATE USING (user_id = public.current_app_user_id());

DROP POLICY IF EXISTS reports_read ON public.reports;
CREATE POLICY reports_read ON public.reports FOR SELECT USING (
  reporter_id = public.current_app_user_id() OR public.is_admin_of(campus_id)
);
DROP POLICY IF EXISTS reports_insert ON public.reports;
CREATE POLICY reports_insert ON public.reports FOR INSERT WITH CHECK (
  reporter_id = public.current_app_user_id() AND public.is_member_of(campus_id)
);
DROP POLICY IF EXISTS reports_admin ON public.reports;
CREATE POLICY reports_admin ON public.reports FOR UPDATE USING (public.is_admin_of(campus_id));

DROP POLICY IF EXISTS logs_read ON public.admin_activity_logs;
CREATE POLICY logs_read ON public.admin_activity_logs FOR SELECT USING (public.is_admin_of(campus_id));
DROP POLICY IF EXISTS logs_insert ON public.admin_activity_logs;
CREATE POLICY logs_insert ON public.admin_activity_logs FOR INSERT WITH CHECK (
  actor_id = public.current_app_user_id() AND public.is_member_of(campus_id)
);

-- Storage buckets (run in Supabase SQL editor; private by default) ----------
INSERT INTO storage.buckets (id, name, public)
VALUES ('avatars','avatars',false), ('attachments','attachments',false)
ON CONFLICT (id) DO NOTHING;

DROP POLICY IF EXISTS avatar_read ON storage.objects;
CREATE POLICY avatar_read ON storage.objects FOR SELECT USING (
  bucket_id = 'avatars' AND public.is_member_of(
    (SELECT campus_id FROM public.users WHERE id = public.current_app_user_id())
  )
);
DROP POLICY IF EXISTS avatar_write ON storage.objects;
CREATE POLICY avatar_write ON storage.objects FOR ALL
  USING (bucket_id = 'avatars' AND (storage.foldername(name))[1] = public.current_app_user_id()::text)
  WITH CHECK (bucket_id = 'avatars' AND (storage.foldername(name))[1] = public.current_app_user_id()::text);
