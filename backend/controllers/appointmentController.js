const Appointment = require('../models/Appointment');
const Patient = require('../models/Patient');
const Doctor = require('../models/Doctor');
const User = require('../models/User');
const sendEmail = require('../utils/sendEmail');
const AuditLog = require('../models/AuditLog');

// @desc    Get all appointments (Filtered by role)
// @route   GET /api/appointments
// @access  Private
const getAppointments = async (req, res) => {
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

    const appointments = await Appointment.find(query)
      .populate({
        path: 'patient',
        populate: { path: 'user', select: 'name email avatar' },
      })
      .populate({
        path: 'doctor',
        populate: { path: 'user', select: 'name email avatar' },
      })
      .sort({ date: 1, timeSlot: 1 });

    res.json({
      success: true,
      data: appointments,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Book a new appointment
// @route   POST /api/appointments
// @access  Private (Admin, Receptionist, Patient)
const createAppointment = async (req, res) => {
  const { patientId, doctorId, date, timeSlot, reason } = req.body;

  try {
    let resolvedPatientId = patientId;

    // If patient books, resolve patient ID from logged-in user
    if (req.user.role === 'Patient') {
      const patient = await Patient.findOne({ user: req.user._id });
      if (!patient) {
        return res.status(404).json({ success: false, message: 'Patient profile not found' });
      }
      resolvedPatientId = patient._id;
    } else if (!resolvedPatientId) {
      return res.status(400).json({ success: false, message: 'Please select a patient' });
    }

    // Verify doctor exists
    const doctor = await Doctor.findById(doctorId).populate('user', 'name email');
    if (!doctor) {
      return res.status(404).json({ success: false, message: 'Doctor not found' });
    }

    // Convert date string to ISO date component only (zero out time)
    const appointmentDate = new Date(date);
    appointmentDate.setUTCHours(0, 0, 0, 0);

    // Verify day is in doctor availability
    const weekdays = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
    const appointmentDay = weekdays[appointmentDate.getUTCDay()];
    
    const dayAvailability = doctor.availability.find(
      (a) => a.day.toLowerCase() === appointmentDay.toLowerCase()
    );

    if (!dayAvailability) {
      return res.status(400).json({
        success: false,
        message: `Dr. ${doctor.user.name} is not available on ${appointmentDay}s`,
      });
    }

    if (!dayAvailability.slots.includes(timeSlot)) {
      return res.status(400).json({
        success: false,
        message: `Selected timeslot '${timeSlot}' is not in Dr. ${doctor.user.name}'s schedule on ${appointmentDay}s`,
      });
    }

    // Check for double booking
    const doubleBooked = await Appointment.findOne({
      doctor: doctorId,
      date: appointmentDate,
      timeSlot,
      status: { $ne: 'Cancelled' },
    });

    if (doubleBooked) {
      return res.status(400).json({
        success: false,
        message: 'This time slot is already booked for this doctor. Please select another slot.',
      });
    }

    // Create appointment
    const appointment = await Appointment.create({
      patient: resolvedPatientId,
      doctor: doctorId,
      date: appointmentDate,
      timeSlot,
      reason,
      status: req.user.role === 'Patient' ? 'Pending' : 'Confirmed',
    });

    // Load Patient details for email
    const patientDetail = await Patient.findById(resolvedPatientId).populate('user', 'name email');

    // Audit Log
    await AuditLog.create({
      user: req.user._id,
      action: 'BOOK_APPOINTMENT',
      details: `Booked appointment for Patient: ${patientDetail.user.name} with Doctor: Dr. ${doctor.user.name} (Appt ID: ${appointment._id})`,
      ipAddress: req.ip || '',
    });

    // Send confirmation emails
    const emailOptions = {
      email: patientDetail.user.email,
      subject: 'Appointment Booked Successfully - HMS Care',
      html: `
        <div style="font-family: Arial, sans-serif; padding: 20px; color: #333;">
          <h2>Your Appointment has been Scheduled</h2>
          <p>Dear ${patientDetail.user.name},</p>
          <p>Your appointment has been successfully booked with <strong>Dr. ${doctor.user.name}</strong> (${doctor.specialization}).</p>
          <div style="background-color: #f0fdfa; padding: 15px; border-radius: 5px; margin: 15px 0; border-left: 4px solid #0f766e;">
            <p style="margin: 5px 0;"><strong>Date:</strong> ${appointmentDate.toLocaleDateString()}</p>
            <p style="margin: 5px 0;"><strong>Time Slot:</strong> ${timeSlot}</p>
            <p style="margin: 5px 0;"><strong>Status:</strong> ${appointment.status}</p>
          </div>
          <p>If you need to reschedule or cancel, please log in to your dashboard or call our front desk.</p>
          <p>Warm regards,<br/>HMS Care Team</p>
        </div>
      `,
    };
    await sendEmail(emailOptions);

    res.status(201).json({
      success: true,
      data: appointment,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Update appointment details/status
// @route   PUT /api/appointments/:id
// @access  Private (Admin, Doctor, Receptionist, Patient Owner)
const updateAppointment = async (req, res) => {
  const { date, timeSlot, status, notes, reason } = req.body;

  try {
    const appointment = await Appointment.findById(req.params.id)
      .populate({ path: 'patient', populate: { path: 'user', select: 'name email' } })
      .populate({ path: 'doctor', populate: { path: 'user', select: 'name email' } });

    if (!appointment) {
      return res.status(404).json({ success: false, message: 'Appointment not found' });
    }

    // Auth check
    if (
      req.user.role === 'Patient' &&
      appointment.patient.user._id.toString() !== req.user._id.toString()
    ) {
      return res.status(403).json({ success: false, message: 'Not authorized to modify this appointment' });
    }

    let isRescheduled = false;

    // Reschedule checks
    if ((date && date !== appointment.date.toISOString()) || (timeSlot && timeSlot !== appointment.timeSlot)) {
      isRescheduled = true;

      const targetDate = date ? new Date(date) : appointment.date;
      targetDate.setUTCHours(0, 0, 0, 0);
      const targetSlot = timeSlot || appointment.timeSlot;

      // Verify availability
      const weekdays = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
      const appointmentDay = weekdays[targetDate.getUTCDay()];
      const doctor = await Doctor.findById(appointment.doctor);
      
      const dayAvailability = doctor.availability.find(
        (a) => a.day.toLowerCase() === appointmentDay.toLowerCase()
      );

      if (!dayAvailability || !dayAvailability.slots.includes(targetSlot)) {
        return res.status(400).json({
          success: false,
          message: `Doctor is not available at slot ${targetSlot} on ${appointmentDay}s`,
        });
      }

      // Check double booking
      const doubleBooked = await Appointment.findOne({
        _id: { $ne: appointment._id },
        doctor: appointment.doctor,
        date: targetDate,
        timeSlot: targetSlot,
        status: { $ne: 'Cancelled' },
      });

      if (doubleBooked) {
        return res.status(400).json({
          success: false,
          message: 'Target slot is already booked for this doctor.',
        });
      }

      appointment.date = targetDate;
      appointment.timeSlot = targetSlot;
    }

    if (status) {
      appointment.status = status;
    }
    if (notes !== undefined) {
      appointment.notes = notes;
    }
    if (reason) {
      appointment.reason = reason;
    }

    const updatedAppointment = await appointment.save();

    // Log action
    await AuditLog.create({
      user: req.user._id,
      action: 'UPDATE_APPOINTMENT',
      details: `Updated appointment (ID: ${appointment._id}) details. New status: ${appointment.status}. Rescheduled: ${isRescheduled}`,
      ipAddress: req.ip || '',
    });

    // Notify patient
    const emailOptions = {
      email: appointment.patient.user.email,
      subject: `Appointment Update - HMS Care`,
      html: `
        <div style="font-family: Arial, sans-serif; padding: 20px; color: #333;">
          <h2>Your Appointment has been Updated</h2>
          <p>Dear ${appointment.patient.user.name},</p>
          <p>Your appointment status or schedule has been updated with <strong>Dr. ${appointment.doctor.user.name}</strong>.</p>
          <div style="background-color: #f8fafc; padding: 15px; border-radius: 5px; margin: 15px 0; border-left: 4px solid #0f766e;">
            <p style="margin: 5px 0;"><strong>Date:</strong> ${appointment.date.toLocaleDateString()}</p>
            <p style="margin: 5px 0;"><strong>Time:</strong> ${appointment.timeSlot}</p>
            <p style="margin: 5px 0;"><strong>Status:</strong> <span style="font-weight: bold; color: #0f766e;">${appointment.status}</span></p>
          </div>
          <p>Thank you,<br/>HMS Care Team</p>
        </div>
      `,
    };
    await sendEmail(emailOptions);

    res.json({
      success: true,
      data: updatedAppointment,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = {
  getAppointments,
  createAppointment,
  updateAppointment,
};
