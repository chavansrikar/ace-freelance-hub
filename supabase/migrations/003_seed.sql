-- Optional seed: one active demo campus plus global taxonomies.
-- In production, create campuses through the Super Admin portal instead.

INSERT INTO public.platform_settings (key, value) VALUES
  ('general', '{"platformName":"Campus Freelance Hub","registrationOpen":true}'::jsonb),
  ('verification', '{"requireVerification":true,"autoApproveDomain":false}'::jsonb),
  ('security', '{"sessionDays":7,"maxUploadMb":4}'::jsonb)
ON CONFLICT (key) DO NOTHING;

INSERT INTO public.campuses (id, name, slug, description, location, website, logo_color, status)
VALUES (
  '00000000-0000-4000-8000-000000000001',
  'Northbridge Institute of Technology',
  'northbridge',
  'A premier technology campus building the next generation of engineers, designers and problem solvers.',
  'Hyderabad, Telangana', 'https://northbridge.edu', '#7965C1', 'active'
) ON CONFLICT (slug) DO NOTHING;

INSERT INTO public.campus_domains (campus_id, domain, verified)
VALUES ('00000000-0000-4000-8000-000000000001', '@northbridge.edu', true)
ON CONFLICT DO NOTHING;

INSERT INTO public.campus_settings (campus_id, require_verification, auto_approve_domain, allow_student_posting)
VALUES ('00000000-0000-4000-8000-000000000001', true, true, true)
ON CONFLICT (campus_id) DO NOTHING;

INSERT INTO public.project_categories (campus_id, name, icon) VALUES
  (NULL,'Web Development','Code2'), (NULL,'Software Development','Blocks'),
  (NULL,'Presentation Design','Presentation'), (NULL,'Data Analysis','ChartColumn'),
  (NULL,'Documentation','FileText'), (NULL,'Graphic Design','Palette'),
  (NULL,'Video Editing','Clapperboard'), (NULL,'Research Report','BookOpen'),
  (NULL,'Academic Content','GraduationCap'), (NULL,'Excel Automation','Table')
ON CONFLICT (campus_id, name) DO NOTHING;

INSERT INTO public.service_categories (campus_id, name, icon) VALUES
  (NULL,'PPT Design','Presentation'), (NULL,'Poster Design','Image'),
  (NULL,'Website Development','Globe'), (NULL,'Python Development','Terminal'),
  (NULL,'Java Development','Coffee'), (NULL,'Video Editing','Clapperboard'),
  (NULL,'Logo Design','Sparkles'), (NULL,'Documentation','FileText'),
  (NULL,'Data Analysis','ChartColumn'), (NULL,'Excel Automation','Table')
ON CONFLICT (campus_id, name) DO NOTHING;

INSERT INTO public.skills (name) VALUES
  'Python','Java','JavaScript','React','Node.js','SQL','Data Analysis','Excel',
  'PowerPoint','Graphic Design','Video Editing','Logo Design','Web Development',
  'Documentation','Research','Machine Learning','Figma','Content Writing',
  'Digital Marketing','Mobile Development','Statistics','Canva','Public Speaking'
ON CONFLICT (name) DO NOTHING;

INSERT INTO public.departments (campus_id, name)
SELECT '00000000-0000-4000-8000-000000000001', d FROM unnest(ARRAY[
  'Computer Science','Electronics & Communication','Mechanical Engineering','Civil Engineering',
  'Business Administration','Mathematics','Physics','English & Humanities','Design','Biotechnology'
]) AS d
ON CONFLICT DO NOTHING;
