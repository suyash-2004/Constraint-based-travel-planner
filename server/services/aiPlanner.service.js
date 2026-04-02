// ============================================================
// aiPlanner.service.js — HuggingFace LLM via router.huggingface.co
// Uses OpenAI-compatible Chat Completions API format
// All config from .env — no hardcoded values
// ============================================================

// The new HuggingFace router uses OpenAI-compatible /v1/chat/completions
const getHFApiUrl = () =>
  process.env.HUGGINGFACE_API_URL ||
  'https://router.huggingface.co/v1/chat/completions';

const getHFApiKey = () => process.env.HUGGINGFACE_API_KEY;

// Router model supports policy suffixes like :fastest
const getHFModel = () =>
  process.env.HUGGINGFACE_ROUTER_MODEL ||
  'mistralai/Mistral-7B-Instruct-v0.3:fastest';

/**
 * JSON Response Schema the LLM must follow
 */
const RESPONSE_SCHEMA = {
  tripTitle: 'string — catchy 5-8 word title for the trip',
  tagline: 'string — short 8-12 word poetic tagline for the vibe',
  openingSummary: 'string — 2-3 sentences setting the scene and trip atmosphere',
  dayHighlights: 'string — 2-3 sentences walking through the best day-by-day experiences',
  tipsAndClosing: 'string — 2-3 sentences with practical tips and inspiring closing',
  highlights: 'array of exactly 4 strings — the best activities or experiences',
  bestFor: 'string — who this trip suits best',
  topTip: 'string — the single most important practical tip',
  budgetVerdict: 'string — 10-15 word assessment of the budget quality',
};

/**
 * Validate API key is real and not a placeholder
 */
function isHFConfigured() {
  const key = getHFApiKey();
  if (!key || typeof key !== 'string') return false;
  if (!key.startsWith('hf_') || key.length < 15) return false;
  const placeholders = ['YOUR_KEY', 'YOUR_TOKEN', 'PLACEHOLDER', 'KEY_HERE', 'hf_YOUR'];
  if (placeholders.some(p => key.toUpperCase().includes(p.toUpperCase()))) return false;
  return true;
}

/**
 * Build system + user messages for the chat completions API
 */
function buildMessages(tripData) {
  const {
    destination = 'the destination',
    source = 'your city',
    duration = 3,
    travelers = 1,
    travelStyle = 'balanced',
    preferences = [],
    accommodationType = 'hotel',
    transportPreference = 'balanced',
    days = [],
    selectedStay = {},
    totalEstimatedCost = 0,
    budget = totalEstimatedCost,
    costBreakdown = {},
    routePlan = [],
    warnings = [],
  } = tripData;

  const fmt = (n) => Number(n || 0).toLocaleString('en-IN');

  const daysSummary = days.map(d => {
    const acts = (d.activities || []).map(a => `${a.name} (${a.time}, ₹${fmt(a.estimatedCost)})`).join(', ');
    return `Day ${d.day} — ${d.theme}: ${acts || 'No activities listed'}`;
  }).join('\n');

  const breakdownSummary = Object.entries(costBreakdown)
    .map(([, v]) => `${v.label}: ₹${fmt(v.amount)} (${v.percentage}%)`)
    .join(' | ');

  const routeSummary = routePlan.length > 0
    ? `${routePlan[0].from} → ${routePlan[0].to} by ${routePlan[0].mode} (₹${fmt(routePlan[0].cost)}, ${routePlan[0].duration})`
    : 'Transport not specified';

  const stayInfo = selectedStay.name
    ? `${selectedStay.name} (${selectedStay.type || 'hotel'}, ${selectedStay.area}) — ₹${fmt(selectedStay.pricePerNight)}/night, ⭐${selectedStay.rating}`
    : 'Accommodation selected';

  const budgetStatus = (budget - totalEstimatedCost) >= 0
    ? `₹${fmt(budget - totalEstimatedCost)} under budget`
    : `₹${fmt(totalEstimatedCost - budget)} over budget`;

  const systemMessage = `You are an expert AI travel writer for Celestial Voyager, a premium constraint-based travel planning platform. You always respond with ONLY valid JSON — no markdown, no code fences, no explanations before or after the JSON.`;

  const userMessage = `Analyze this optimized travel itinerary and return a JSON trip summary.

=== TRIP DETAILS ===
Route: ${source} → ${destination}
Duration: ${duration} days | Travelers: ${travelers} | Style: ${travelStyle}
Interests: ${preferences.join(', ')} | Stay: ${accommodationType} | Transport: ${transportPreference}

=== BUDGET ===
User Budget: ₹${fmt(budget)} | Estimated Cost: ₹${fmt(totalEstimatedCost)} (${budgetStatus})
Breakdown: ${breakdownSummary}${warnings.length > 0 ? '\nNote: ' + warnings[0] : ''}

=== ACCOMMODATION ===
${stayInfo}

=== TRANSPORT ===
${routeSummary}

=== DAY-BY-DAY ITINERARY ===
${daysSummary}

=== REQUIRED JSON SCHEMA ===
${JSON.stringify(RESPONSE_SCHEMA, null, 2)}

Respond with ONLY the JSON object. No other text.`;

  return [
    { role: 'system', content: systemMessage },
    { role: 'user', content: userMessage },
  ];
}

