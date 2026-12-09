import express from 'express'
import path from 'path'
import { fileURLToPath } from 'url'
import pool from './public/scripts/db.js'
import gamesRouter from './routes/games.js';
import chartsRouter from './routes/charts.js';


const app = express();
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function verifyPool() {
  const client = await pool.connect();
  try {
    await client.query('SELECT 1');
    console.log('PostgreSQL pool connected successfully.');
  } catch (err) {
    console.error('Failed to connect to PostgreSQL:', err);
  } finally{
    client.release();
  }
}

verifyPool();

app.use(express.json());
app.use(express.urlencoded({ extended: false }));
app.use(express.static(path.join(__dirname, 'public')));

app.use('/api/games', gamesRouter);
app.use('/api/charts', chartsRouter);

app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

app.listen(process.env.WEBSITE_PORT, () => {
  console.log(`Server is running on port ${process.env.WEBSITE_PORT}`);
});