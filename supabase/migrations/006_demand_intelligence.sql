-- V1.4 — Unmet demand intelligence. ADDITIVE ONLY. Apply after 001–005.
-- No fabricated events are inserted. Analytics are derived from real zero-result searches.

CREATE TABLE IF NOT EXISTS public.demand_clusters (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL UNIQUE,
  description text NOT NULL DEFAULT '',
  color text NOT NULL DEFAULT '#7965C1',
  keywords text[] NOT NULL DEFAULT '{}',
  roles text[] NOT NULL DEFAULT '{}',
  active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.search_demand_events (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  search_type text NOT NULL CHECK (search_type IN ('freelancer','skill','service','project')),
  original_query text NOT NULL CHECK (char_length(original_query) BETWEEN 1 AND 120),
  normalized_query text NOT NULL DEFAULT '',
  classified_role text NOT NULL DEFAULT '',
  cluster_id uuid REFERENCES public.demand_clusters(id) ON DELETE SET NULL,
  matched_skill_id uuid REFERENCES public.skills(id) ON DELETE SET NULL,
  search_result_count integer NOT NULL DEFAULT 0 CHECK (search_result_count = 0),
  state_id uuid,
  campus_id uuid,
  department_id uuid,
  search_filters jsonb NOT NULL DEFAULT '{}'::jsonb,
  requester_ref text NOT NULL DEFAULT '',
  classification_status text NOT NULL DEFAULT 'unclassified'
    CHECK (classification_status IN ('unclassified','classified','irrelevant')),
  classification_confidence numeric(3,2) NOT NULL DEFAULT 0,
  reviewed_by uuid REFERENCES public.users(id),
  reviewed_at timestamptz,
  review_note text NOT NULL DEFAULT '',
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_demand_created ON public.search_demand_events(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_demand_scope ON public.search_demand_events(state_id, campus_id, cluster_id);
CREATE INDEX IF NOT EXISTS idx_demand_type ON public.search_demand_events(search_type, classification_status);
CREATE INDEX IF NOT EXISTS idx_demand_role ON public.search_demand_events(classified_role);

DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'demand_state_fkey') THEN
    ALTER TABLE public.search_demand_events ADD CONSTRAINT demand_state_fkey FOREIGN KEY (state_id) REFERENCES public.states(id) ON DELETE SET NULL;
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'demand_campus_fkey') THEN
    ALTER TABLE public.search_demand_events ADD CONSTRAINT demand_campus_fkey FOREIGN KEY (campus_id) REFERENCES public.campuses(id) ON DELETE SET NULL;
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'demand_department_fkey') THEN
    ALTER TABLE public.search_demand_events ADD CONSTRAINT demand_department_fkey FOREIGN KEY (department_id) REFERENCES public.departments(id) ON DELETE SET NULL;
  END IF;
END $$;

ALTER TABLE public.search_demand_events ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.demand_clusters ENABLE ROW LEVEL SECURITY;

-- Anyone can record a genuine zero-result event, but nobody outside administration can read them.
DROP POLICY IF EXISTS demand_insert ON public.search_demand_events;
CREATE POLICY demand_insert ON public.search_demand_events FOR INSERT WITH CHECK (
  search_result_count = 0 AND char_length(original_query) BETWEEN 1 AND 120
);

-- Owner sees all demand; State Admin sees only events explicitly assigned to their state.
DROP POLICY IF EXISTS demand_read ON public.search_demand_events;
CREATE POLICY demand_read ON public.search_demand_events FOR SELECT USING (
  public.is_super() OR public.is_state_admin_of(state_id)
);
DROP POLICY IF EXISTS demand_review ON public.search_demand_events;
CREATE POLICY demand_review ON public.search_demand_events FOR UPDATE USING (
  public.is_super() OR public.is_state_admin_of(state_id)
) WITH CHECK (
  public.is_super() OR public.is_state_admin_of(state_id)
);

-- Cluster taxonomy: readable by members for classification display; writable by owner only.
DROP POLICY IF EXISTS clusters_read ON public.demand_clusters;
CREATE POLICY clusters_read ON public.demand_clusters FOR SELECT USING (true);
DROP POLICY IF EXISTS clusters_owner_write ON public.demand_clusters;
CREATE POLICY clusters_owner_write ON public.demand_clusters FOR ALL
  USING (public.is_super()) WITH CHECK (public.is_super());

-- Aggregation must happen through a SECURITY DEFINER RPC in the live deployment so
-- anonymous clients cannot enumerate raw events. Direct anon SELECT is blocked above.
-- State admins must pass a state_id equal to their assignment; validate inside the RPC.

-- Privacy: no IP addresses, emails, phone numbers, tokens or profile identifiers are stored.
-- requester_ref is a random, per-session, non-identifying reference used only to count distinct demanders.
