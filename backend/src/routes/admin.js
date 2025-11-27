const express = require('express');
const router = express.Router();
const { authenticateToken, requireRole, applyFieldFilter } = require('../middleware/auth');
const adminController = require('../controllers/adminController');

// All admin routes require authentication
router.use(authenticateToken);

// Dashboard metrics - accessible to admin and school_admin
router.get('/dashboard-metrics', 
  requireRole('admin', 'school_admin'),
  applyFieldFilter('metrics'),
  adminController.getDashboardMetrics
);

// Transactions list - accessible to admin and school_admin
router.get('/transactions',
  requireRole('admin', 'school_admin'),
  applyFieldFilter('transaction'),
  adminController.getTransactions
);

// Transaction detail - accessible to admin and school_admin
router.get('/transactions/:id',
  requireRole('admin', 'school_admin'),
  applyFieldFilter('transaction'),
  adminController.getTransactionDetail
);

module.exports = router;

