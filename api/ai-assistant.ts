/**
 * Vercel Serverless Function for ShareDish AI (/api/ai-assistant).
 * Reads GEMINI_API_KEY strictly from server-side environment variables.
 * Supports GET (readiness check without exposing secrets) and POST (Gemini chat).
 */

interface ReqLike {
  method?: string;
  body?: unknown;
}

interface ResLike {
  setHeader: (name: string, value: string) => void;
  status: (code: number) => ResLike;
  json: (body: unknown) => void;
  end: () => void;
}

interface AssistantContext {
  role?: string;
  pathname?: string;
  userName?: string;
  activeListingsCount?: number;
  pendingReservationsCount?: number;
  openTasksCount?: number;
  verifiedNgosCount?: number;
  verifiedNgosSummary?: string[];
}

export default async function handler(req: ReqLike, res: ResLike) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');

  if (req.method === 'OPTIONS') {
    res.status(204).end();
    return;
  }

  const geminiApiKey = process.env.GEMINI_API_KEY;

  if (req.method === 'GET') {
    res.status(200).json({
      ok: true,
      configured: Boolean(geminiApiKey),
      provider: 'vercel',
    });
    return;
  }

  if (req.method !== 'POST') {
    res.status(405).json({ success: false, message: 'Method not allowed' });
    return;
  }

  if (!geminiApiKey) {
    res.status(503).json({
      success: false,
      code: 'GEMINI_NOT_CONFIGURED',
      message: 'GEMINI_API_KEY is not configured in Vercel server environment variables.',
    });
    return;
  }

  try {
    const body = (typeof req.body === 'string' ? JSON.parse(req.body) : req.body || {}) as {
      message?: string;
      history?: Array<{ sender: string; text: string }>;
      context?: AssistantContext;
    };

    const message = body.message?.trim() || '';
    if (!message) {
      res.status(400).json({ success: false, message: 'Message is required.' });
      return;
    }

    const ctx = body.context || {};
    const systemPrompt = [
      'You are ShareDish AI, the assistant for Share Dish ("Good Food. Right Place. Zero Waste."), a food surplus tracking and redistribution platform connecting Food Providers, Verified NGOs, Volunteer Drivers, and Administrators.',
      'Respond naturally in the user\'s language (English, Hindi, or Hinglish).',
      `Current user role: ${ctx.role || 'guest'}, name: ${ctx.userName || 'Guest'}, current route: ${ctx.pathname || '/'}.`,
      `Current workspace counts: activeListings=${ctx.activeListingsCount ?? 0}, verifiedNGOs=${ctx.verifiedNgosCount ?? 0}, pendingReservations=${ctx.pendingReservationsCount ?? 0}, openVolunteerTasks=${ctx.openTasksCount ?? 0}.`,
      ctx.verifiedNgosSummary?.length
        ? `Verified NGOs in scope: ${ctx.verifiedNgosSummary.join('; ')}.`
        : '',
      'Guidelines:',
      '- Always refer to the platform as Share Dish.',
      '- Answer the user\'s actual question directly, concisely, and helpfully.',
      '- Explain role portals (/auth/provider/login, /auth/ngo/login, /auth/volunteer/login), surplus listing, NGO reservations, volunteer QR handovers, and food safety declarations when asked.',
      '- Never claim AI certifies food safety and never fabricate unavailable listings or NGO data.',
    ]
      .filter(Boolean)
      .join('\n');

    const historyLines = (body.history || [])
      .slice(-6)
      .map((m) => `${m.sender === 'user' ? 'User' : 'Assistant'}: ${m.text}`)
      .join('\n');

    const promptText = historyLines
      ? `${systemPrompt}\n\nRecent conversation:\n${historyLines}\n\nUser: ${message}`
      : `${systemPrompt}\n\nUser: ${message}`;

    const models = ['gemini-3.5-flash-lite', 'gemini-3.5-flash', 'gemini-2.5-flash'];
    let lastError = 'Gemini request failed.';

    const callModel = async (model: string): Promise<{ ok: boolean; reply?: string; err?: string }> => {
      const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${encodeURIComponent(
        geminiApiKey
      )}`;

      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 15000);
      try {
        const geminiRes = await fetch(url, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          signal: controller.signal,
          body: JSON.stringify({
            contents: [{ role: 'user', parts: [{ text: promptText }] }],
            generationConfig: { temperature: 0.5, maxOutputTokens: 2048 },
          }),
        });
        clearTimeout(timer);

        const data = (await geminiRes.json().catch(() => ({}))) as {
          candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>;
          error?: { message?: string };
        };

        if (geminiRes.ok) {
          const reply = data.candidates?.[0]?.content?.parts?.[0]?.text?.trim();
          if (reply) return { ok: true, reply };
        }
        return { ok: false, err: data.error?.message || `Gemini HTTP ${geminiRes.status}` };
      } catch (err) {
        clearTimeout(timer);
        return { ok: false, err: (err as Error).message || 'Gemini timeout' };
      }
    };

    for (const model of models) {
      const attempt = await callModel(model);
      if (attempt.ok && attempt.reply) {
        res.status(200).json({ success: true, reply: attempt.reply, source: 'gemini', model });
        return;
      }
      lastError = attempt.err || lastError;
    }

    // Dynamic fallback: query available generateContent models for this API key
    try {
      const listRes = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models?key=${encodeURIComponent(geminiApiKey)}`
      );
      if (listRes.ok) {
        const listData = (await listRes.json()) as {
          models?: Array<{ name?: string; supportedGenerationMethods?: string[] }>;
        };
        const candidate = listData.models?.find(
          (m) =>
            m.supportedGenerationMethods?.includes('generateContent') &&
            m.name?.includes('flash')
        ) || listData.models?.find((m) => m.supportedGenerationMethods?.includes('generateContent'));
        const modelId = candidate?.name?.replace(/^models\//, '');
        if (modelId) {
          const attempt = await callModel(modelId);
          if (attempt.ok && attempt.reply) {
            res.status(200).json({ success: true, reply: attempt.reply, source: 'gemini', model: modelId });
            return;
          }
          lastError = attempt.err || lastError;
        }
      }
    } catch {
      // ignore ListModels failure
    }

    res.status(502).json({ success: false, message: lastError });
  } catch (err) {
    res.status(500).json({
      success: false,
      message: (err as Error).message || 'Internal server error',
    });
  }
}
