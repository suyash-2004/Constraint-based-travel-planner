// test-hf.js — HuggingFace inference test using new router API
// Run with: node test-hf.js

require('dotenv').config();

const API_KEY = process.env.HUGGINGFACE_API_KEY;
const API_URL = process.env.HUGGINGFACE_API_URL ||
  'https://router.huggingface.co/v1/chat/completions';

const HF_MODEL =
  process.env.HUGGINGFACE_ROUTER_MODEL ||
  'mistralai/Mistral-7B-Instruct-v0.3:fastest';

console.log('\n🔍 HuggingFace Router API Test');
console.log('════════════════════════════════════════');
console.log('Endpoint:', API_URL);
console.log('Model   :', HF_MODEL);
console.log('API Key :', API_KEY ? `${API_KEY.slice(0, 8)}...${API_KEY.slice(-4)}` : '❌ NOT SET');
console.log('════════════════════════════════════════\n');

if (!API_KEY || !API_KEY.startsWith('hf_')) {
  console.error('❌ HUGGINGFACE_API_KEY not set or invalid in server/.env');
  process.exit(1);
}

async function runTest() {
  // ── Test 1: Basic chat ─────────────────────────────────────
  console.log('📡 Test 1: Basic chat completions ping...\n');

  const t1 = Date.now();
  try {
    const res = await fetch(API_URL, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${API_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: HF_MODEL,
        messages: [
          { role: 'system', content: 'You are a travel expert. Respond concisely.' },
          { role: 'user', content: 'Write ONE sentence about Goa as a travel destination.' },
        ],
        max_tokens: 80,
        temperature: 0.7,
        stream: false,
      }),
      signal: AbortSignal.timeout(40000),
    });

    const elapsed = ((Date.now() - t1) / 1000).toFixed(1);
    console.log(`HTTP: ${res.status} ${res.statusText}  (${elapsed}s)`);

    if (!res.ok) {
      const errText = await res.text();
      console.error('❌ Error response (first 500 chars):', errText.slice(0, 500));
      process.exit(1);
    }

    let body = null;
    try {
      body = await res.json();
    } catch (e) {
      const errText = await res.text();
      console.error('❌ Response was not valid JSON. First 500 chars:', errText.slice(0, 500));
      process.exit(1);
    }

    console.log('\n📥 Full API Response:');
    console.log(JSON.stringify(body, null, 2));

    const text = body?.choices?.[0]?.message?.content || '';
    console.log('\n✅ Generated text:', text.trim());
    if (body.usage) {
      console.log(`📊 Tokens — prompt: ${body.usage.prompt_tokens}, completion: ${body.usage.completion_tokens}, total: ${body.usage.total_tokens}`);
    }

  } catch (err) {
    console.error('❌ Test 1 failed:', err.message);
    process.exit(1);
  }

  // ── Test 2: Full JSON schema (as the app sends) ────────────
  console.log('\n\n📡 Test 2: Full JSON trip summary (app format)...\n');

  const t2 = Date.now();
  try {
    const res2 = await fetch(API_URL, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${API_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: HF_MODEL,
        messages: [
          {
            role: 'system',
            content: 'You are an expert AI travel writer. Always respond with ONLY valid JSON — no markdown, no extra text.',
          },
          {
            role: 'user',
            content: `Analyze this trip and return a JSON summary.

Trip: Bangalore → Goa | 4 days | 2 travelers | Balanced style | Budget: ₹25,000
Day 1: Baga Beach (beach), Calangute Beach (beach)
Day 2: Aguada Fort (heritage), Basilica of Bom Jesus (culture)
Day 3: Spice Plantation Tour (food+nature), Anjuna Flea Market (shopping)
Day 4: Palolem Beach (relaxation, last day)
Stay: La Cabana Beach Resort, ₹3,500/night
Transport: Bangalore to Goa by flight (1h 30m, ₹4,000/person)

Return ONLY this JSON:
{
  "tripTitle": "string",
  "tagline": "string",
  "openingSummary": "string (2-3 sentences)",
  "dayHighlights": "string (2-3 sentences)",
  "tipsAndClosing": "string (2-3 sentences)",
  "highlights": ["string","string","string","string"],
  "bestFor": "string",
  "topTip": "string",
  "budgetVerdict": "string (under 20 words)"
}`,
          },
        ],
        max_tokens: 800,
        temperature: 0.6,
        top_p: 0.92,
        stream: false,
      }),
      signal: AbortSignal.timeout(45000),
    });

    const elapsed2 = ((Date.now() - t2) / 1000).toFixed(1);
    console.log(`HTTP: ${res2.status} ${res2.statusText}  (${elapsed2}s)`);

    if (!res2.ok) {
      const errText = await res2.text();
      console.error('❌ Error response (first 500 chars):', errText.slice(0, 500));
      process.exit(1);
    }

    const body2 = await res2.json();
    console.log('\n📥 Full Raw Response:');
    console.log(JSON.stringify(body2, null, 2));

    const content = body2?.choices?.[0]?.message?.content || '';
    console.log('\n📝 Content extracted:\n', content);

    // Try to parse JSON
    const jsonStart = content.indexOf('{');
    const jsonEnd = content.lastIndexOf('}');
    if (jsonStart !== -1 && jsonEnd > jsonStart) {
      try {
        const parsed = JSON.parse(content.slice(jsonStart, jsonEnd + 1));
        console.log('\n\n✅ JSON PARSED SUCCESSFULLY!');
        console.log('══════════════════════════════════════');
        for (const [key, val] of Object.entries(parsed)) {
          const display = Array.isArray(val) ? JSON.stringify(val) : val;
          console.log(`${key.padEnd(15)}: ${String(display).slice(0, 80)}`);
        }
        console.log('══════════════════════════════════════');
        console.log('\n🎉 HuggingFace integration is working! The app will use real AI summaries.\n');
      } catch (e) {
        console.warn('\n⚠️  Could not parse JSON from content. App will use fallback summary.');
        console.warn('   Parse error:', e.message);
      }
    } else {
      console.warn('\n⚠️  No JSON object in response. Model returned plain text.');
      console.warn('   The app will use the fallback JSON summary in this case.');
    }

  } catch (err) {
    console.error('\n❌ Test 2 failed:', err.message);
  }
}

runTest();
