const pool = require('../config/database');
const { filterFields } = require('../utils/fieldFilter');

// Build WHERE clause for filters
const buildWhereClause = (filters) => {
  const conditions = [];
  const params = [];
  let paramIndex = 1;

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

  if (filters.schoolId) {
    conditions.push(`ts.school_id = $${paramIndex}`);
    params.push(filters.schoolId);
    paramIndex++;
  }

  if (filters.grade) {
    conditions.push(`s.grade = $${paramIndex}`);
    params.push(filters.grade);
    paramIndex++;
  }

  if (filters.paymentMethod) {
    conditions.push(`ts.payment_method = $${paramIndex}`);
    params.push(filters.paymentMethod);
    paramIndex++;
  }

  if (filters.status) {
    conditions.push(`ts.status = $${paramIndex}`);
    params.push(filters.status);
    paramIndex++;
  }

  return {
    whereClause: conditions.length > 0 ? 'WHERE ' + conditions.join(' AND ') : '',
    params
  };
};

const getDashboardMetrics = async (req, res) => {
  try {
    const { startDate, endDate, schoolId, grade, paymentMethod } = req.query;
    
    const filters = { startDate, endDate, schoolId, grade, paymentMethod };
    const { whereClause, params } = buildWhereClause(filters);

    // Query for metrics with joins
    const metricsQuery = `
      SELECT 
        COALESCE(SUM(CASE WHEN ts.status = 'success' THEN ts.amount ELSE 0 END), 0) as collected_fees,
        COALESCE(SUM(CASE WHEN ts.status = 'failed' THEN ts.amount ELSE 0 END), 0) as failed_fees,
        COALESCE(COUNT(CASE WHEN ts.status = 'success' THEN 1 END), 0) as success_count,
        COALESCE(COUNT(CASE WHEN ts.status = 'failed' THEN 1 END), 0) as failed_count,
        COALESCE(COUNT(ts.id), 0) as total_transactions
      FROM transaction_status ts
      LEFT JOIN students s ON ts.student_id = s.id
      ${whereClause}
    `;

    // Total fees to collect (pending bills)
    const pendingParams = [];
    const pendingConditions = ["fb.status = 'pending'"];
    let pendingParamIndex = 1;

    // Always need JOIN for grade filter
    const needsJoin = filters.grade;

    if (filters.schoolId) {
      pendingConditions.push(`fb.school_id = $${pendingParamIndex}`);
      pendingParams.push(filters.schoolId);
      pendingParamIndex++;
    }

    if (filters.grade) {
      pendingConditions.push(`s.grade = $${pendingParamIndex}`);
      pendingParams.push(filters.grade);
      pendingParamIndex++;
    }

    const joinClause = needsJoin ? 'LEFT JOIN students s ON fb.student_id = s.id' : '';
    const pendingBillsQuery = `
      SELECT COALESCE(SUM(amount), 0) as pending_fees
      FROM fee_bills fb
      ${joinClause}
      WHERE ${pendingConditions.join(' AND ')}
    `;

    const [metricsResult, pendingResult] = await Promise.all([
      pool.query(metricsQuery, params),
      pool.query(pendingBillsQuery, pendingParams)
    ]);

    const metrics = {
      total_fees_to_collect: parseFloat(pendingResult.rows[0].pending_fees) || 0,
      collected_fees: parseFloat(metricsResult.rows[0].collected_fees) || 0,
      pending_fees: parseFloat(pendingResult.rows[0].pending_fees) || 0,
      failed_fees: parseFloat(metricsResult.rows[0].failed_fees) || 0,
      success_count: parseInt(metricsResult.rows[0].success_count) || 0,
      failed_count: parseInt(metricsResult.rows[0].failed_count) || 0,
      total_transactions: parseInt(metricsResult.rows[0].total_transactions) || 0
    };

    // Apply field-level filtering based on user role
    const filteredMetrics = filterFields(metrics, req.user.role, 'metrics');

    res.json({ metrics: filteredMetrics });
  } catch (error) {
    console.error('Dashboard metrics error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

const getTransactions = async (req, res) => {
  try {
    const { 
      startDate, endDate, schoolId, grade, paymentMethod, status,
      page = 1, limit = 50 
    } = req.query;

    const filters = { startDate, endDate, schoolId, grade, paymentMethod, status };
    const { whereClause, params } = buildWhereClause(filters);

    const offset = (parseInt(page) - 1) * parseInt(limit);
    params.push(parseInt(limit), offset);

    const transactionsQuery = `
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
        ts.debug_info,
        s.name as student_name,
        s.grade,
        s.email,
        s.phone,
        sch.name as school_name
      FROM transaction_status ts
      LEFT JOIN students s ON ts.student_id = s.id
      LEFT JOIN schools sch ON ts.school_id = sch.id
      ${whereClause}
      ORDER BY ts.transaction_date DESC
      LIMIT $${params.length - 1} OFFSET $${params.length}
    `;

    const result = await pool.query(transactionsQuery, params);

    // Apply field-level filtering
    const filteredTransactions = filterFields(result.rows, req.user.role, 'transaction');

    res.json({
      transactions: filteredTransactions,
      page: parseInt(page),
      limit: parseInt(limit)
    });
  } catch (error) {
    console.error('Get transactions error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

const getTransactionDetail = async (req, res) => {
  try {
    const { id } = req.params;

    const query = `
      SELECT 
        ts.*,
        s.name as student_name,
        s.grade,
        s.email,
        s.phone,
        sch.name as school_name
      FROM transaction_status ts
      LEFT JOIN students s ON ts.student_id = s.id
      LEFT JOIN schools sch ON ts.school_id = sch.id
      WHERE ts.id = $1
    `;

    const result = await pool.query(query, [id]);

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Transaction not found' });
    }

    // Apply field-level filtering
    const filteredTransaction = filterFields(result.rows[0], req.user.role, 'transaction');

    res.json({ transaction: filteredTransaction });
  } catch (error) {
    console.error('Get transaction detail error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

module.exports = {
  getDashboardMetrics,
  getTransactions,
  getTransactionDetail
};

