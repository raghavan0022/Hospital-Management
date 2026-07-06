const User = require('../models/User');
const Doctor = require('../models/Doctor');
const AuditLog = require('../models/AuditLog');

// @desc    Get all doctors
// @route   GET /api/doctors
// @access  Public / Private (Available to all authenticated users)
const getDoctors = async (req, res) => {
  const department = req.query.department || '';
  const search = req.query.search || '';

  try {
    let query = {};
    if (department) {
      query.department = department;
    }

    if (search) {
      const users = await User.find({
        name: { $regex: search, $options: 'i' },
        role: 'Doctor',
      }).select('_id');
      const userIds = users.map((u) => u._id);
      query.user = { $in: userIds };
    }

    const doctors = await Doctor.find(query)
      .populate('user', 'name email avatar')
      .sort({ createdAt: -1 });

    res.json({
      success: true,
      data: doctors,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get doctor by ID
// @route   GET /api/doctors/:id
// @access  Private
const getDoctorById = async (req, res) => {
  try {
    const doctor = await Doctor.findById(req.params.id).populate('user', 'name email avatar');

    if (!doctor) {
      return res.status(404).json({ success: false, message: 'Doctor profile not found' });
    }

    res.json({
      success: true,
      data: doctor,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Create doctor profile
// @route   POST /api/doctors
// @access  Private (Admin)
const createDoctor = async (req, res) => {
  const { name, email, password, specialization, experience, department, consultationFee, availability } = req.body;

  try {
    const userExists = await User.findOne({ email });
    if (userExists) {
      return res.status(400).json({ success: false, message: 'A user with this email already exists' });
    }

    // Create user record
    const user = await User.create({
      name,
      email,
      password: password || '123456',
      role: 'Doctor',
    });

    // Create doctor profile
    const doctor = await Doctor.create({
      user: user._id,
      specialization,
      experience,
      department,
      consultationFee: consultationFee || 50,
      availability: availability || [
        { day: 'Monday', slots: ['09:00 - 10:00', '10:00 - 11:00', '11:00 - 12:00', '14:00 - 15:00', '15:00 - 16:00'] },
        { day: 'Wednesday', slots: ['09:00 - 10:00', '10:00 - 11:00', '11:00 - 12:00', '14:00 - 15:00', '15:00 - 16:00'] },
        { day: 'Friday', slots: ['09:00 - 10:00', '10:00 - 11:00', '11:00 - 12:00', '14:00 - 15:00', '15:00 - 16:00'] },
      ],
    });

    // Log action
    await AuditLog.create({
      user: req.user._id,
      action: 'CREATE_DOCTOR',
      details: `Created doctor profile for Dr. ${name} (Doctor ID: ${doctor._id})`,
      ipAddress: req.ip || '',
    });

    res.status(201).json({
      success: true,
      data: doctor,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Update doctor profile
// @route   PUT /api/doctors/:id
// @access  Private (Admin, Doctor owner)
const updateDoctor = async (req, res) => {
  try {
    const doctor = await Doctor.findById(req.params.id);
    if (!doctor) {
      return res.status(404).json({ success: false, message: 'Doctor profile not found' });
    }

    // Security check: Doctors can only update their own profile
    if (req.user.role === 'Doctor' && req.user._id.toString() !== doctor.user.toString()) {
      return res.status(403).json({ success: false, message: 'Not authorized to update this profile' });
    }

    const fieldsToUpdate = ['specialization', 'experience', 'department', 'consultationFee', 'availability', 'status'];
    fieldsToUpdate.forEach((field) => {
      if (req.body[field] !== undefined) {
        doctor[field] = req.body[field];
      }
    });

    // If name/email are updated, update referenced user document
    if (req.body.name || req.body.email) {
      const user = await User.findById(doctor.user);
      if (user) {
        if (req.body.name) user.name = req.body.name;
        if (req.body.email) user.email = req.body.email;
        await user.save();
      }
    }

    const updatedDoctor = await doctor.save();

    // Log action
    await AuditLog.create({
      user: req.user._id,
      action: 'UPDATE_DOCTOR',
      details: `Updated doctor profile details for Doctor ID: ${doctor._id}`,
      ipAddress: req.ip || '',
    });

    res.json({
      success: true,
      data: updatedDoctor,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Delete doctor profile
// @route   DELETE /api/doctors/:id
// @access  Private (Admin)
const deleteDoctor = async (req, res) => {
  try {
    const doctor = await Doctor.findById(req.params.id);
    if (!doctor) {
      return res.status(404).json({ success: false, message: 'Doctor profile not found' });
    }

    const userId = doctor.user;
    await Doctor.findByIdAndDelete(req.params.id);
    await User.findByIdAndDelete(userId);

    // Log action
    await AuditLog.create({
      user: req.user._id,
      action: 'DELETE_DOCTOR',
      details: `Deleted doctor profile and base user account (Doctor ID: ${req.params.id}, User ID: ${userId})`,
      ipAddress: req.ip || '',
    });

    res.json({
      success: true,
      message: 'Doctor profile and user account deleted successfully',
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = {
  getDoctors,
  getDoctorById,
  createDoctor,
  updateDoctor,
  deleteDoctor,
};
