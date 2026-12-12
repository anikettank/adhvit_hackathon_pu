-- Share Dish Additive RLS & RPC Fixes (Non-destructive)
-- Fixes missing UPDATE policy on reservations and atomic volunteer task claiming.

-- 1. Allow involved parties (provider, NGO, assigned volunteer, admin) to update reservation status
DROP POLICY IF EXISTS "Reservations updatable by involved provider, ngo, volunteer, or admin" ON public.reservations;
CREATE POLICY "Reservations updatable by involved provider, ngo, volunteer, or admin" ON public.reservations
  FOR UPDATE USING (
    EXISTS (SELECT 1 FROM public.organisations o WHERE o.id = ngo_id AND o.owner_id = auth.uid())
    OR EXISTS (
      SELECT 1 FROM public.food_listings fl
      JOIN public.organisations o ON o.id = fl.provider_id
      WHERE fl.id = food_listing_id AND o.owner_id = auth.uid()
    )
    OR EXISTS (SELECT 1 FROM public.volunteers v WHERE v.id = assigned_volunteer_id AND v.user_id = auth.uid())
    OR public.is_admin()
  );

-- 2. Atomic volunteer task claiming RPC (prevents two volunteers claiming the same open task)
CREATE OR REPLACE FUNCTION public.claim_volunteer_task(p_task_id UUID)
RETURNS public.volunteer_tasks
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  v_vol public.volunteers%ROWTYPE;
  v_task public.volunteer_tasks%ROWTYPE;
BEGIN
  SELECT * INTO v_vol FROM public.volunteers WHERE user_id = auth.uid();
  IF NOT FOUND THEN
    RAISE EXCEPTION 'Volunteer profile not found for current user';
  END IF;

  SELECT * INTO v_task
  FROM public.volunteer_tasks
  WHERE id = p_task_id
  FOR UPDATE;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Volunteer task not found';
  END IF;

  IF v_task.task_status <> 'open' OR v_task.volunteer_id IS NOT NULL THEN
    RAISE EXCEPTION 'Task has already been claimed by another volunteer';
  END IF;

  UPDATE public.volunteer_tasks
  SET volunteer_id = v_vol.id,
      task_status = 'assigned',
      assigned_at = NOW(),
      accepted_at = NOW()
  WHERE id = p_task_id
  RETURNING * INTO v_task;

  UPDATE public.reservations
  SET assigned_volunteer_id = v_vol.id,
      reservation_status = 'assigned'
  WHERE id = v_task.reservation_id;

  RETURN v_task;
END;
$$;
