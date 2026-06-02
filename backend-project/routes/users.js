const router = require('express').Router();
const bcrypt = require('bcryptjs');
const db = require('../db');

const auth = (req, res, next) => req.session.user ? next() : res.status(401).json({ message: 'Unauthorized' });

router.get('/', auth, async (req, res) => {
  const [rows] = await db.query(
    `SELECT u.UserID, u.UserName, u.EmpID, e.EmpFirstName, e.EmpLastName FROM Users u
     LEFT JOIN Employee e ON u.EmpID = e.EmpID`
  );
  res.json(rows);
});

router.post('/', auth, async (req, res) => {
  const { UserName, Password, EmpID } = req.body;
  if (!UserName || !Password) return res.status(400).json({ message: 'UserName and Password required' });
  try {
    const hashed = await bcrypt.hash(Password, 10);
    const [r] = await db.query('INSERT INTO Users (UserName, Password, EmpID) VALUES (?,?,?)', [UserName, hashed, EmpID || null]);
    res.status(201).json({ UserID: r.insertId });
  } catch (e) { res.status(400).json({ message: e.message }); }
});

router.put('/:id', auth, async (req, res) => {
  const { UserName, Password, EmpID } = req.body;
  try {
    if (Password) {
      const hashed = await bcrypt.hash(Password, 10);
      await db.query('UPDATE Users SET UserName=?, Password=?, EmpID=? WHERE UserID=?', [UserName, hashed, EmpID || null, req.params.id]);
    } else {
      await db.query('UPDATE Users SET UserName=?, EmpID=? WHERE UserID=?', [UserName, EmpID || null, req.params.id]);
    }
    res.json({ message: 'Updated' });
  } catch (e) { res.status(400).json({ message: e.message }); }
});

router.delete('/:id', auth, async (req, res) => {
  try {
    await db.query('DELETE FROM Users WHERE UserID=?', [req.params.id]);
    res.json({ message: 'Deleted' });
  } catch (e) { res.status(400).json({ message: e.message }); }
});

module.exports = router;
