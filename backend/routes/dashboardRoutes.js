const express = require('express');
const { getDashboardStats } = require('../controllers/dashboardController');
const { protect, restrictTo } = require('../middleware/authMiddleware');

const router = express.Router();

router.use(protect);
router.get('/stats', restrictTo('Admin', 'Receptionist'), getDashboardStats);

module.exports = router;
