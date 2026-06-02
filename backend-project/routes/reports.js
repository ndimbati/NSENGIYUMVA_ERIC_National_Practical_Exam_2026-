const router = require('express').Router();
const db = require('../db');

const auth = (req, res, next) => req.session.user ? next() : res.status(401).json({ message: 'Unauthorized' });

const VALID_STATUSES = ['active', 'on leave', 'left', 'blacklisted', 'deceased', 'on mission'];

router.get('/by-status', auth, async (req, res) => {
  const { status } = req.query;
  if (!status || !VALID_STATUSES.includes(status))
    return res.status(400).json({ message: 'Invalid or missing status' });
  try {
    const [rows] = await db.query(
      `SELECT e.EmpID, e.EmpFirstName, e.EmpLastName, e.EmpGender, e.EmpEmail,
              e.EmpTelephone, e.EmpHireDate, e.EmpStatus, d.DepartmentName, p.PosName
       FROM Employee e
       LEFT JOIN Department d ON e.DepartmentID = d.DepartmentID
       LEFT JOIN Positions p ON e.PositionID = p.PositionID
       WHERE e.EmpStatus = ?
       ORDER BY d.DepartmentName, e.EmpLastName`,
      [status]
    );
    const byDept = rows.reduce((acc, emp) => {
      const dept = emp.DepartmentName || 'Unassigned';
      if (!acc[dept]) acc[dept] = [];
      acc[dept].push(emp);
      return acc;
    }, {});
    res.json({ status, total: rows.length, byDepartment: byDept });
  } catch (e) {
    res.status(500).json({ message: e.message });
  }
});

module.exports = router;
