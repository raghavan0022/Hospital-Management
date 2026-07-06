const express = require('express');
const {
  getPrescriptions,
  getPrescriptionById,
  createPrescription,
  downloadPrescriptionPDF,
} = require('../controllers/prescriptionController');
const { protect, restrictTo } = require('../middleware/authMiddleware');

const router = express.Router();

router.use(protect);

router.route('/')
  .get(getPrescriptions)
  .post(restrictTo('Doctor'), createPrescription);

router.route('/:id')
  .get(getPrescriptionById);

router.route('/:id/pdf')
  .get(downloadPrescriptionPDF);

module.exports = router;
