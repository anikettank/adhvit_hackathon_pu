const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders });

  try {
    const { foodName = '', description = '' } = await req.json();
    const apiKey = Deno.env.get('GEMINI_API_KEY');

    const fallback = {
      suggestedTitle: foodName.trim() || 'Freshly Prepared Surplus Meal Batch',
      suggestedDescription:
        description.trim() ||
        'Hygienically prepared surplus batch stored in food-grade sealed containers. Provider must verify temperature and allergens.',
      suggestedCategory: 'cooked_meals',
      suggestedFoodType: 'vegetarian',
      suggestedTags: ['fresh-batch', 'sealed-packaging', 'same-day-pickup'],
      source: 'deterministic-fallback',
    };

    if (!apiKey) {
      return Response.json(
        { success: true, data: fallback, message: 'Rule-based fallback used (GEMINI_API_KEY not configured)' },
        { status: 200, headers: corsHeaders }
      );
    }

    const prompt = `Suggest a JSON object with keys suggestedTitle, suggestedDescription, suggestedCategory (cooked_meals|bakery|fruits|vegetables|packaged_food|dairy|other), suggestedFoodType (vegetarian|non_vegetarian|vegan), suggestedTags (string[]) for surplus food: "${foodName}" - "${description}". Never claim food safety certification.`;

    const res = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent?key=${apiKey}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }],
          generationConfig: { responseMimeType: 'application/json' },
        }),
      }
    );

    if (!res.ok) {
      return Response.json(
        { success: true, data: fallback, message: 'Fallback used after AI provider error' },
        { status: 200, headers: corsHeaders }
      );
    }

    const json = await res.json();
    const text = json?.candidates?.[0]?.content?.parts?.[0]?.text;
    const parsed = text ? JSON.parse(text) : fallback;

    return Response.json(
      { success: true, data: { ...fallback, ...parsed, source: 'gemini' }, message: 'AI suggestions generated' },
      { status: 200, headers: corsHeaders }
    );
  } catch (err) {
    return Response.json(
      { success: false, data: null, message: (err as Error).message },
      { status: 500, headers: corsHeaders }
    );
  }
});
