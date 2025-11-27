const express = require('express');
const router = express.Router();
const { authenticateToken, requireRole, applyFieldFilter } = require('../middleware/auth');
const developerController = require('../controllers/developerController');

// All developer routes require authentication and developer role
router.use(authenticateToken);
router.use(requireRole('developer'));

// Failed transactions - only accessible to developers
router.get('/failed-transactions',
  applyFieldFilter('transaction'),
  developerController.getFailedTransactions
);

module.exports = router;

