const db = require('../config/db');

// GET /api/dashboard/summary
async function getSummary(req, res) {
  try {
    const [[income]] = await db.query(
      "SELECT COALESCE(SUM(amount), 0) AS total FROM financial_records WHERE type='income' AND is_deleted=0"
    );
    const [[expense]] = await db.query(
      "SELECT COALESCE(SUM(amount), 0) AS total FROM financial_records WHERE type='expense' AND is_deleted=0"
    );
    const [[{ count }]] = await db.query(
      'SELECT COUNT(*) AS count FROM financial_records WHERE is_deleted=0'
    );

    const totalIncome = parseFloat(income.total);
    const totalExpense = parseFloat(expense.total);

    return res.json({
      total_income: totalIncome,
      total_expenses: totalExpense,
      net_balance: totalIncome - totalExpense,
      total_records: count,
    });
  } catch (err) {
    console.error('getSummary error:', err);
    return res.status(500).json({ message: 'Internal server error.' });
  }
}

// GET /api/dashboard/by-category
async function getByCategory(req, res) {
  try {
    const [rows] = await db.query(
      `SELECT category, type,
              ROUND(SUM(amount), 2) AS total,
              COUNT(*) AS count
       FROM financial_records
       WHERE is_deleted = 0
       GROUP BY category, type
       ORDER BY total DESC`
    );
    return res.json(rows);
  } catch (err) {
    console.error('getByCategory error:', err);
    return res.status(500).json({ message: 'Internal server error.' });
  }
}

// GET /api/dashboard/monthly-trends
// Returns income and expense totals for each month over the last 12 months.
async function getMonthlyTrends(req, res) {
  try {
    const [rows] = await db.query(
      `SELECT
         DATE_FORMAT(date, '%Y-%m') AS month,
         type,
         ROUND(SUM(amount), 2) AS total
       FROM financial_records
       WHERE is_deleted = 0
         AND date >= DATE_SUB(CURDATE(), INTERVAL 12 MONTH)
       GROUP BY month, type
       ORDER BY month ASC`
    );

    return res.json(rows);
  } catch (err) {
    console.error('getMonthlyTrends error:', err);
    return res.status(500).json({ message: 'Internal server error.' });
  }
}

// GET /api/dashboard/recent
// Returns 10 recent records
async function getRecent(req, res) {
  try {
    const [rows] = await db.query(
      `SELECT r.id, r.amount, r.type, r.category, r.date, r.notes, u.name AS created_by_name
       FROM financial_records r
       LEFT JOIN users u ON r.created_by = u.id
       WHERE r.is_deleted = 0
       ORDER BY r.date DESC, r.created_at DESC
       LIMIT 10`
    );
    return res.json(rows);
  } catch (err) {
    console.error('getRecent error:', err);
    return res.status(500).json({ message: 'Internal server error.' });
  }
}

module.exports = { getSummary, getByCategory, getMonthlyTrends, getRecent };