/**
 * Extract JSON safely from LLM output (handles markdown fences, preamble, etc.)
 */
function extractJSON(text) {
  if (!text) return null;

  // Clean markdown fences
  let cleaned = text.replace(/```(?:json)?/g, '').replace(/```/g, '').trim();

  // Direct parse
  try { return JSON.parse(cleaned); } catch (_) {}

  // Find first { ... }
  const start = cleaned.indexOf('{');
  const end = cleaned.lastIndexOf('}');
  if (start !== -1 && end > start) {
    try { return JSON.parse(cleaned.slice(start, end + 1)); } catch (_) {}
  }

  return null;
}

/**
 * Validate the parsed JSON has the minimum required fields
 */
function validateJSON(parsed) {
  const required = ['tripTitle', 'tagline', 'openingSummary', 'dayHighlights', 'tipsAndClosing'];
  return required.every(k => parsed[k] && typeof parsed[k] === 'string' && parsed[k].length > 5);
}

/**
 * Main: generate AI trip summary using HuggingFace chat completions API
 */
async function generateAISummary(tripData) {
  if (!isHFConfigured()) {
    console.log('[AI] HuggingFace not configured → using fallback JSON summary');
    return generateFallbackJSON(tripData);
  }

  const apiUrl = getHFApiUrl();
  const apiKey = getHFApiKey();
  const model = getHFModel();
  const modelName = model.split(':')[0];
  const messages = buildMessages(tripData);

  console.log(`\n[AI] ══════════════════════════════════════════`);
  console.log(`[AI] Model    : ${modelName}`);
  console.log(`[AI] Trip     : ${tripData.source} → ${tripData.destination} | ${tripData.duration}d | ₹${tripData.budget}`);
  console.log(`[AI] ══════════════════════════════════════════`);

  try {
    const response = await fetch(apiUrl, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model,
        messages,
        max_tokens: parseInt(process.env.HF_MAX_TOKENS || '800'),
        temperature: parseFloat(process.env.HF_TEMPERATURE || '0.6'),
        top_p: 0.92,
        stream: false,
      }),
      signal: AbortSignal.timeout(parseInt(process.env.HF_TIMEOUT_MS || '45000')),
    });

    console.log(`[AI] HTTP ${response.status} ${response.statusText}`);

    if (!response.ok) {
      const errText = await response.text();
      console.error('[AI] ✗ API Error:', errText.slice(0, 300));
      return generateFallbackJSON(tripData);
    }

    const rawResult = await response.json();

    // ── Log the complete raw response ──────────────────────
    console.log('\n[AI] ══ RAW LLM RESPONSE ══════════════════════');
    console.log(JSON.stringify(rawResult, null, 2));
    console.log('[AI] ═══════════════════════════════════════════\n');

    // OpenAI-compatible response shape: choices[0].message.content
    const content = rawResult?.choices?.[0]?.message?.content || '';

    if (!content) {
      console.warn('[AI] ⚠ Empty content in response → using fallback');
      return generateFallbackJSON(tripData);
    }

    console.log('[AI] ── Extracted content (first 500 chars):');
    console.log(content.slice(0, 500));
    console.log('\n[AI] ───────────────────────────────────────────\n');

    // Parse JSON
    const parsed = extractJSON(content);

    if (!parsed) {
      console.warn('[AI] ⚠ JSON parse failed → using fallback');
      return generateFallbackJSON(tripData);
    }

    if (!validateJSON(parsed)) {
      console.warn('[AI] ⚠ JSON missing required fields:', Object.keys(parsed));
      return generateFallbackJSON(tripData);
    }

    // Normalize highlights to array
    if (!Array.isArray(parsed.highlights)) {
      parsed.highlights = String(parsed.highlights || '')
        .split(',')
        .map(s => s.trim())
        .filter(Boolean)
        .slice(0, 4);
    }

    console.log('[AI] ✓ Valid JSON summary from LLM');
    console.log('[AI] Trip Title:', parsed.tripTitle);
    return parsed;

  } catch (err) {
    if (err.name === 'AbortError' || err.name === 'TimeoutError') {
      console.error('[AI] ✗ Request timed out → using fallback');
    } else {
      console.error('[AI] ✗ Error:', err.message);
    }
    return generateFallbackJSON(tripData);
  }
}

