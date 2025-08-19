const router = require('express').Router();
const db = require('../db');
const { authRequired, requireRole } = require('../middleware/auth');

router.get('/', authRequired, async (_req, res) => {
  const { rows } = await db.query(
    'SELECT id, title, isActive FROM categories WHERE isActive = true ORDER BY title'
  );
  res.json(rows);
});

router.post('/', authRequired, requireRole('admin'), async (req, res) => {
  const { title, isActive = true } = req.body || {};
  if (!title) return res.status(400).json({ error: 'Title required' });
  const { rows } = await db.query(
    'INSERT INTO categories (title, isActive, created_by) VALUES ($1,$2,$3) RETURNING *',
    [title, isActive, req.user.id]
  );
  res.status(201).json(rows[0]);
});

router.put('/:id', authRequired, requireRole('admin'), async (req, res) => {
  const { id } = req.params;
  const { title, isActive } = req.body || {};
  const { rows } = await db.query(
    'UPDATE categories SET title=COALESCE($1,title), isActive=COALESCE($2,isActive) WHERE id=$3 RETURNING *',
    [title ?? null, isActive ?? null, id]
  );
  res.json(rows[0]);
});

module.exports = router;
