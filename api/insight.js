import { generateStationInsight } from './_insight-core.js';

export default async function handler(req, res) {
  if (req.method && req.method !== 'GET') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const station = req.query?.station;
    const result = await generateStationInsight(
      Array.isArray(station) ? station[0] : station
    );
    return res.status(result.status).json(result.body);
  } catch (err) {
    console.error('Insight API error:', err);
    return res.status(500).json({
      error: err instanceof Error ? err.message : 'Зөвлөгөө үүсгэхэд алдаа гарлаа.',
    });
  }
}
