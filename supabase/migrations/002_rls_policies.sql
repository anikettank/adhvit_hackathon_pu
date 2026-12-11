-- FoodBridge Row Level Security Policies (Phase 4)

-- Helper functions evaluated on the server from auth.uid()
CREATE OR REPLACE FUNCTION public.current_user_role()
RETURNS TEXT AS $$
  SELECT role FROM public.profiles WHERE id = auth.uid();
$$ LANGUAGE sql STABLE SECURITY DEFINER;

CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS BOOLEAN AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin'
  );
$$ LANGUAGE sql STABLE SECURITY DEFINER;

-- Prevent privilege escalation: non-admins cannot alter their role or account_status
CREATE OR REPLACE FUNCTION public.prevent_role_escalation()
RETURNS TRIGGER AS $$
BEGIN
  IF NOT public.is_admin() THEN
    IF NEW.role IS DISTINCT FROM OLD.role THEN
      RAISE EXCEPTION 'Unauthorized role modification';
    END IF;
    IF NEW.account_status IS DISTINCT FROM OLD.account_status THEN
      RAISE EXCEPTION 'Unauthorized account_status modification';
    END IF;
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

DROP TRIGGER IF EXISTS trg_prevent_role_escalation ON public.profiles;
CREATE TRIGGER trg_prevent_role_escalation
  BEFORE UPDATE ON public.profiles
  FOR EACH ROW EXECUTE FUNCTION public.prevent_role_escalation();

-- Enable RLS on all 13 tables
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.organisations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.volunteers ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.food_listings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.food_safety_checks ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.reservations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.volunteer_tasks ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.pickup_verifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.notifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.impact_records ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.reviews ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.reports ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.audit_logs ENABLE ROW LEVEL SECURITY;

-- PROFILES
CREATE POLICY "Users read own profile or admin" ON public.profiles
  FOR SELECT USING (id = auth.uid() OR public.is_admin());

CREATE POLICY "Users insert own non-admin profile" ON public.profiles
  FOR INSERT WITH CHECK (id = auth.uid() AND role IN ('provider', 'ngo', 'volunteer'));

CREATE POLICY "Users update own profile or admin" ON public.profiles
  FOR UPDATE USING (id = auth.uid() OR public.is_admin());

-- ORGANISATIONS
CREATE POLICY "Verified orgs readable by authenticated, owners, or admin" ON public.organisations
  FOR SELECT USING (verification_status = 'verified' OR owner_id = auth.uid() OR public.is_admin());

CREATE POLICY "Providers and NGOs create own org" ON public.organisations
  FOR INSERT WITH CHECK (
    owner_id = auth.uid() AND public.current_user_role() IN ('provider', 'ngo')
  );

CREATE POLICY "Owners update own org or admin" ON public.organisations
  FOR UPDATE USING (owner_id = auth.uid() OR public.is_admin());

-- VOLUNTEERS
CREATE POLICY "Volunteers read self or admin/ngo" ON public.volunteers
  FOR SELECT USING (
    user_id = auth.uid() OR public.current_user_role() IN ('ngo', 'admin')
  );

CREATE POLICY "Volunteers insert/update self" ON public.volunteers
  FOR ALL USING (user_id = auth.uid() OR public.is_admin())
  WITH CHECK (user_id = auth.uid() OR public.is_admin());

-- FOOD LISTINGS
CREATE POLICY "Available listings readable; providers read own; admin reads all" ON public.food_listings
  FOR SELECT USING (
    listing_status IN ('available', 'partially_reserved')
    OR EXISTS (SELECT 1 FROM public.organisations o WHERE o.id = provider_id AND o.owner_id = auth.uid())
    OR public.is_admin()
  );

CREATE POLICY "Providers insert own listings" ON public.food_listings
  FOR INSERT WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.organisations o
      WHERE o.id = provider_id
        AND o.owner_id = auth.uid()
        AND o.organisation_type IN ('restaurant', 'hotel', 'hostel', 'canteen', 'event_organiser')
    )
  );

CREATE POLICY "Providers update own listings or admin" ON public.food_listings
  FOR UPDATE USING (
    EXISTS (SELECT 1 FROM public.organisations o WHERE o.id = provider_id AND o.owner_id = auth.uid())
    OR public.is_admin()
  );

