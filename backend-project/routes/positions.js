const router = require('express').Router();
const db = require('../db');

const auth = (req, res, next) => req.session.user ? next() : res.status(401).json({ message: 'Unauthorized' });

router.get('/', auth, async (req, res) => {
  const [rows] = await db.query('SELECT * FROM Positions ORDER BY PosName');
  res.json(rows);
});

router.post('/', auth, async (req, res) => {
  const { PosName, RequiredQualification } = req.body;
  if (!PosName) return res.status(400).json({ message: 'PosName required' });
  try {
    const [r] = await db.query('INSERT INTO Positions (PosName, RequiredQualification) VALUES (?,?)', [PosName, RequiredQualification]);
    res.status(201).json({ PositionID: r.insertId, PosName, RequiredQualification });
  } catch (e) { res.status(400).json({ message: e.message }); }
});

router.put('/:id', auth, async (req, res) => {
  const { PosName, RequiredQualification } = req.body;
  try {
    await db.query('UPDATE Positions SET PosName=?, RequiredQualification=? WHERE PositionID=?', [PosName, RequiredQualification, req.params.id]);
    res.json({ message: 'Updated' });
  } catch (e) { res.status(400).json({ message: e.message }); }
});

router.delete('/:id', auth, async (req, res) => {
  try {
    await db.query('DELETE FROM Positions WHERE PositionID=?', [req.params.id]);
    res.json({ message: 'Deleted' });
  } catch (e) { res.status(400).json({ message: e.message }); }
});

module.exports = router;
