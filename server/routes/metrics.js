const router = require('express').Router();
const db = require('../db');
const { authRequired, requireRole } = require('../middleware/auth');

router.get('/status-counts', authRequired, async (_req, res) => {
  const { rows } = await db.query('SELECT status, COUNT(*)::int as count FROM requests GROUP BY status');
  res.json(rows);
});

router.get('/approver-load', authRequired, requireRole('admin','approver'), async (_req, res) => {
  const { rows } = await db.query(
    `SELECT u.name, COUNT(r.id)::int AS handled
     FROM requests r
     JOIN users u ON u.id = r.decided_by
     GROUP BY u.name
     ORDER BY handled DESC`
  );
  res.json(rows);
});

module.exports = router;
