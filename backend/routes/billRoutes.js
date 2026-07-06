const express = require('express');
const {
  getBills,
  getBillById,
  createBill,
  payBill,
  downloadInvoicePDF,
} = require('../controllers/billController');
const { protect, restrictTo } = require('../middleware/authMiddleware');

const router = express.Router();

router.use(protect);

router.route('/')
  .get(getBills)
  .post(restrictTo('Admin', 'Receptionist'), createBill);

router.route('/:id')
  .get(getBillById);

router.route('/:id/pay')
  .put(payBill);

router.route('/:id/pdf')
  .get(downloadInvoicePDF);

module.exports = router;
