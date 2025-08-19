const router = require('express').Router();
const db = require('../db');
const { authRequired, requireRole } = require('../middleware/auth');
const upload = require('../utils/upload');

router.post('/', authRequired, requireRole('user'), upload.single('document'), async (req, res) => {
  const { category_id, title, description } = req.body || {};
  if (!category_id || !title || !description) return res.status(400).json({ error: 'Missing fields' });

  const docUrl = req.file ? `/uploads/${req.file.filename}` : null;

  const { rows } = await db.query(
    `INSERT INTO requests (user_id, category_id, title, description, document_url)
     VALUES ($1,$2,$3,$4,$5)
     RETURNING *`,
    [req.user.id, category_id, title, description, docUrl]
  );
  const reqRow = rows[0];

  await db.query(
    `INSERT INTO request_history (request_id, from_user, to_user, request_status, remarks)
     VALUES ($1, $2, NULL, 'initiated', 'Request created')`,
    [reqRow.id, req.user.id]
  );

  res.status(201).json(reqRow);
});

router.get('/mine', authRequired, requireRole('user'), async (req, res) => {
  const { rows } = await db.query(
    `SELECT r.*, c.title AS category_title
     FROM requests r JOIN categories c ON c.id = r.category_id
     WHERE r.user_id = $1
     ORDER BY r.created_at DESC`,
    [req.user.id]
  );
  res.json(rows);
});

router.get('/inbox', authRequired, requireRole('approver'), async (req, res) => {
  const { rows } = await db.query(
    `
    SELECT DISTINCT r.*
    FROM requests r
    LEFT JOIN LATERAL (
      SELECT rh.*
      FROM request_history rh
      WHERE rh.request_id = r.id
      ORDER BY rh.action_time DESC
      LIMIT 1
    ) last ON true
    WHERE 
      (last.request_status IN ('initiated','resubmitted') AND r.status IN ('pending','resubmitted'))
      OR 
      EXISTS (
        SELECT 1 FROM request_history rh2
        WHERE rh2.request_id = r.id 
          AND rh2.to_user = $1
          AND rh2.request_status = 'delegate'
      )
    ORDER BY r.created_at DESC
    `,
    [req.user.id]
  );
  res.json(rows);
});

router.get('/:id', authRequired, async (req, res) => {
  const { id } = req.params;
  const { rows } = await db.query('SELECT * FROM requests WHERE id = $1', [id]);
  const item = rows[0];
  if (!item) return res.status(404).json({ error: 'Not found' });

  if (req.user.role === 'user' && item.user_id !== req.user.id) {
    return res.status(403).json({ error: 'Forbidden' });
  }

  const hist = await db.query(
    `SELECT rh.*, fu.name as from_name, tu.name as to_name
     FROM request_history rh
     LEFT JOIN users fu ON fu.id = rh.from_user
     LEFT JOIN users tu ON tu.id = rh.to_user
     WHERE rh.request_id = $1
     ORDER BY rh.action_time ASC`,
    [id]
  );

  res.json({ request: item, history: hist.rows });
});

router.post('/:id/delegate', authRequired, requireRole('approver'), async (req, res) => {
  const { id } = req.params;
  const { to_approver_id, remarks } = req.body || {};
  if (!to_approver_id) return res.status(400).json({ error: 'to_approver_id required' });

  await db.query(
    `INSERT INTO request_history (request_id, from_user, to_user, request_status, remarks)
     VALUES ($1,$2,$3,'delegate',$4)`,
    [id, req.user.id, to_approver_id, remarks || 'Delegated']
  );
  res.json({ ok: true });
});

router.post('/:id/approve', authRequired, requireRole('approver'), async (req, res) => {
  const { id } = req.params;
  const { remarks } = req.body || {};
  const { rows } = await db.query(
    `UPDATE requests SET status='approved', decided_by=$1, decided_at=now()
     WHERE id=$2 RETURNING *`,
    [req.user.id, id]
  );
  const item = rows[0];
  if (!item) return res.status(404).json({ error: 'Not found' });

  await db.query(
    `INSERT INTO request_history (request_id, from_user, to_user, request_status, remarks)
     VALUES ($1,$2,NULL,'approved',$3)`,
    [id, req.user.id, remarks || 'Approved']
  );
  res.json(item);
});

router.post('/:id/reject', authRequired, requireRole('approver'), async (req, res) => {
  const { id } = req.params;
  const { remarks } = req.body || {};
  const { rows } = await db.query(
    `UPDATE requests SET status='rejected', decided_by=$1, decided_at=now()
     WHERE id=$2 RETURNING *`,
    [req.user.id, id]
  );
  const item = rows[0];
  if (!item) return res.status(404).json({ error: 'Not found' });

  await db.query(
    `INSERT INTO request_history (request_id, from_user, to_user, request_status, remarks)
     VALUES ($1,$2,$3,'rejected',$4)`,
    [id, req.user.id, item.user_id, remarks || 'Rejected']
  );
  res.json(item);
});

router.post('/:id/resubmit', authRequired, requireRole('user'), upload.single('document'), async (req, res) => {
  const { id } = req.params;
  const { title, description, category_id } = req.body || {};

  const { rows: existingRows } = await db.query('SELECT * FROM requests WHERE id=$1', [id]);
  const existing = existingRows[0];
  if (!existing) return res.status(404).json({ error: 'Not found' });
  if (existing.user_id !== req.user.id) return res.status(403).json({ error: 'Forbidden' });

  const docUrl = req.file ? `/uploads/${req.file.filename}` : existing.document_url;

  const { rows } = await db.query(
    `UPDATE requests
     SET title=COALESCE($1,title),
         description=COALESCE($2,description),
         category_id=COALESCE($3,category_id),
         document_url=$4,
         status='resubmitted',
         decided_by=NULL,
         decided_at=NULL
     WHERE id=$5
     RETURNING *`,
    [title ?? null, description ?? null, category_id ?? null, docUrl, id]
  );
  const item = rows[0];

  await db.query(
    `INSERT INTO request_history (request_id, from_user, to_user, request_status, remarks)
     VALUES ($1,$2,NULL,'resubmitted',$3)`,
    [id, req.user.id, 'Resubmitted by user']
  );

  res.json(item);
});

module.exports = router;
