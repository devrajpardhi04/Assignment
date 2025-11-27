const pool = require('../config/database');
const { filterFields } = require('../utils/fieldFilter');

// Build WHERE clause for filters (only failed transactions)
const buildWhereClause = (filters) => {
  const conditions = ['ts.status = $1'];
  const params = ['failed'];
  let paramIndex = 2;

  if (filters.startDate) {
    conditions.push(`ts.transaction_date >= $${paramIndex}`);
    params.push(filters.startDate);
    paramIndex++;
  }

  if (filters.endDate) {
    conditions.push(`ts.transaction_date <= $${paramIndex}`);
    params.push(filters.endDate + ' 23:59:59');
    paramIndex++;
  }

  if (filters.paymentMethod) {
    conditions.push(`ts.payment_method = $${paramIndex}`);
    params.push(filters.paymentMethod);
    paramIndex++;
  }

  return {
    whereClause: 'WHERE ' + conditions.join(' AND '),
    params
  };
};

const getFailedTransactions = async (req, res) => {
  try {
    const { 
      startDate, endDate, paymentMethod,
      page = 1, limit = 50 
    } = req.query;

    const filters = { startDate, endDate, paymentMethod };
    const { whereClause, params } = buildWhereClause(filters);

    const offset = (parseInt(page) - 1) * parseInt(limit);
    params.push(parseInt(limit), offset);

    const query = `
      SELECT 
        ts.id,
        ts.fee_bill_id,
        ts.student_id,
        ts.school_id,
        ts.amount,
        ts.payment_method,
        ts.status,
        ts.transaction_date,
        ts.payment_gateway_ref,
        ts.failure_reason,
        ts.debug_info
      FROM transaction_status ts
      ${whereClause}
      ORDER BY ts.transaction_date DESC
      LIMIT $${params.length - 1} OFFSET $${params.length}
    `;

    const result = await pool.query(query, params);

    // Apply field-level filtering (developer role can see debug_info)
    const filteredTransactions = filterFields(result.rows, req.user.role, 'transaction');

    res.json({
      transactions: filteredTransactions,
      page: parseInt(page),
      limit: parseInt(limit)
    });
  } catch (error) {
    console.error('Get failed transactions error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

module.exports = {
  getFailedTransactions
};

