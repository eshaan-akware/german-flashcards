import { neon } from '@neondatabase/serverless';

const sql = neon(process.env.DATABASE_URL);

export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, OPTIONS');
  
  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const [totalResult, levelResult, typeResult] = await Promise.all([
      sql`SELECT COUNT(*) as total FROM vocabulary`,
      sql`SELECT difficulty_level, COUNT(*) as count FROM vocabulary GROUP BY difficulty_level ORDER BY difficulty_level`,
      sql`SELECT word_type, COUNT(*) as count FROM vocabulary GROUP BY word_type ORDER BY word_type`
    ]);
    
    return res.json({
      total: parseInt(totalResult[0].total),
      byLevel: levelResult.map(row => ({ ...row, count: parseInt(row.count) })),
      byType: typeResult.map(row => ({ ...row, count: parseInt(row.count) }))
    });
    
  } catch (error) {
    console.error('Database error:', error);
    return res.status(500).json({ error: 'Internal server error' });
  }
}
