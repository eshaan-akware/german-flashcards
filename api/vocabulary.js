import { neon } from '@neondatabase/serverless';

const sql = neon(process.env.DATABASE_URL);

export default async function handler(req, res) {
  // Enable CORS
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  
  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  try {
    if (req.method === 'GET') {
      const { level, type, limit, offset } = req.query;
      
      let query = 'SELECT * FROM vocabulary WHERE 1=1';
      const params = [];
      
      if (level) {
        query += ` AND difficulty_level = $${params.length + 1}`;
        params.push(level);
      }
      
      if (type) {
        query += ` AND word_type = $${params.length + 1}`;
        params.push(type);
      }
      
      query += ' ORDER BY id';
      
      if (limit) {
        query += ` LIMIT $${params.length + 1}`;
        params.push(parseInt(limit));
        
        if (offset) {
          query += ` OFFSET $${params.length + 1}`;
          params.push(parseInt(offset));
        }
      }
      
      const result = await sql(query, params);
      return res.json(result);
      
    } else if (req.method === 'POST') {
      const { german_word, english_meaning, word_type, difficulty_level, example_sentence } = req.body;
      
      if (!german_word || !english_meaning) {
        return res.status(400).json({ error: 'German word and English meaning are required' });
      }
      
      const result = await sql`
        INSERT INTO vocabulary (german_word, english_meaning, word_type, difficulty_level, example_sentence) 
        VALUES (${german_word}, ${english_meaning}, ${word_type || 'other'}, ${difficulty_level || 'B1'}, ${example_sentence})
        RETURNING id
      `;
      
      return res.status(201).json({ 
        id: result[0].id, 
        message: 'Word added successfully' 
      });
    }
    
    return res.status(405).json({ error: 'Method not allowed' });
    
  } catch (error) {
    console.error('Database error:', error);
    return res.status(500).json({ error: 'Internal server error' });
  }
}
