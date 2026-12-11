-- FoodBridge PostgreSQL Schema (Phase 2)
-- Extensions
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- Shared updated_at trigger function
CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- 1. profiles
CREATE TABLE IF NOT EXISTS public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name TEXT NOT NULL,
  email TEXT NOT NULL UNIQUE,
  phone TEXT,
  avatar_url TEXT,
  role TEXT NOT NULL CHECK (role IN ('provider', 'ngo', 'volunteer', 'admin')),
  account_status TEXT NOT NULL DEFAULT 'active' CHECK (account_status IN ('active', 'suspended', 'pending')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TRIGGER trg_profiles_updated_at
  BEFORE UPDATE ON public.profiles
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- 2. organisations
CREATE TABLE IF NOT EXISTS public.organisations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  owner_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  organisation_name TEXT NOT NULL,
  organisation_type TEXT NOT NULL CHECK (
    organisation_type IN (
      'restaurant', 'hotel', 'hostel', 'canteen', 'event_organiser',
      'ngo', 'shelter', 'community_kitchen', 'food_bank'
    )
  ),
  registration_number TEXT,
  description TEXT,
  email TEXT NOT NULL,
  phone TEXT NOT NULL,
  address TEXT NOT NULL,
  city TEXT NOT NULL,
  state TEXT,
  postal_code TEXT,
  latitude NUMERIC(9, 6),
  longitude NUMERIC(9, 6),
  verification_status TEXT NOT NULL DEFAULT 'pending' CHECK (
    verification_status IN ('pending', 'verified', 'rejected', 'suspended')
  ),
  verification_documents JSONB NOT NULL DEFAULT '[]'::jsonb,
  operating_hours TEXT,
  service_radius NUMERIC(6, 2) DEFAULT 10,
  storage_capacity NUMERIC(10, 2) DEFAULT 100,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TRIGGER trg_organisations_updated_at
  BEFORE UPDATE ON public.organisations
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- 3. volunteers
CREATE TABLE IF NOT EXISTS public.volunteers (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL UNIQUE REFERENCES public.profiles(id) ON DELETE CASCADE,
  phone TEXT NOT NULL,
  availability_status TEXT NOT NULL DEFAULT 'available' CHECK (
    availability_status IN ('available', 'busy', 'offline')
  ),
  transport_type TEXT,
  service_area TEXT,
  latitude NUMERIC(9, 6),
  longitude NUMERIC(9, 6),
  skills TEXT[] NOT NULL DEFAULT '{}',
  verification_status TEXT NOT NULL DEFAULT 'pending' CHECK (
    verification_status IN ('pending', 'verified', 'rejected', 'suspended')
  ),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 4. food_listings
CREATE TABLE IF NOT EXISTS public.food_listings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  provider_id UUID NOT NULL REFERENCES public.organisations(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  description TEXT NOT NULL,
  category TEXT NOT NULL CHECK (
    category IN (
      'cooked_meals', 'bakery', 'fruits', 'vegetables',
      'packaged_food', 'dairy', 'other'
    )
  ),
  food_type TEXT NOT NULL CHECK (food_type IN ('vegetarian', 'non_vegetarian', 'vegan')),
  image_urls TEXT[] NOT NULL DEFAULT '{}',
  total_quantity NUMERIC(10, 2) NOT NULL CHECK (total_quantity > 0),
  reserved_quantity NUMERIC(10, 2) NOT NULL DEFAULT 0 CHECK (reserved_quantity >= 0),
  remaining_quantity NUMERIC(10, 2) GENERATED ALWAYS AS (total_quantity - reserved_quantity) STORED,
  quantity_unit TEXT NOT NULL DEFAULT 'kg',
  meal_portions INTEGER NOT NULL CHECK (meal_portions > 0),
  preparation_date DATE NOT NULL,
  preparation_time TIME NOT NULL,
  pickup_start_time TIMESTAMPTZ NOT NULL,
  pickup_deadline TIMESTAMPTZ NOT NULL,
  storage_condition TEXT NOT NULL,
  packaging_condition TEXT NOT NULL,
  ingredient_information TEXT NOT NULL,
  allergen_information TEXT[] NOT NULL DEFAULT '{}',
  safety_declaration BOOLEAN NOT NULL DEFAULT FALSE,
  pickup_address TEXT NOT NULL,
  latitude NUMERIC(9, 6),
  longitude NUMERIC(9, 6),
  special_instructions TEXT,
  listing_status TEXT NOT NULL DEFAULT 'draft' CHECK (
    listing_status IN (
      'draft', 'pending_review', 'available', 'partially_reserved',
      'fully_reserved', 'completed', 'expired', 'cancelled', 'rejected'
    )
  ),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT chk_reserved_le_total CHECK (reserved_quantity <= total_quantity),
  CONSTRAINT chk_valid_deadline CHECK (pickup_deadline > pickup_start_time)
);

CREATE TRIGGER trg_food_listings_updated_at
  BEFORE UPDATE ON public.food_listings
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- 5. food_safety_checks
CREATE TABLE IF NOT EXISTS public.food_safety_checks (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  food_listing_id UUID NOT NULL REFERENCES public.food_listings(id) ON DELETE CASCADE,
  provider_id UUID NOT NULL REFERENCES public.organisations(id) ON DELETE CASCADE,
  preparation_confirmed BOOLEAN NOT NULL DEFAULT FALSE,
  storage_confirmed BOOLEAN NOT NULL DEFAULT FALSE,
  packaging_confirmed BOOLEAN NOT NULL DEFAULT FALSE,
  allergen_information_confirmed BOOLEAN NOT NULL DEFAULT FALSE,
  provider_declaration BOOLEAN NOT NULL DEFAULT FALSE,
  review_status TEXT NOT NULL DEFAULT 'pending' CHECK (
    review_status IN ('pending', 'reviewed', 'flagged', 'rejected')
  ),
  reviewer_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  reviewer_notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 6. reservations
CREATE TABLE IF NOT EXISTS public.reservations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  food_listing_id UUID NOT NULL REFERENCES public.food_listings(id) ON DELETE RESTRICT,
  ngo_id UUID NOT NULL REFERENCES public.organisations(id) ON DELETE RESTRICT,
  reserved_quantity NUMERIC(10, 2) NOT NULL CHECK (reserved_quantity > 0),
  reservation_status TEXT NOT NULL DEFAULT 'pending' CHECK (
    reservation_status IN (
      'pending', 'confirmed', 'rejected', 'assigned', 'ready_for_pickup',
      'picked_up', 'delivered', 'cancelled', 'expired'
    )
  ),
  requested_pickup_time TIMESTAMPTZ NOT NULL,
  assigned_volunteer_id UUID REFERENCES public.volunteers(id) ON DELETE SET NULL,
  special_instructions TEXT,
  rejection_reason TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TRIGGER trg_reservations_updated_at
  BEFORE UPDATE ON public.reservations
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- 7. volunteer_tasks
CREATE TABLE IF NOT EXISTS public.volunteer_tasks (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  reservation_id UUID NOT NULL UNIQUE REFERENCES public.reservations(id) ON DELETE CASCADE,
  volunteer_id UUID REFERENCES public.volunteers(id) ON DELETE SET NULL,
  provider_id UUID NOT NULL REFERENCES public.organisations(id) ON DELETE RESTRICT,
  ngo_id UUID NOT NULL REFERENCES public.organisations(id) ON DELETE RESTRICT,
  pickup_address TEXT NOT NULL,
  delivery_address TEXT NOT NULL,
  pickup_deadline TIMESTAMPTZ NOT NULL,
  task_status TEXT NOT NULL DEFAULT 'open' CHECK (
    task_status IN (
      'open', 'assigned', 'reached_pickup', 'food_collected',
      'pickup_verified', 'reached_ngo', 'delivered', 'cancelled'
    )
  ),
  assigned_at TIMESTAMPTZ,
  accepted_at TIMESTAMPTZ,
  completed_at TIMESTAMPTZ
);

-- 8. pickup_verifications
CREATE TABLE IF NOT EXISTS public.pickup_verifications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  reservation_id UUID NOT NULL UNIQUE REFERENCES public.reservations(id) ON DELETE CASCADE,
  task_id UUID REFERENCES public.volunteer_tasks(id) ON DELETE SET NULL,
  pickup_qr_token_hash TEXT NOT NULL,
  token_expires_at TIMESTAMPTZ NOT NULL,
  pickup_verified_at TIMESTAMPTZ,
  delivery_verified_at TIMESTAMPTZ,
  pickup_confirmed_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  delivery_confirmed_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  verification_status TEXT NOT NULL DEFAULT 'pending' CHECK (
    verification_status IN ('pending', 'pickup_verified', 'delivered', 'expired')
  ),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 9. notifications
CREATE TABLE IF NOT EXISTS public.notifications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  message TEXT NOT NULL,
  notification_type TEXT NOT NULL CHECK (
    notification_type IN ('food_alerts', 'reservations', 'pickups', 'volunteer', 'organisation', 'system')
  ),
  reference_id UUID,
  is_read BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 10. impact_records
CREATE TABLE IF NOT EXISTS public.impact_records (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  food_listing_id UUID NOT NULL REFERENCES public.food_listings(id) ON DELETE RESTRICT,
  reservation_id UUID NOT NULL UNIQUE REFERENCES public.reservations(id) ON DELETE RESTRICT,
  provider_id UUID NOT NULL REFERENCES public.organisations(id) ON DELETE RESTRICT,
  ngo_id UUID NOT NULL REFERENCES public.organisations(id) ON DELETE RESTRICT,
  quantity_redistributed NUMERIC(10, 2) NOT NULL CHECK (quantity_redistributed > 0),
  meal_portions INTEGER NOT NULL CHECK (meal_portions > 0),
  estimated_waste_avoided_kg NUMERIC(10, 2) NOT NULL CHECK (estimated_waste_avoided_kg >= 0),
  completed_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 11. reviews
CREATE TABLE IF NOT EXISTS public.reviews (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  reservation_id UUID NOT NULL UNIQUE REFERENCES public.reservations(id) ON DELETE CASCADE,
  reviewer_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  reviewed_organisation_id UUID NOT NULL REFERENCES public.organisations(id) ON DELETE CASCADE,
  rating INTEGER NOT NULL CHECK (rating BETWEEN 1 AND 5),
  comment TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 12. reports
CREATE TABLE IF NOT EXISTS public.reports (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  reporter_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  reported_entity_id UUID NOT NULL,
  report_category TEXT NOT NULL CHECK (
    report_category IN (
      'unsafe_food', 'incorrect_food_information', 'fake_organisation',
      'pickup_issues', 'delivery_issues', 'volunteer_misconduct', 'ngo_misconduct', 'other'
    )
  ),
  description TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'open' CHECK (
    status IN ('open', 'under_review', 'resolved', 'rejected')
  ),
  admin_notes TEXT,
  resolved_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 13. audit_logs
CREATE TABLE IF NOT EXISTS public.audit_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  actor_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  action TEXT NOT NULL,
  entity_type TEXT NOT NULL,
  entity_id UUID,
  metadata JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Indexes
CREATE INDEX IF NOT EXISTS idx_food_listings_status ON public.food_listings(listing_status);
CREATE INDEX IF NOT EXISTS idx_food_listings_deadline ON public.food_listings(pickup_deadline);
CREATE INDEX IF NOT EXISTS idx_food_listings_provider ON public.food_listings(provider_id);
CREATE INDEX IF NOT EXISTS idx_food_listings_location ON public.food_listings(latitude, longitude);
CREATE INDEX IF NOT EXISTS idx_reservations_ngo ON public.reservations(ngo_id);
CREATE INDEX IF NOT EXISTS idx_reservations_status ON public.reservations(reservation_status);
CREATE INDEX IF NOT EXISTS idx_volunteer_tasks_volunteer ON public.volunteer_tasks(volunteer_id, task_status);
CREATE INDEX IF NOT EXISTS idx_notifications_user ON public.notifications(user_id, is_read, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_audit_logs_created ON public.audit_logs(created_at DESC);