CREATE POLICY "Providers delete own draft listings" ON public.food_listings
  FOR DELETE USING (
    listing_status = 'draft'
    AND EXISTS (SELECT 1 FROM public.organisations o WHERE o.id = provider_id AND o.owner_id = auth.uid())
  );

-- FOOD SAFETY CHECKS
CREATE POLICY "Safety checks visible to owning provider or admin" ON public.food_safety_checks
  FOR SELECT USING (
    EXISTS (SELECT 1 FROM public.organisations o WHERE o.id = provider_id AND o.owner_id = auth.uid())
    OR public.is_admin()
  );

CREATE POLICY "Providers create own safety check" ON public.food_safety_checks
  FOR INSERT WITH CHECK (
    EXISTS (SELECT 1 FROM public.organisations o WHERE o.id = provider_id AND o.owner_id = auth.uid())
  );

CREATE POLICY "Admins update safety check reviews" ON public.food_safety_checks
  FOR UPDATE USING (public.is_admin());

-- RESERVATIONS
CREATE POLICY "Reservations visible to owning NGO, listing provider, assigned volunteer, or admin" ON public.reservations
  FOR SELECT USING (
    EXISTS (SELECT 1 FROM public.organisations o WHERE o.id = ngo_id AND o.owner_id = auth.uid())
    OR EXISTS (
      SELECT 1 FROM public.food_listings fl
      JOIN public.organisations o ON o.id = fl.provider_id
      WHERE fl.id = food_listing_id AND o.owner_id = auth.uid()
    )
    OR EXISTS (SELECT 1 FROM public.volunteers v WHERE v.id = assigned_volunteer_id AND v.user_id = auth.uid())
    OR public.is_admin()
  );

-- VOLUNTEER TASKS
CREATE POLICY "Open tasks or assigned tasks visible to volunteers, orgs, and admin" ON public.volunteer_tasks
  FOR SELECT USING (
    task_status = 'open'
    OR EXISTS (SELECT 1 FROM public.volunteers v WHERE v.id = volunteer_id AND v.user_id = auth.uid())
    OR EXISTS (SELECT 1 FROM public.organisations o WHERE o.id IN (provider_id, ngo_id) AND o.owner_id = auth.uid())
    OR public.is_admin()
  );

CREATE POLICY "Volunteers update own assigned tasks" ON public.volunteer_tasks
  FOR UPDATE USING (
    EXISTS (SELECT 1 FROM public.volunteers v WHERE v.id = volunteer_id AND v.user_id = auth.uid())
    OR public.is_admin()
  );

-- PICKUP VERIFICATIONS (token hashes protected)
CREATE POLICY "Pickup verifications visible to involved parties or admin" ON public.pickup_verifications
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM public.volunteer_tasks vt
      JOIN public.volunteers v ON v.id = vt.volunteer_id
      WHERE vt.id = task_id AND v.user_id = auth.uid()
    )
    OR public.is_admin()
  );

-- NOTIFICATIONS
CREATE POLICY "Users read and update own notifications" ON public.notifications
  FOR ALL USING (user_id = auth.uid() OR public.is_admin())
  WITH CHECK (user_id = auth.uid() OR public.is_admin());

-- IMPACT RECORDS
CREATE POLICY "Impact records readable by authenticated users" ON public.impact_records
  FOR SELECT USING (auth.role() = 'authenticated');

-- REVIEWS
CREATE POLICY "Reviews readable by authenticated, inserted by NGO owner" ON public.reviews
  FOR SELECT USING (auth.role() = 'authenticated');

CREATE POLICY "Reviewers insert own review" ON public.reviews
  FOR INSERT WITH CHECK (reviewer_id = auth.uid());

-- REPORTS
CREATE POLICY "Reporters read own reports; admin reads/updates all" ON public.reports
  FOR SELECT USING (reporter_id = auth.uid() OR public.is_admin());

CREATE POLICY "Authenticated users file reports" ON public.reports
  FOR INSERT WITH CHECK (reporter_id = auth.uid());

CREATE POLICY "Admins resolve reports" ON public.reports
  FOR UPDATE USING (public.is_admin());

-- AUDIT LOGS (read-only for admins)
CREATE POLICY "Admins read audit logs" ON public.audit_logs
  FOR SELECT USING (public.is_admin());
