import { neon } from '@neondatabase/serverless';
import 'dotenv/config';

const sql = neon(process.env.DATABASE_URL);

async function initDatabase() {
  try {
    // Create table
    await sql`
      CREATE TABLE IF NOT EXISTS vocabulary (
        id SERIAL PRIMARY KEY,
        german_word VARCHAR(255) NOT NULL,
        english_meaning TEXT NOT NULL,
        word_type VARCHAR(50) DEFAULT 'other',
        difficulty_level VARCHAR(10) DEFAULT 'B1',
        example_sentence TEXT,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `;

    // Check if data exists
    const result = await sql`SELECT COUNT(*) FROM vocabulary`;
    const count = parseInt(result[0].count);

    if (count === 0) {
      console.log('Inserting sample data...');
      
      const sampleData = [
        ['abfahren', 'to depart, to leave', 'verb', 'B1', 'Der Zug fährt um 8 Uhr ab.'],
        ['abholen', 'to pick up, to collect', 'verb', 'B1', 'Ich hole dich am Bahnhof ab.'],
        ['arbeiten', 'to work', 'verb', 'B1', 'Ich arbeite in einer Bank.'],
        ['das Haus', 'the house', 'noun', 'B1', 'Das Haus ist sehr groß.'],
        ['das Auto', 'the car', 'noun', 'B1', 'Mein Auto ist rot.'],
        ['schön', 'beautiful, nice', 'adjective', 'B1', 'Das Wetter ist heute schön.'],
        ['schnell', 'fast, quick', 'adverb', 'B1', 'Er läuft sehr schnell.'],
        ['aber', 'but', 'other', 'B1', 'Ich möchte kommen, aber ich habe keine Zeit.'],
        // Add more sample data...
      ];

      for (const [german, english, type, level, example] of sampleData) {
        await sql`
          INSERT INTO vocabulary (german_word, english_meaning, word_type, difficulty_level, example_sentence) 
          VALUES (${german}, ${english}, ${type}, ${level}, ${example})
        `;
      }
      
      console.log('Sample data inserted successfully!');
    }
    
    console.log('Database initialized successfully!');
  } catch (error) {
    console.error('Database initialization failed:', error);
  }
}

initDatabase();
