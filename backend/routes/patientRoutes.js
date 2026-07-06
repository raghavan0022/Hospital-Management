const express = require('express');
const {
  getPatients,
  getPatientById,
  createPatient,
  updatePatient,
  uploadPatientDocument,
  deletePatient,
} = require('../controllers/patientController');
const { protect, restrictTo } = require('../middleware/authMiddleware');
const { upload } = require('../middleware/uploadMiddleware');

const router = express.Router();

router.use(protect);

router
  .route('/')
  .get(restrictTo('Admin', 'Doctor', 'Receptionist'), getPatients)
  .post(restrictTo('Admin', 'Receptionist'), createPatient);

router
  .route('/:id')
  .get(getPatientById)
  .put(updatePatient)
  .delete(restrictTo('Admin'), deletePatient);

router.post('/:id/documents', upload.single('document'), uploadPatientDocument);

module.exports = router;
