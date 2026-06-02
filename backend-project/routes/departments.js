const router = require('express').Router();
const db = require('../db');

const auth = (req, res, next) => req.session.user ? next() : res.status(401).json({ message: 'Unauthorized' });

router.get('/', auth, async (req, res) => {
  const [rows] = await db.query('SELECT * FROM Department ORDER BY DepartmentName');
  res.json(rows);
});

router.post('/', auth, async (req, res) => {
  const { DepartmentName } = req.body;
  if (!DepartmentName) return res.status(400).json({ message: 'DepartmentName required' });
  try {
    const [r] = await db.query('INSERT INTO Department (DepartmentName) VALUES (?)', [DepartmentName]);
    res.status(201).json({ DepartmentID: r.insertId, DepartmentName });
  } catch (e) { res.status(400).json({ message: e.message }); }
});

router.put('/:id', auth, async (req, res) => {
  const { DepartmentName } = req.body;
  try {
    await db.query('UPDATE Department SET DepartmentName=? WHERE DepartmentID=?', [DepartmentName, req.params.id]);
    res.json({ message: 'Updated' });
  } catch (e) { res.status(400).json({ message: e.message }); }
});

router.delete('/:id', auth, async (req, res) => {
  try {
    await db.query('DELETE FROM Department WHERE DepartmentID=?', [req.params.id]);
    res.json({ message: 'Deleted' });
  } catch (e) { res.status(400).json({ message: e.message }); }
});

module.exports = router;
