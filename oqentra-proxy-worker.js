/**
 * OQENTRA Level-2 Tool-Calling Cloud Proxy (Cloudflare Worker — безплатен план до 100 000 заявки/ден)
 * Поддържа Native Gemini Function Calling (`tools` -> `functionCalls`) и проверка на лицензен код.
 *
 * Cloudflare Dashboard -> Workers -> Settings -> Variables & Secrets:
 *   GEMINI_API_KEY   = AIzaSy... (Secret)
 *   ALLOWED_LICENSES = OQ-2030-AAAA,OQ-2030-BBBB
 */
export default {
  async fetch(request, env) {
    const cors = {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'POST, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type, X-OQENTRA-License'
    };
    if (request.method === 'OPTIONS') return new Response(null, { headers: cors });
    if (request.method !== 'POST') return new Response('Method Not Allowed', { status: 405, headers: cors });

    const license = (request.headers.get('X-OQENTRA-License') || '').trim();
    const allowed = (env.ALLOWED_LICENSES || '').split(',').map((s) => s.trim()).filter(Boolean);
    if (allowed.length && !allowed.includes(license)) {
      return new Response(JSON.stringify({ error: 'Invalid or missing OQENTRA license key' }), {
        status: 401,
        headers: { ...cors, 'Content-Type': 'application/json' }
      });
    }

    const body = await request.json();
    const model = env.GEMINI_MODEL || 'gemini-2.5-flash';
    const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${env.GEMINI_API_KEY}`;

    const payload = {
      systemInstruction: { parts: [{ text: body.system || '' }] },
      contents: [{ role: 'user', parts: [{ text: body.prompt || '' }] }],
      generationConfig: { temperature: 0.2 }
    };
    if (Array.isArray(body.tools) && body.tools.length) {
      payload.tools = [{ functionDeclarations: body.tools }];
    }

    const upstream = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });

    const data = await upstream.json();
    const parts = (data && data.candidates && data.candidates[0] && data.candidates[0].content && data.candidates[0].content.parts) || [];
    const functionCalls = [];
    const texts = [];
    parts.forEach((p) => {
      if (p.functionCall) functionCalls.push(p.functionCall);
      if (p.text) texts.push(p.text);
    });

    return new Response(JSON.stringify({ text: texts.join('
'), functionCalls }), {
      status: upstream.status,
      headers: { ...cors, 'Content-Type': 'application/json' }
    });
  }
};
