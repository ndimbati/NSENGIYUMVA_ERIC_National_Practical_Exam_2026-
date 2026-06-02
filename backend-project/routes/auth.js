const router = require('express').Router();
const bcrypt = require('bcryptjs');
const db = require('../db');

router.post('/login', async (req, res) => {
  const { username, password } = req.body;
  if (!username || !password) return res.status(400).json({ message: 'All fields required' });
  try {
    const [rows] = await db.query(
      `SELECT u.*, e.EmpFirstName, e.EmpLastName FROM Users u
       LEFT JOIN Employee e ON u.EmpID = e.EmpID
       WHERE u.UserName = ?`, [username]
    );
    if (!rows.length) return res.status(401).json({ message: 'Invalid credentials' });
    const valid = await bcrypt.compare(password, rows[0].Password);
    if (!valid) return res.status(401).json({ message: 'Invalid credentials' });
    req.session.user = { id: rows[0].UserID, username: rows[0].UserName, name: `${rows[0].EmpFirstName} ${rows[0].EmpLastName}` };
    res.json({ message: 'Login successful', user: req.session.user });
  } catch (e) {
    res.status(500).json({ message: e.message });
  }
});

router.post('/logout', (req, res) => {
  req.session.destroy(() => res.json({ message: 'Logged out' }));
});

router.get('/me', (req, res) => {
  if (req.session.user) return res.json(req.session.user);
  res.status(401).json({ message: 'Not authenticated' });
});

module.exports = router;
