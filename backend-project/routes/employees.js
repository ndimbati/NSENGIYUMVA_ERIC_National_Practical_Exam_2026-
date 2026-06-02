const router = require('express').Router();
const db = require('../db');

const auth = (req, res, next) => req.session.user ? next() : res.status(401).json({ message: 'Unauthorized' });

router.get('/', auth, async (req, res) => {
  const { search } = req.query;
  let sql = `SELECT e.*, d.DepartmentName, p.PosName FROM Employee e
             LEFT JOIN Department d ON e.DepartmentID = d.DepartmentID
             LEFT JOIN Positions p ON e.PositionID = p.PositionID`;
  const params = [];
  if (search) {
    sql += ` WHERE e.EmpFirstName LIKE ? OR e.EmpLastName LIKE ? OR e.EmpEmail LIKE ?`;
    params.push(`%${search}%`, `%${search}%`, `%${search}%`);
  }
  sql += ' ORDER BY e.EmpLastName';
  const [rows] = await db.query(sql, params);
  res.json(rows);
});

router.get('/:id', auth, async (req, res) => {
  const [rows] = await db.query(
    `SELECT e.*, d.DepartmentName, p.PosName FROM Employee e
     LEFT JOIN Department d ON e.DepartmentID = d.DepartmentID
     LEFT JOIN Positions p ON e.PositionID = p.PositionID
     WHERE e.EmpID = ?`, [req.params.id]
  );
  if (!rows.length) return res.status(404).json({ message: 'Not found' });
  res.json(rows[0]);
});

router.post('/', auth, async (req, res) => {
  const { EmpFirstName, EmpLastName, EmpGender, EmpDateOfBirth, EmpEmail, EmpTelephone, EmpAddress, EmpHireDate, EmpStatus, DepartmentID, PositionID } = req.body;
  if (!EmpFirstName || !EmpLastName || !EmpGender || !EmpDateOfBirth || !EmpEmail || !EmpHireDate)
    return res.status(400).json({ message: 'Required fields missing' });
  try {
    const [r] = await db.query(
      `INSERT INTO Employee (EmpFirstName,EmpLastName,EmpGender,EmpDateOfBirth,EmpEmail,EmpTelephone,EmpAddress,EmpHireDate,EmpStatus,DepartmentID,PositionID)
       VALUES (?,?,?,?,?,?,?,?,?,?,?)`,
      [EmpFirstName, EmpLastName, EmpGender, EmpDateOfBirth, EmpEmail, EmpTelephone, EmpAddress, EmpHireDate, EmpStatus || 'active', DepartmentID || null, PositionID || null]
    );
    res.status(201).json({ EmpID: r.insertId });
  } catch (e) { res.status(400).json({ message: e.message }); }
});

router.put('/:id', auth, async (req, res) => {
  const { EmpFirstName, EmpLastName, EmpGender, EmpDateOfBirth, EmpEmail, EmpTelephone, EmpAddress, EmpHireDate, EmpStatus, DepartmentID, PositionID } = req.body;
  try {
    await db.query(
      `UPDATE Employee SET EmpFirstName=?,EmpLastName=?,EmpGender=?,EmpDateOfBirth=?,EmpEmail=?,EmpTelephone=?,EmpAddress=?,EmpHireDate=?,EmpStatus=?,DepartmentID=?,PositionID=?
       WHERE EmpID=?`,
      [EmpFirstName, EmpLastName, EmpGender, EmpDateOfBirth, EmpEmail, EmpTelephone, EmpAddress, EmpHireDate, EmpStatus, DepartmentID || null, PositionID || null, req.params.id]
    );
    res.json({ message: 'Updated' });
  } catch (e) { res.status(400).json({ message: e.message }); }
});

router.delete('/:id', auth, async (req, res) => {
  try {
    await db.query('DELETE FROM Employee WHERE EmpID=?', [req.params.id]);
    res.json({ message: 'Deleted' });
  } catch (e) { res.status(400).json({ message: e.message }); }
});

module.exports = router;
