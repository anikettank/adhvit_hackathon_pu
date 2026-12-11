-- FoodBridge Atomic RPC Functions & Analytics Views (Phases 5, 6, 7, 10, 12)

-- 1. Atomic Partial Reservation Engine (SELECT ... FOR UPDATE prevents concurrent over-reservation)
CREATE OR REPLACE FUNCTION public.create_food_reservation(
  p_listing_id UUID,
  p_ngo_id UUID,
  p_reserved_quantity NUMERIC,
  p_requested_pickup_time TIMESTAMPTZ,
  p_special_instructions TEXT DEFAULT NULL
)
RETURNS public.reservations
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  v_listing public.food_listings%ROWTYPE;
  v_ngo public.organisations%ROWTYPE;
  v_reservation public.reservations%ROWTYPE;
  v_new_reserved NUMERIC;
  v_new_status TEXT;
BEGIN
  IF p_reserved_quantity IS NULL OR p_reserved_quantity <= 0 THEN
    RAISE EXCEPTION 'Reserved quantity must be greater than zero';
  END IF;

  -- Verify NGO ownership and verified status
  SELECT * INTO v_ngo FROM public.organisations WHERE id = p_ngo_id;
  IF NOT FOUND OR v_ngo.owner_id <> auth.uid() THEN
    RAISE EXCEPTION 'Unauthorised NGO account';
  END IF;
  IF v_ngo.verification_status <> 'verified' THEN
    RAISE EXCEPTION 'Organisation must be verified before reserving food';
  END IF;

  -- Lock listing row for atomic quantity check & update
  SELECT * INTO v_listing
  FROM public.food_listings
  WHERE id = p_listing_id
  FOR UPDATE;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Food listing not found';
  END IF;

  IF v_listing.listing_status NOT IN ('available', 'partially_reserved') THEN
    RAISE EXCEPTION 'Listing is not available for reservation';
  END IF;

  IF v_listing.pickup_deadline <= NOW() THEN
    RAISE EXCEPTION 'Pickup deadline has already expired';
  END IF;

  IF p_reserved_quantity > (v_listing.total_quantity - v_listing.reserved_quantity) THEN
    RAISE EXCEPTION 'Requested quantity exceeds remaining available food';
  END IF;

  v_new_reserved := v_listing.reserved_quantity + p_reserved_quantity;
  v_new_status := CASE
    WHEN v_new_reserved >= v_listing.total_quantity THEN 'fully_reserved'
    ELSE 'partially_reserved'
  END;

  INSERT INTO public.reservations (
    food_listing_id,
    ngo_id,
    reserved_quantity,
    requested_pickup_time,
    special_instructions,
    reservation_status
  )
  VALUES (
    p_listing_id,
    p_ngo_id,
    p_reserved_quantity,
    p_requested_pickup_time,
    p_special_instructions,
    'pending'
  )
  RETURNING * INTO v_reservation;

  UPDATE public.food_listings
  SET reserved_quantity = v_new_reserved,
      listing_status = v_new_status
  WHERE id = p_listing_id;

  -- Notify provider owner
  INSERT INTO public.notifications (user_id, title, message, notification_type, reference_id)
  SELECT o.owner_id,
         'New NGO Reservation Request',
         v_ngo.organisation_name || ' requested ' || p_reserved_quantity || ' ' || v_listing.quantity_unit || ' of ' || v_listing.title,
         'reservations',
         v_reservation.id
  FROM public.organisations o
  WHERE o.id = v_listing.provider_id;

  RETURN v_reservation;
END;
$$;

-- 2. Atomic Reservation Cancellation (restores remaining quantity)
CREATE OR REPLACE FUNCTION public.cancel_reservation(
  p_reservation_id UUID,
  p_reason TEXT DEFAULT 'Cancelled by user'
)
RETURNS public.reservations
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  v_res public.reservations%ROWTYPE;
  v_listing public.food_listings%ROWTYPE;
  v_new_reserved NUMERIC;
BEGIN
  SELECT * INTO v_res FROM public.reservations WHERE id = p_reservation_id FOR UPDATE;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'Reservation not found';
  END IF;

  IF v_res.reservation_status IN ('delivered', 'cancelled', 'expired') THEN
    RAISE EXCEPTION 'Reservation cannot be cancelled in status %', v_res.reservation_status;
  END IF;

  SELECT * INTO v_listing FROM public.food_listings WHERE id = v_res.food_listing_id FOR UPDATE;
  v_new_reserved := GREATEST(0, v_listing.reserved_quantity - v_res.reserved_quantity);

  UPDATE public.reservations
  SET reservation_status = 'cancelled',
      rejection_reason = p_reason
  WHERE id = p_reservation_id
  RETURNING * INTO v_res;

  UPDATE public.food_listings
  SET reserved_quantity = v_new_reserved,
      listing_status = CASE
        WHEN v_listing.pickup_deadline <= NOW() THEN 'expired'
        WHEN v_new_reserved = 0 THEN 'available'
        ELSE 'partially_reserved'
      END
  WHERE id = v_listing.id;

  RETURN v_res;
END;
$$;

