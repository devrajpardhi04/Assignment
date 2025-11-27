// Field-level access control mapping
// Maps roles to allowed fields per resource type

const FIELD_PERMISSIONS = {
  admin: {
    transaction: [
      'id', 'fee_bill_id', 'student_id', 'school_id', 'amount',
      'payment_method', 'status', 'transaction_date', 'payment_gateway_ref',
      'failure_reason', 'debug_info', 'student_name', 'school_name',
      'grade', 'email', 'phone'
    ],
    metrics: [
      'total_fees_to_collect', 'collected_fees', 'pending_fees',
      'failed_fees', 'success_count', 'failed_count', 'total_transactions'
    ]
  },
  developer: {
    transaction: [
      'id', 'fee_bill_id', 'student_id', 'school_id', 'amount',
      'payment_method', 'status', 'transaction_date', 'payment_gateway_ref',
      'failure_reason', 'debug_info'
    ],
    metrics: [
      'failed_fees', 'failed_count'
    ]
  },
  school_admin: {
    transaction: [
      'id', 'amount', 'payment_method', 'status', 'transaction_date',
      'student_name', 'grade'
    ],
    metrics: [
      'collected_fees', 'pending_fees', 'success_count'
    ]
  }
};

/**
 * Filter object fields based on user role and resource type
 * @param {Object} data - The data object to filter
 * @param {string} role - User role (admin, developer, school_admin)
 * @param {string} resourceType - Resource type (transaction, metrics)
 * @returns {Object} - Filtered object with only allowed fields
 */
function filterFields(data, role, resourceType) {
  const allowedFields = FIELD_PERMISSIONS[role]?.[resourceType] || [];
  
  if (!allowedFields.length) {
    return {};
  }

  if (Array.isArray(data)) {
    return data.map(item => filterFields(item, role, resourceType));
  }

  if (data && typeof data === 'object') {
    const filtered = {};
    for (const field of allowedFields) {
      if (field in data) {
        filtered[field] = data[field];
      }
    }
    return filtered;
  }

  return data;
}

module.exports = {
  filterFields,
  FIELD_PERMISSIONS
};

