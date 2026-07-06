const express = require('express');
const {
  getDoctors,
  getDoctorById,
  createDoctor,
  updateDoctor,
  deleteDoctor,
} = require('../controllers/doctorController');
const { protect, restrictTo } = require('../middleware/authMiddleware');

const router = express.Router();

router.use(protect);

router
  .route('/')
  .get(getDoctors)
  .post(restrictTo('Admin'), createDoctor);

router
  .route('/:id')
  .get(getDoctorById)
  .put(updateDoctor)
  .delete(restrictTo('Admin'), deleteDoctor);

module.exports = router;
