import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  try {
    const authHeader = req.headers.get('Authorization');
    if (!authHeader) {
      return Response.json(
        { success: false, data: null, message: 'Missing Authorization header' },
        { status: 401, headers: corsHeaders }
      );
    }

    const supabase = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_ANON_KEY') ?? '',
      { global: { headers: { Authorization: authHeader } } }
    );

    const { listing_id, ngo_id, reserved_quantity, requested_pickup_time, special_instructions } =
      await req.json();

    if (!listing_id || !ngo_id || !reserved_quantity || Number(reserved_quantity) <= 0) {
      return Response.json(
        { success: false, data: null, message: 'Invalid reservation payload' },
        { status: 400, headers: corsHeaders }
      );
    }

    const { data, error } = await supabase.rpc('create_food_reservation', {
      p_listing_id: listing_id,
      p_ngo_id: ngo_id,
      p_reserved_quantity: Number(reserved_quantity),
      p_requested_pickup_time: requested_pickup_time,
      p_special_instructions: special_instructions ?? null,
    });

    if (error) {
      return Response.json(
        { success: false, data: null, message: error.message },
        { status: 400, headers: corsHeaders }
      );
    }

    return Response.json(
      { success: true, data, message: 'Reservation created atomically' },
      { status: 201, headers: corsHeaders }
    );
  } catch (err) {
    return Response.json(
      { success: false, data: null, message: (err as Error).message },
      { status: 500, headers: corsHeaders }
    );
  }
});
