const models = new Map([
  ['gemini-3-flash-preview', 'GEMINI_TEXT_MODEL'],
  ['gemini-3.1-flash-image', 'GEMINI_IMAGE_FALLBACK_MODEL'],
  ['gemini-3.1-flash-lite-image', 'GEMINI_IMAGE_MODEL']
]);

export default async function handler(req, res) {
  const apiKey = (process.env.GEMINI_API_KEY || process.env.GEMINI_KEY || "").trim();
  const model = req.query.model;
  const fail = (status, message) => res.status(status).json({ error: { message } });
  if (req.method !== 'POST') return fail(405, 'Gunakan POST.');
  if (!models.has(model)) return fail(400, 'Model tidak dikenali.');
  if (!apiKey) return fail(503, 'Tetapkan GEMINI_API_KEY di Vercel.');
  const target = process.env[models.get(model)] || model;
  try {
    const upstream = await fetch(
      'https://generativelanguage.googleapis.com/v1beta/models/' + encodeURIComponent(target) + ':generateContent',
      { method: 'POST', headers: { 'Content-Type': 'application/json', 'x-goog-api-key': apiKey },
        body: typeof req.body === 'string' ? req.body : JSON.stringify(req.body) }
    );
    res.status(upstream.status).setHeader('Content-Type', 'application/json');
    return res.send(await upstream.text());
  } catch {
    return fail(502, 'Sambungan ke Gemini gagal.');
  }
}