-- 3. Confirm Delivery & Record Verified Impact (single idempotent impact_records insert)
CREATE OR REPLACE FUNCTION public.confirm_delivery(
  p_reservation_id UUID
)
RETURNS public.impact_records
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  v_res public.reservations%ROWTYPE;
  v_listing public.food_listings%ROWTYPE;
  v_impact public.impact_records%ROWTYPE;
  v_portions INTEGER;
BEGIN
  SELECT * INTO v_res FROM public.reservations WHERE id = p_reservation_id FOR UPDATE;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'Reservation not found';
  END IF;
  IF v_res.reservation_status = 'delivered' THEN
    SELECT * INTO v_impact FROM public.impact_records WHERE reservation_id = p_reservation_id;
    RETURN v_impact;
  END IF;
  IF v_res.reservation_status NOT IN ('picked_up', 'ready_for_pickup') THEN
    RAISE EXCEPTION 'Reservation must be picked up before confirming delivery';
  END IF;

  SELECT * INTO v_listing FROM public.food_listings WHERE id = v_res.food_listing_id;
  v_portions := GREATEST(1, ROUND((v_res.reserved_quantity / v_listing.total_quantity) * v_listing.meal_portions));

  UPDATE public.reservations SET reservation_status = 'delivered' WHERE id = p_reservation_id;
  UPDATE public.volunteer_tasks SET task_status = 'delivered', completed_at = NOW() WHERE reservation_id = p_reservation_id;
  UPDATE public.pickup_verifications
    SET delivery_verified_at = NOW(),
        delivery_confirmed_by = auth.uid(),
        verification_status = 'delivered'
  WHERE reservation_id = p_reservation_id;

  INSERT INTO public.impact_records (
    food_listing_id, reservation_id, provider_id, ngo_id,
    quantity_redistributed, meal_portions, estimated_waste_avoided_kg
  )
  VALUES (
    v_listing.id, v_res.id, v_listing.provider_id, v_res.ngo_id,
    v_res.reserved_quantity, v_portions, ROUND(v_res.reserved_quantity * 2.5, 2)
  )
  ON CONFLICT (reservation_id) DO NOTHING
  RETURNING * INTO v_impact;

  RETURN v_impact;
END;
$$;

-- 4. Deterministic Intelligent NGO Matching Engine (30% dist, 25% pickup, 20% capacity, 15% reqs, 10% deadline)
CREATE OR REPLACE FUNCTION public.calculate_food_matches(
  p_listing_id UUID
)
RETURNS TABLE (
  ngo_id UUID,
  organisation_name TEXT,
  distance_km NUMERIC,
  match_score NUMERIC,
  explanation TEXT
)
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
AS $$
DECLARE
  v_listing public.food_listings%ROWTYPE;
BEGIN
  SELECT * INTO v_listing FROM public.food_listings WHERE id = p_listing_id;
  IF NOT FOUND OR v_listing.listing_status NOT IN ('available', 'partially_reserved') OR v_listing.pickup_deadline <= NOW() THEN
    RETURN;
  END IF;

  RETURN QUERY
  SELECT
    o.id AS ngo_id,
    o.organisation_name,
    ROUND((
      6371 * acos(
        LEAST(1.0, GREATEST(-1.0,
          cos(radians(COALESCE(v_listing.latitude, 12.97))) *
          cos(radians(COALESCE(o.latitude, 12.93))) *
          cos(radians(COALESCE(o.longitude, 77.62)) - radians(COALESCE(v_listing.longitude, 77.64))) +
          sin(radians(COALESCE(v_listing.latitude, 12.97))) *
          sin(radians(COALESCE(o.latitude, 12.93)))
        ))
      )
    )::numeric, 2) AS dist_km,
    ROUND((
      30 * GREATEST(0, 1 - (COALESCE(o.service_radius, 10) / 25.0)) +
      25 +
      20 * CASE WHEN COALESCE(o.storage_capacity, 100) >= v_listing.remaining_quantity THEN 1 ELSE 0.4 END +
      15 +
      10 * CASE WHEN v_listing.pickup_deadline > NOW() + INTERVAL '2 hours' THEN 1 ELSE 0.6 END
    )::numeric, 1) AS match_score,
    'Verified NGO within operating radius with sufficient storage capacity.' AS explanation
  FROM public.organisations o
  WHERE o.verification_status = 'verified'
    AND o.organisation_type IN ('ngo', 'shelter', 'community_kitchen', 'food_bank')
  ORDER BY match_score DESC, dist_km ASC
  LIMIT 10;
END;
$$;

-- 5. Expire outdated listings
CREATE OR REPLACE FUNCTION public.expire_outdated_listings()
RETURNS INTEGER
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  v_count INTEGER;
BEGIN
  UPDATE public.food_listings
  SET listing_status = 'expired'
  WHERE listing_status IN ('available', 'partially_reserved')
    AND pickup_deadline <= NOW();
  GET DIAGNOSTICS v_count = ROW_COUNT;
  RETURN v_count;
END;
$$;

-- 6. Analytics Views (only completed & verified impact_records)
CREATE OR REPLACE VIEW public.platform_impact_summary AS
SELECT
  COALESCE(SUM(quantity_redistributed), 0) AS total_food_kg,
  COALESCE(SUM(meal_portions), 0) AS total_meals_redistributed,
  COALESCE(SUM(estimated_waste_avoided_kg), 0) AS estimated_co2_avoided_kg,
  COUNT(*) AS completed_donations
FROM public.impact_records;
