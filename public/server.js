const express = require('express');
const mysql = require('mysql2');
const cors = require('cors');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static('public'));

// Database connection
const db = mysql.createConnection({
    host: process.env.DB_HOST || 'localhost',
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_NAME || 'german_flashcards'
});

// Connect to database
db.connect((err) => {
    if (err) {
        console.error('Database connection failed:', err);
        return;
    }
    console.log('Connected to MySQL database');
});

// API Routes

// Get all vocabulary words
app.get('/api/vocabulary', (req, res) => {
    const { level, type, limit, offset } = req.query;
    
    let query = 'SELECT * FROM vocabulary WHERE 1=1';
    let params = [];
    
    if (level) {
        query += ' AND difficulty_level = ?';
        params.push(level);
    }
    
    if (type) {
        query += ' AND word_type = ?';
        params.push(type);
    }
    
    query += ' ORDER BY id';
    
    if (limit) {
        query += ' LIMIT ?';
        params.push(parseInt(limit));
        
        if (offset) {
            query += ' OFFSET ?';
            params.push(parseInt(offset));
        }
    }
    
    db.query(query, params, (err, results) => {
        if (err) {
            res.status(500).json({ error: err.message });
            return;
        }
        res.json(results);
    });
});

// Get random vocabulary words
app.get('/api/vocabulary/random', (req, res) => {
    const { count = 50, level } = req.query;
    
    let query = 'SELECT * FROM vocabulary';
    let params = [];
    
    if (level) {
        query += ' WHERE difficulty_level = ?';
        params.push(level);
    }
    
    query += ' ORDER BY RAND() LIMIT ?';
    params.push(parseInt(count));
    
    db.query(query, params, (err, results) => {
        if (err) {
            res.status(500).json({ error: err.message });
            return;
        }
        res.json(results);
    });
});

// Get single vocabulary word
app.get('/api/vocabulary/:id', (req, res) => {
    const { id } = req.params;
    
    db.query('SELECT * FROM vocabulary WHERE id = ?', [id], (err, results) => {
        if (err) {
            res.status(500).json({ error: err.message });
            return;
        }
        
        if (results.length === 0) {
            res.status(404).json({ error: 'Word not found' });
            return;
        }
        
        res.json(results[0]);
    });
});

// Add new vocabulary word
app.post('/api/vocabulary', (req, res) => {
    const { german_word, english_meaning, word_type, difficulty_level, example_sentence } = req.body;
    
    const query = 'INSERT INTO vocabulary (german_word, english_meaning, word_type, difficulty_level, example_sentence) VALUES (?, ?, ?, ?, ?)';
    
    db.query(query, [german_word, english_meaning, word_type, difficulty_level, example_sentence], (err, result) => {
        if (err) {
            res.status(500).json({ error: err.message });
            return;
        }
        
        res.status(201).json({ 
            id: result.insertId, 
            message: 'Word added successfully' 
        });
    });
});

// Get vocabulary statistics
app.get('/api/stats', (req, res) => {
    const queries = [
        'SELECT COUNT(*) as total FROM vocabulary',
        'SELECT difficulty_level, COUNT(*) as count FROM vocabulary GROUP BY difficulty_level',
        'SELECT word_type, COUNT(*) as count FROM vocabulary GROUP BY word_type'
    ];
    
    Promise.all(queries.map(query => 
        new Promise((resolve, reject) => {
            db.query(query, (err, results) => {
                if (err) reject(err);
                else resolve(results);
            });
        })
    )).then(([totalResult, levelResult, typeResult]) => {
        res.json({
            total: totalResult[0].total,
            byLevel: levelResult,
            byType: typeResult
        });
    }).catch(err => {
        res.status(500).json({ error: err.message });
    });
});

app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});
