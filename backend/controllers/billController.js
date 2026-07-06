const Bill = require('../models/Bill');
const Appointment = require('../models/Appointment');
const Patient = require('../models/Patient');
const Doctor = require('../models/Doctor');
const AuditLog = require('../models/AuditLog');
const { generateInvoicePDF } = require('../utils/pdfGenerator');

// @desc    Get all bills (Filtered by role)
// @route   GET /api/bills
// @access  Private
const getBills = async (req, res) => {
  try {
    let query = {};

    if (req.user.role === 'Patient') {
      const patient = await Patient.findOne({ user: req.user._id });
      if (!patient) {
        return res.status(404).json({ success: false, message: 'Patient profile not found' });
      }
      query.patient = patient._id;
    }

    const bills = await Bill.find(query)
      .populate({
        path: 'patient',
        populate: { path: 'user', select: 'name email' },
      })
      .populate({
        path: 'appointment',
        populate: {
          path: 'doctor',
          populate: { path: 'user', select: 'name' },
        },
      })
      .sort({ createdAt: -1 });

    res.json({
      success: true,
      data: bills,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get single bill details
// @route   GET /api/bills/:id
// @access  Private
const getBillById = async (req, res) => {
  try {
    const bill = await Bill.findById(req.params.id)
      .populate({
        path: 'patient',
        populate: { path: 'user', select: 'name email age gender phone address' },
      })
      .populate({
        path: 'appointment',
        populate: {
          path: 'doctor',
          populate: { path: 'user', select: 'name specialization' },
        },
      });

    if (!bill) {
      return res.status(404).json({ success: false, message: 'Bill invoice not found' });
    }

    // Security check
    if (
      req.user.role === 'Patient' &&
      bill.patient.user._id.toString() !== req.user._id.toString()
    ) {
      return res.status(403).json({ success: false, message: 'Not authorized to view this bill invoice' });
    }

    res.json({
      success: true,
      data: bill,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Generate a new bill
// @route   POST /api/bills
// @access  Private (Admin, Receptionist)
const createBill = async (req, res) => {
  const { appointmentId, medicineCharges, otherCharges, paymentStatus } = req.body;

  try {
    const appointment = await Appointment.findById(appointmentId).populate('doctor');
    if (!appointment) {
      return res.status(404).json({ success: false, message: 'Appointment not found' });
    }

    // Check if a bill is already generated for this appointment
    const billExists = await Bill.findOne({ appointment: appointmentId });
    if (billExists) {
      return res.status(400).json({
        success: false,
        message: 'An invoice has already been generated for this appointment.',
        data: billExists,
      });
    }

    // Pull consultation fee from Doctor profile
    const consultationFee = appointment.doctor.consultationFee || 0;

    const bill = await Bill.create({
      patient: appointment.patient,
      appointment: appointmentId,
      consultationFee,
      medicineCharges: medicineCharges || 0,
      otherCharges: otherCharges || 0,
      paymentStatus: paymentStatus || 'Unpaid',
      paymentMethod: paymentStatus === 'Paid' ? 'Cash' : 'Pending',
    });

    // Log action
    await AuditLog.create({
      user: req.user._id,
      action: 'CREATE_BILL',
      details: `Generated invoice (ID: ${bill._id}) of $${bill.totalAmount} for Appointment ID: ${appointmentId}`,
      ipAddress: req.ip || '',
    });

    res.status(201).json({
      success: true,
      data: bill,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Pay / Mark invoice as Paid (Mock Transaction)
// @route   PUT /api/bills/:id/pay
// @access  Private (Admin, Receptionist, Patient Owner)
const payBill = async (req, res) => {
  const { paymentMethod } = req.body;

  try {
    const bill = await Bill.findById(req.params.id).populate('patient');
    if (!bill) {
      return res.status(404).json({ success: false, message: 'Bill invoice not found' });
    }

    // Auth Validation
    if (
      req.user.role === 'Patient' &&
      bill.patient.user.toString() !== req.user._id.toString()
    ) {
      return res.status(403).json({ success: false, message: 'Not authorized to process payment on this invoice' });
    }

    if (bill.paymentStatus === 'Paid') {
      return res.status(400).json({ success: false, message: 'This bill has already been paid.' });
    }

    bill.paymentStatus = 'Paid';
    bill.paymentMethod = paymentMethod || 'Card';
    bill.paidAt = new Date();
    await bill.save();

    // Log action
    await AuditLog.create({
      user: req.user._id,
      action: 'PAY_BILL',
      details: `Settled invoice (ID: ${bill._id}) via ${bill.paymentMethod}`,
      ipAddress: req.ip || '',
    });

    res.json({
      success: true,
      message: 'Payment received successfully. Invoice settled.',
      data: bill,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Download invoice PDF
// @route   GET /api/bills/:id/pdf
// @access  Private
const downloadInvoicePDF = async (req, res) => {
  try {
    const bill = await Bill.findById(req.params.id)
      .populate({
        path: 'patient',
        populate: { path: 'user', select: 'name email phone address' },
      })
      .populate({
        path: 'appointment',
        populate: {
          path: 'doctor',
          populate: { path: 'user', select: 'name specialization' },
        },
      });

    if (!bill) {
      return res.status(404).json({ success: false, message: 'Bill invoice not found' });
    }

    // Auth check
    if (
      req.user.role === 'Patient' &&
      bill.patient.user._id.toString() !== req.user._id.toString()
    ) {
      return res.status(403).json({ success: false, message: 'Not authorized to access this invoice PDF' });
    }

    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader(
      'Content-Disposition',
      `attachment; filename=invoice-${bill._id.toString().substring(0, 8)}.pdf`
    );

    generateInvoicePDF(bill, res);
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = {
  getBills,
  getBillById,
  createBill,
  payBill,
  downloadInvoicePDF,
};
