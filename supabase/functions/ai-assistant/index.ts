const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

interface AssistantRequest {
  message?: string;
  context?: {
    role?: string;
    pathname?: string;
    userName?: string;
    activeListingsCount?: number;
    pendingReservationsCount?: number;
    openTasksCount?: number;
    verifiedNgosSummary?: string[];
  };
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  if (req.method !== 'POST') {
    return Response.json(
      { success: false, message: 'Method not allowed' },
      { status: 405, headers: corsHeaders }
    );
  }

  try {
    const body = (await req.json()) as AssistantRequest;
    const message = body.message?.trim() || '';
    if (!message) {
      return Response.json(
        { success: false, message: 'Message is required' },
        { status: 400, headers: corsHeaders }
      );
    }

    const geminiApiKey = Deno.env.get('GEMINI_API_KEY');
    if (!geminiApiKey) {
      return Response.json(
        { success: false, code: 'GEMINI_NOT_CONFIGURED', message: 'GEMINI_API_KEY not configured' },
        { status: 503, headers: corsHeaders }
      );
    }

    const ctx = body.context || {};
    const systemPrompt = [
      'You are ShareDish AI, the intelligent assistant for Share Dish ("Good Food. Right Place. Zero Waste."), a surplus food tracking and redistribution platform.',
      'You support English, Hindi, and Hinglish naturally depending on the user\'s language.',
      `Current user role: ${ctx.role || 'guest'}, user name: ${ctx.userName || 'Guest'}, current route: ${ctx.pathname || '/'}.`,
      `Authorised live stats: activeListings=${ctx.activeListingsCount ?? 0}, pendingReservations=${ctx.pendingReservationsCount ?? 0}, openVolunteerTasks=${ctx.openTasksCount ?? 0}.`,
      ctx.verifiedNgosSummary?.length
        ? `Verified NGOs in scope: ${ctx.verifiedNgosSummary.join('; ')}.`
        : '',
      'Rules:',
      '- Always refer to the platform as Share Dish (never FoodBridge).',
      '- Be concise, practical, and helpful (under 140 words unless asked for detail).',
      '- Never claim AI certifies food safety; remind providers to verify temperature, storage, and allergens.',
      '- Never invent fake NGOs, coordinates, or database records.',
    ]
      .filter(Boolean)
      .join('\n');

    const geminiUrl = `https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent?key=${encodeURIComponent(
      geminiApiKey
    )}`;

    const res = await fetch(geminiUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [
          {
            role: 'user',
            parts: [{ text: `${systemPrompt}\n\nUser message: ${message}` }],
          },
        ],
        generationConfig: {
          temperature: 0.5,
          maxOutputTokens: 2048,
        },
      }),
    });

    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      return Response.json(
        { success: false, message: data?.error?.message || `Gemini HTTP ${res.status}` },
        { status: 502, headers: corsHeaders }
      );
    }

    const reply =
      data?.candidates?.[0]?.content?.parts?.[0]?.text?.trim() ||
      'I am ready to help you with Share Dish food rescue workflows.';

    return Response.json(
      {
        success: true,
        reply,
        source: 'gemini',
      },
      { status: 200, headers: corsHeaders }
    );
  } catch (err) {
    return Response.json(
      { success: false, message: (err as Error).message || 'AI error' },
      { status: 500, headers: corsHeaders }
    );
  }
});
