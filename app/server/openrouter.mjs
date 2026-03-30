const OPENROUTER_TIMEOUT_MS = 45000;

class OpenRouterError extends Error {
  constructor(code, message, status = 500) {
    super(message);
    this.name = 'OpenRouterError';
    this.code = code;
    this.status = status;
  }
}

function getRequiredEnv(name) {
  const value = process.env[name]?.trim();
  if (!value) throw new OpenRouterError('config_error', `Missing required environment variable: ${name}`, 500);
  return value;
}

function getMessageText(messageContent) {
  if (typeof messageContent === 'string') return messageContent;
  if (Array.isArray(messageContent)) {
    return messageContent.map((item) => (typeof item === 'string' ? item : item?.text || '')).join('').trim();
  }
  return '';
}

function extractJsonObject(text) {
  const trimmed = text.trim();
  const withoutFences = trimmed.replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/i, '').trim();
  const start = withoutFences.indexOf('{');
  const end = withoutFences.lastIndexOf('}');
  if (start === -1 || end === -1 || end <= start) {
    throw new OpenRouterError('parse_error', 'Could not find a JSON object in the model response.', 502);
  }
  return withoutFences.slice(start, end + 1);
}

async function openRouterJson({ title, systemPrompt, payload, maxTokens = 1600 }) {
  const baseUrl = getRequiredEnv('OPENROUTER_BASE_URL');
  const apiKey = getRequiredEnv('OPENROUTER_API_KEY');
  const model = getRequiredEnv('OPENROUTER_MODEL');

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), OPENROUTER_TIMEOUT_MS);

  try {
    const response = await fetch(`${baseUrl.replace(/\/$/, '')}/chat/completions`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${apiKey}`,
        'HTTP-Referer': process.env.APP_BASE_URL || 'https://sundai-demo.local',
        'X-Title': title,
      },
      body: JSON.stringify({
        model,
        temperature: 0.35,
        max_tokens: maxTokens,
        response_format: { type: 'json_object' },
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: JSON.stringify(payload, null, 2) },
        ],
      }),
      signal: controller.signal,
    });

    const raw = await response.json().catch(() => null);
    if (!response.ok) {
      throw new OpenRouterError('upstream_error', raw?.error?.message || raw?.message || `OpenRouter failed with ${response.status}`, response.status);
    }

    const content = getMessageText(raw?.choices?.[0]?.message?.content);
    const parsed = JSON.parse(extractJsonObject(content));
    return { model, parsed };
  } catch (error) {
    if (error.name === 'AbortError') {
      throw new OpenRouterError('timeout_error', 'The OpenRouter request timed out.', 504);
    }
    if (error instanceof OpenRouterError) throw error;
    throw new OpenRouterError('upstream_error', error.message || 'Unable to reach OpenRouter.', 502);
  } finally {
    clearTimeout(timeout);
  }
}

const newsPrompt = `You are Headlines & Hues, an expert news editor. Given recent headlines, return valid JSON only with this exact shape:
{
  "heading": "Short title for the briefing.",
  "summary": "2-3 sentence daily read.",
  "topSignals": [
    { "topic": "signal name", "whyItMatters": "why this matters", "whatToWatch": "what to watch next" }
  ],
  "markdownBriefing": "Markdown briefing with sections and bullets."
}
Rules:
- Ground the response in the given headlines only.
- Be concise, sharp, and readable.
- Return 3 topSignals exactly.`;

const gradientPrompt = `You are Headlines & Hues, an art director turning topics into gradients.
Return valid JSON only in this shape:
{
  "title": "Short gradient title",
  "description": "1-2 sentence overview",
  "colors": [
    { "name": "color name", "hex": "#112233" },
    { "name": "color name", "hex": "#445566" },
    { "name": "color name", "hex": "#778899" },
    { "name": "color name", "hex": "#AABBCC" }
  ],
  "gradientCss": "linear-gradient(...)",
  "rationale": "why these colors fit",
  "headlineHook": "one short evocative line"
}
Rules:
- Return exactly 4 colors.
- All hex values must be valid 6-digit hex colors.
- The gradientCss must be usable directly in CSS.
- Make the palette feel intentional, not generic.`;

function normalizeColor(color, index) {
  const fallback = ['#0ea5e9', '#8b5cf6', '#f97316', '#facc15'][index] || '#94a3b8';
  const hex = typeof color?.hex === 'string' && /^#[0-9a-fA-F]{6}$/.test(color.hex.trim()) ? color.hex.trim() : fallback;
  return {
    name: typeof color?.name === 'string' && color.name.trim() ? color.name.trim() : `Color ${index + 1}`,
    hex,
  };
}

export async function generateNewsBriefing(headlines) {
  const { model, parsed } = await openRouterJson({
    title: 'Headlines & Hues News Briefing',
    systemPrompt: newsPrompt,
    payload: { headlines },
    maxTokens: 1400,
  });

  return {
    model,
    result: {
      heading: parsed?.heading?.trim() || 'Today in motion',
      summary: parsed?.summary?.trim() || 'A fast read of the most notable movement across the latest headlines.',
      topSignals: Array.isArray(parsed?.topSignals) ? parsed.topSignals.slice(0, 3).map((item) => ({
        topic: item?.topic?.trim() || 'Emerging shift',
        whyItMatters: item?.whyItMatters?.trim() || 'This cluster of headlines points to a broader change.',
        whatToWatch: item?.whatToWatch?.trim() || 'Watch how this evolves over the next cycle.',
      })) : [],
      markdownBriefing: parsed?.markdownBriefing?.trim() || '## Daily briefing\n\nNo formatted briefing was returned.',
    },
  };
}

export async function generateGradientConcept(prompt) {
  const { model, parsed } = await openRouterJson({
    title: 'Headlines & Hues Gradient Generator',
    systemPrompt: gradientPrompt,
    payload: { prompt },
    maxTokens: 900,
  });

  const colors = Array.isArray(parsed?.colors) ? parsed.colors.slice(0, 4).map(normalizeColor) : [];
  const safeColors = colors.length === 4 ? colors : [0, 1, 2, 3].map((index) => normalizeColor(colors[index], index));
  const fallbackGradient = `linear-gradient(135deg, ${safeColors.map((color) => color.hex).join(', ')})`;

  return {
    model,
    result: {
      title: parsed?.title?.trim() || 'Signal glow',
      description: parsed?.description?.trim() || 'An AI-composed gradient pulled from the emotional temperature of the prompt.',
      colors: safeColors,
      gradientCss: typeof parsed?.gradientCss === 'string' && parsed.gradientCss.includes('gradient') ? parsed.gradientCss.trim() : fallbackGradient,
      rationale: parsed?.rationale?.trim() || 'These colors balance urgency, clarity, and emotional tone from the source prompt.',
      headlineHook: parsed?.headlineHook?.trim() || 'A palette that reads the room before you do.',
    },
  };
}