/**
 * Deterministic JSON fallback — same shape as LLM response
 */
function generateFallbackJSON(tripData) {
  const {
    destination = 'the destination',
    source = 'your city',
    duration = 3,
    travelers = 1,
    travelStyle = 'balanced',
    preferences = [],
    days = [],
    selectedStay = {},
    totalEstimatedCost = 0,
    budget,
  } = tripData;

  const safeBudget = Number(budget || totalEstimatedCost || 0);
  const safeCost = Number(totalEstimatedCost || 0);
  const diff = safeBudget - safeCost;
  const isUnder = diff >= 0;
  const fmt = (n) => Number(n || 0).toLocaleString('en-IN');

  const topActivities = days
    .flatMap(d => d.activities || [])
    .slice(0, 6)
    .map(a => a.name)
    .filter(Boolean);

  const styleLabel = { budget: 'budget-friendly', balanced: 'well-balanced', luxury: 'luxury' }[travelStyle] || travelStyle;
  const prefStr = (preferences || []).slice(0, 2).join(' and ') || 'varied interests';

  return {
    tripTitle: `${duration}-Day ${destination} ${travelStyle.charAt(0).toUpperCase() + travelStyle.slice(1)} Experience`,
    tagline: `Where ${prefStr} meets perfectly optimized travel planning`,
    openingSummary: `Your ${styleLabel} journey from ${source} to ${destination} has been crafted to deliver exceptional experiences across ${duration} days for ${travelers} traveler${travelers > 1 ? 's' : ''}. Every activity, stay, and route has been optimized to keep you ${isUnder ? 'within' : 'close to'} your ₹${fmt(safeBudget)} budget while maximizing value and enjoyment.`,
    dayHighlights: topActivities.length > 0
      ? `Across ${duration} days, you'll discover ${topActivities.slice(0, 3).join(', ')}${topActivities[3] ? ` and ${topActivities[3]}` : ''} — all scheduled to minimize transit time. Activities are clustered by area each day so you spend more time experiencing and less time commuting.`
      : `Your ${duration}-day plan is structured for maximum efficiency, with activities clustered by area each day to reduce transit while covering the best of ${destination}.`,
    tipsAndClosing: `Book ${selectedStay.name || 'your accommodation'} at least 2 weeks ahead for the best rates. Carry ₹${fmt(Math.max(1000, Math.round(Math.abs(diff) * 0.3)))} extra cash for spontaneous local experiences and tips. ${destination} awaits — your perfectly optimized adventure begins now!`,
    highlights: topActivities.slice(0, 4),
    bestFor: travelers === 1 ? 'Solo explorers and independent travellers'
      : travelers === 2 ? 'Couples and pairs seeking shared adventures'
      : `Groups of ${travelers} looking for a well-organized trip`,
    topTip: `Plan your biggest attraction on Day 2 — you'll be rested and energized after the Day 1 arrival.`,
    budgetVerdict: isUnder
      ? `Excellent value — saving ₹${fmt(diff)} while getting the best of ${destination}`
      : `Tight on budget — consider one free attraction swap to stay comfortably within ₹${fmt(safeBudget)}`,
  };
}

module.exports = { generateAISummary, isHFConfigured, RESPONSE_SCHEMA };
