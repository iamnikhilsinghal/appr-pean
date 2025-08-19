const router = require('express').Router();
const db = require('../db');
const { authRequired, requireRole } = require('../middleware/auth');
const bcrypt = require('bcrypt');

router.use(authRequired, requireRole('admin'));

router.get('/', async (_req, res) => {
  const { rows } = await db.query(
    'SELECT id, name, email, role, created_at FROM users ORDER BY created_at DESC'
  );
  res.json(rows);
});

router.post('/', async (req, res) => {
  const { name, email, password, role } = req.body || {};
  if (!name || !email || !password || !role) return res.status(400).json({ error: 'Missing fields' });

  if (!['user', 'approver', 'admin'].includes(role))
    return res.status(400).json({ error: 'Invalid role' });

  let hash = password;
  try { hash = await bcrypt.hash(password, 10); } catch {}
  const { rows } = await db.query(
    'INSERT INTO users (name, email, password, role) VALUES ($1,$2,$3,$4) RETURNING id, name, email, role, created_at',
    [name, email, hash, role]
  );
  res.status(201).json(rows[0]);
});

router.put('/:id', async (req, res) => {
  const { id } = req.params;
  const { name, email, password, role } = req.body || {};
  let set = [], vals = [], i = 1;
  if (name) { set.push(`name=$${i++}`); vals.push(name); }
  if (email) { set.push(`email=$${i++}`); vals.push(email); }
  if (password) { 
    let hash = password;
    try { hash = await bcrypt.hash(password, 10); } catch {}
    set.push(`password=$${i++}`); vals.push(hash); 
  }
  if (role) {
    if (!['user', 'approver', 'admin'].includes(role))
      return res.status(400).json({ error: 'Invalid role' });
    set.push(`role=$${i++}`); vals.push(role);
  }
  if (!set.length) return res.status(400).json({ error: 'Nothing to update' });

  vals.push(id);
  const { rows } = await db.query(
    `UPDATE users SET ${set.join(', ')} WHERE id=$${i} RETURNING id, name, email, role, created_at`,
    vals
  );
  res.json(rows[0]);
});

module.exports = router;
