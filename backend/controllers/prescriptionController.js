const Prescription = require('../models/Prescription');
const Appointment = require('../models/Appointment');
const Patient = require('../models/Patient');
const Doctor = require('../models/Doctor');
const AuditLog = require('../models/AuditLog');
const { generatePrescriptionPDF } = require('../utils/pdfGenerator');

// @desc    Get all prescriptions (Filtered by role)
// @route   GET /api/prescriptions
// @access  Private
const getPrescriptions = async (req, res) => {
  try {
    let query = {};

    if (req.user.role === 'Patient') {
      const patient = await Patient.findOne({ user: req.user._id });
      if (!patient) {
        return res.status(404).json({ success: false, message: 'Patient profile not found' });
      }
      query.patient = patient._id;
    } else if (req.user.role === 'Doctor') {
      const doctor = await Doctor.findOne({ user: req.user._id });
      if (!doctor) {
        return res.status(404).json({ success: false, message: 'Doctor profile not found' });
      }
      query.doctor = doctor._id;
    }

    const prescriptions = await Prescription.find(query)
      .populate({
        path: 'patient',
        populate: { path: 'user', select: 'name email' },
      })
      .populate({
        path: 'doctor',
        populate: { path: 'user', select: 'name email' },
      })
      .sort({ date: -1 });

    res.json({
      success: true,
      data: prescriptions,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get single prescription by ID
// @route   GET /api/prescriptions/:id
// @access  Private
const getPrescriptionById = async (req, res) => {
  try {
    const prescription = await Prescription.findById(req.params.id)
      .populate({
        path: 'patient',
        populate: { path: 'user', select: 'name email age gender phone' },
      })
      .populate({
        path: 'doctor',
        populate: { path: 'user', select: 'name email specialization' },
      });

    if (!prescription) {
      return res.status(404).json({ success: false, message: 'Prescription not found' });
    }

    // Auth validation
    if (
      req.user.role === 'Patient' &&
      prescription.patient.user._id.toString() !== req.user._id.toString()
    ) {
      return res.status(403).json({ success: false, message: 'Not authorized to view this prescription' });
    }

    res.json({
      success: true,
      data: prescription,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Create new prescription
// @route   POST /api/prescriptions
// @access  Private (Doctor)
const createPrescription = async (req, res) => {
  const { appointmentId, diagnosis, medicines, advice } = req.body;

  try {
    const doctor = await Doctor.findOne({ user: req.user._id });
    if (!doctor) {
      return res.status(403).json({ success: false, message: 'Only registered doctors can issue prescriptions' });
    }

    const appointment = await Appointment.findById(appointmentId);
    if (!appointment) {
      return res.status(404).json({ success: false, message: 'Appointment not found' });
    }

    // Verify doctor is the one assigned to the appointment
    if (appointment.doctor.toString() !== doctor._id.toString()) {
      return res.status(403).json({ success: false, message: 'You are not the designated doctor for this appointment' });
    }

    const parsedMedicines = typeof medicines === 'string' ? JSON.parse(medicines) : medicines;

    const prescription = await Prescription.create({
      appointment: appointmentId,
      patient: appointment.patient,
      doctor: doctor._id,
      diagnosis,
      medicines: parsedMedicines || [],
      advice: advice || '',
    });

    // Automatically mark appointment as completed
    appointment.status = 'Completed';
    await appointment.save();

    // Log action
    await AuditLog.create({
      user: req.user._id,
      action: 'CREATE_PRESCRIPTION',
      details: `Prescription (ID: ${prescription._id}) issued for Appointment ID: ${appointmentId}`,
      ipAddress: req.ip || '',
    });

    res.status(201).json({
      success: true,
      data: prescription,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Download Prescription PDF
// @route   GET /api/prescriptions/:id/pdf
// @access  Private
const downloadPrescriptionPDF = async (req, res) => {
  try {
    const prescription = await Prescription.findById(req.params.id)
      .populate({
        path: 'patient',
        populate: { path: 'user', select: 'name email age gender phone' },
      })
      .populate({
        path: 'doctor',
        populate: { path: 'user', select: 'name email specialization' },
      });

    if (!prescription) {
      return res.status(404).json({ success: false, message: 'Prescription not found' });
    }

    // Auth validation
    if (
      req.user.role === 'Patient' &&
      prescription.patient.user._id.toString() !== req.user._id.toString()
    ) {
      return res.status(403).json({ success: false, message: 'Not authorized to download this PDF' });
    }

    // Set Response headers
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader(
      'Content-Disposition',
      `attachment; filename=prescription-${prescription._id.toString().substring(0, 8)}.pdf`
    );

    // Call PDF kit helper
    generatePrescriptionPDF(prescription, res);
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = {
  getPrescriptions,
  getPrescriptionById,
  createPrescription,
  downloadPrescriptionPDF,
};
