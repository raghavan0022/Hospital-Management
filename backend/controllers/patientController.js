const User = require('../models/User');
const Patient = require('../models/Patient');
const AuditLog = require('../models/AuditLog');
const { handleUpload } = require('../middleware/uploadMiddleware');

// @desc    Get all patients
// @route   GET /api/patients
// @access  Private (Admin, Doctor, Receptionist)
const getPatients = async (req, res) => {
  const page = parseInt(req.query.page) || 1;
  const limit = parseInt(req.query.limit) || 10;
  const skip = (page - 1) * limit;
  const search = req.query.search || '';

  try {
    let query = {};

    if (search) {
      // Find matching patient users
      const users = await User.find({
        name: { $regex: search, $options: 'i' },
        role: 'Patient',
      }).select('_id');
      
      const userIds = users.map((u) => u._id);
      query = { user: { $in: userIds } };
    }

    const total = await Patient.countDocuments(query);
    const patients = await Patient.find(query)
      .populate('user', 'name email avatar')
      .skip(skip)
      .limit(limit)
      .sort({ createdAt: -1 });

    res.json({
      success: true,
      data: patients,
      page,
      pages: Math.ceil(total / limit),
      total,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get patient details by ID
// @route   GET /api/patients/:id
// @access  Private (Admin, Doctor, Receptionist, or Patient Owner)
const getPatientById = async (req, res) => {
  try {
    const patient = await Patient.findById(req.params.id).populate('user', 'name email avatar');

    if (!patient) {
      return res.status(404).json({ success: false, message: 'Patient profile not found' });
    }

    // Security: Patients can only view their own profile
    if (req.user.role === 'Patient' && req.user._id.toString() !== patient.user._id.toString()) {
      return res.status(403).json({ success: false, message: 'Not authorized to view other patient profiles' });
    }

    res.json({
      success: true,
      data: patient,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Create new patient profile
// @route   POST /api/patients
// @access  Private (Admin, Receptionist)
const createPatient = async (req, res) => {
  const { name, email, password, age, gender, bloodGroup, phone, address, allergies, condition, notes } = req.body;

  try {
    const userExists = await User.findOne({ email });
    if (userExists) {
      return res.status(400).json({ success: false, message: 'A user with this email already exists' });
    }

    // Create base user
    const user = await User.create({
      name,
      email,
      password: password || '123456', // default initial password if none is provided
      role: 'Patient',
    });

    const medicalHistory = [];
    if (condition) {
      medicalHistory.push({
        condition,
        notes: notes || '',
      });
    }

    // Create patient profile
    const patient = await Patient.create({
      user: user._id,
      age,
      gender,
      bloodGroup: bloodGroup || 'Unknown',
      phone,
      address: address || '',
      allergies: allergies ? allergies.split(',').map((s) => s.trim()) : [],
      medicalHistory,
    });

    // Log action
    await AuditLog.create({
      user: req.user._id,
      action: 'CREATE_PATIENT',
      details: `Created patient profile for ${user.email} (Patient ID: ${patient._id})`,
      ipAddress: req.ip || '',
    });

    res.status(201).json({
      success: true,
      data: patient,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Update patient profile
// @route   PUT /api/patients/:id
// @access  Private (Admin, Receptionist, Doctor, or Patient Owner)
const updatePatient = async (req, res) => {
  try {
    const patient = await Patient.findById(req.params.id);
    if (!patient) {
      return res.status(404).json({ success: false, message: 'Patient profile not found' });
    }

    // Security: Patient can only update their own profile
    if (req.user.role === 'Patient' && req.user._id.toString() !== patient.user.toString()) {
      return res.status(403).json({ success: false, message: 'Not authorized to update this profile' });
    }

    // Update patient profile fields
    const fieldsToUpdate = ['age', 'gender', 'bloodGroup', 'phone', 'address'];
    fieldsToUpdate.forEach((field) => {
      if (req.body[field] !== undefined) {
        patient[field] = req.body[field];
      }
    });

    if (req.body.allergies !== undefined) {
      patient.allergies = Array.isArray(req.body.allergies)
        ? req.body.allergies
        : req.body.allergies.split(',').map((s) => s.trim()).filter((s) => s);
    }

    // If name/email are updated, update the referenced user document
    if (req.body.name || req.body.email) {
      const user = await User.findById(patient.user);
      if (user) {
        if (req.body.name) user.name = req.body.name;
        if (req.body.email) user.email = req.body.email;
        await user.save();
      }
    }

    // Push to medical history if provided
    if (req.body.condition) {
      patient.medicalHistory.push({
        condition: req.body.condition,
        notes: req.body.notes || '',
        diagnosedAt: new Date(),
      });
    }

    const updatedPatient = await patient.save();

    // Log action
    await AuditLog.create({
      user: req.user._id,
      action: 'UPDATE_PATIENT',
      details: `Updated patient details for Patient ID: ${patient._id}`,
      ipAddress: req.ip || '',
    });

    res.json({
      success: true,
      data: updatedPatient,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Upload documents for patient
// @route   POST /api/patients/:id/documents
// @access  Private (Admin, Doctor, Receptionist, or Patient Owner)
const uploadPatientDocument = async (req, res) => {
  try {
    const patient = await Patient.findById(req.params.id);
    if (!patient) {
      return res.status(404).json({ success: false, message: 'Patient profile not found' });
    }

    if (req.user.role === 'Patient' && req.user._id.toString() !== patient.user.toString()) {
      return res.status(403).json({ success: false, message: 'Not authorized to upload documents for this patient' });
    }

    if (!req.file) {
      return res.status(400).json({ success: false, message: 'Please upload a file' });
    }

    const fileUrl = await handleUpload(req.file);

    patient.documents.push({
      name: req.body.name || req.file.originalname,
      url: fileUrl,
      uploadedAt: new Date(),
    });

    await patient.save();

    // Log action
    await AuditLog.create({
      user: req.user._id,
      action: 'UPLOAD_DOCUMENT',
      details: `Uploaded document for Patient ID: ${patient._id}`,
      ipAddress: req.ip || '',
    });

    res.json({
      success: true,
      data: patient,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Delete patient profile
// @route   DELETE /api/patients/:id
// @access  Private (Admin)
const deletePatient = async (req, res) => {
  try {
    const patient = await Patient.findById(req.params.id);
    if (!patient) {
      return res.status(404).json({ success: false, message: 'Patient profile not found' });
    }

    // Delete base user and the patient profile
    const userId = patient.user;
    await Patient.findByIdAndDelete(req.params.id);
    await User.findByIdAndDelete(userId);

    // Log action
    await AuditLog.create({
      user: req.user._id,
      action: 'DELETE_PATIENT',
      details: `Deleted Patient profile and base User record (User ID: ${userId}, Patient ID: ${req.params.id})`,
      ipAddress: req.ip || '',
    });

    res.json({
      success: true,
      message: 'Patient profile and user account deleted successfully',
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = {
  getPatients,
  getPatientById,
  createPatient,
  updatePatient,
  uploadPatientDocument,
  deletePatient,
};
