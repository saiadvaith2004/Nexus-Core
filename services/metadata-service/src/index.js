const express = require('express');
const { Pool } = require('pg');
const cors = require('cors');
require('dotenv').config();

const app = express();
app.use(cors());
app.use(express.json());

const pool = new Pool({
  user: process.env.POSTGRES_USER,
  host: process.env.POSTGRES_HOST,
  database: process.env.POSTGRES_DB,
  password: process.env.POSTGRES_PASSWORD,
  port: process.env.POSTGRES_PORT,
});

// Initialize DB table
const initDB = async () => {
    let retries = 5;
    while (retries > 0) {
        try {
            await pool.query(`
                CREATE TABLE IF NOT EXISTS metadata (
                id SERIAL PRIMARY KEY,
                title TEXT NOT NULL,
                description TEXT,
                filepath TEXT,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
                );
            `);
            console.log('PostgreSQL table initialized');
            break;
        } catch (err) {
            console.error('Retrying DB connection...', err.message);
            retries -= 1;
            await new Promise(res => setTimeout(res, 5000));
        }
    }
};

initDB();

app.get('/api/health', (req, res) => {
  res.status(200).json({ status: 'ok' });
});

app.post('/api/metadata', async (req, res) => {
  const { title, description, filePath } = req.body;
  if (!title) return res.status(400).json({ error: 'title is required' });
  
  try {
    const result = await pool.query(
      'INSERT INTO metadata (title, description, filepath) VALUES ($1, $2, $3) RETURNING *',
      [title, description, filePath]
    );
    res.status(201).json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.get('/api/metadata', async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM metadata ORDER BY created_at DESC');
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

const PORT = 4000;
app.listen(PORT, () => {
  console.log(`Metadata service running on port ${PORT}`);
});
