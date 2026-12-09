import { Router } from 'express';
import { query } from '../public/scripts/db.js'
import { GET_GAME_INFO, GET_GAMES } from '../queries/games.js'

const router = Router();

router.get('/', async (req, res) => {
  try {
    // Parse page and limit from URL query (?page=1&limit=25), with safe defaults
    const page = Math.max(1, parseInt(req.query.page, 10) || 1);
    const limit = Math.min(100, Math.max(1, parseInt(req.query.limit, 10) || 25)); // Cap at 100 max per page
    const offset = (page - 1) * limit;

    const gamesResult = await query(GET_GAMES, [limit, offset]);

    const countResult = await query('SELECT COUNT(*) FROM game');
    const totalGames = parseInt(countResult.rows[0].count, 10);
    const totalPages = Math.ceil(totalGames / limit);

    res.json({
      games: gamesResult.rows,
      pagination: {
        currentPage: page,
        totalPages,
        totalGames,
        limit,
      },
    });
  } catch (err) {
    console.error('Pagination query error:', err);
    res.status(500).json({ error: 'Failed to fetch games' });
  }
});

router.get('/:id', async (req, res) => {
  try {
    const result = await query(GET_GAME_INFO, [req.params.id]);
    if (result.rows.length === 0) return res.status(404).json({ error: 'Game not found' });
    res.json(result.rows[0]);
  } catch (err) {
    console.error('Database query error:', err);
    res.status(500).json({ error: 'Failed to fetch game details' });
  }
});

export default router;