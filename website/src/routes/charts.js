import { Router } from 'express';
import { query } from '../public/scripts/db.js'
import { GET_PLATFORMS, GET_ESRB_RATINGS, GET_GENRES, GET_NUM_GAMES,
  GET_GAMES_OF_GENRE, GET_GAMES_ON_PLATFORM, GET_GAMES_OF_ESRB, GET_GAMES
} from '../queries/charts.js'

const router = Router();

router.get('/query/general', async (req, res) => {
  try {
    const Begin = req.query.begin || '1900-01-01';
    const End = req.query.end || '2500-01-01';

    const generalResult = await query(GET_GAMES, [Begin, End])
    res.json(generalResult.rows);
  } catch (err) {
    console.error('Database query error:', err);
    res.status(500).json({ error: 'Failed to fetch games' });
  }
});

router.get('/query/genre', async (req, res) => {
  try {
    const Begin = req.query.begin || '1900-01-01';
    const End = req.query.end || '2500-01-01';
    const Attribute = req.query.attribute || NULL;

    const genreResult = await query(GET_GAMES_OF_GENRE, [Begin, End, Attribute])
    res.json(genreResult.rows);
  } catch (err) {
    console.error('Database query error:', err);
    res.status(500).json({ error: 'Failed to fetch games of genre' });
  }
});

router.get('/query/platform', async (req, res) => {
  try {
    const Begin = req.query.begin || '1900-01-01';
    const End = req.query.end || '2500-01-01';
    const Attribute = req.query.attribute || NULL;

    const platformResult = await query(GET_GAMES_ON_PLATFORM, [Begin, End, Attribute])
    res.json(platformResult.rows);
  } catch (err) {
    console.error('Database query error:', err);
    res.status(500).json({ error: 'Failed to fetch games on platform' });
  }
});

router.get('/query/esrb', async (req, res) => {
  try {
    const Begin = req.query.begin || '1900-01-01';
    const End = req.query.end || '2500-01-01';
    const Attribute = req.query.attribute || NULL;

    const esrbResult = await query(GET_GAMES_OF_ESRB, [Begin, End, Attribute])
    res.json(esrbResult.rows);
  } catch (err) {
    console.error('Database query error:', err);
    res.status(500).json({ error: 'Failed to fetch games of ESRB' });
  }
});

router.get('/filter/genre', async (req, res) => {
  try {
    const genreResult = await query(GET_GENRES, [])
    res.json(genreResult.rows);
  } catch (err) {
    console.error('Database query error:', err);
    res.status(500).json({ error: 'Failed to fetch genres' });
  }
})

router.get('/filter/platform', async (req, res) => {
  try {
    const platformResult = await query(GET_PLATFORMS, [])
    res.json(platformResult.rows);
  } catch (err) {
    console.error('Database query error:', err);
    res.status(500).json({ error: 'Failed to fetch platforms' });
  }
});

router.get('/filter/esrb', async (req, res) => {
  try {
    const esrbResult = await query(GET_ESRB_RATINGS, [])
    res.json(esrbResult.rows);
  } catch (err) {
    console.error('Database query error:', err);
    res.status(500).json({ error: 'Failed to fetch ESRB ratings' });
  }
});

router.get('/query/total', async (req, res) => {
  try {
    const numResult = await query(GET_NUM_GAMES, [])
    res.json(numResult.rows);
  } catch (err) {
    console.error('Database query error:', err);
    res.status(500).json({ error: 'Failed to fetch total number of games' });
  }
});

export default router;