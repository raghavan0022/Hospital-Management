const Patient = require('../models/Patient');
const Doctor = require('../models/Doctor');
const Appointment = require('../models/Appointment');
const Bill = require('../models/Bill');
const AuditLog = require('../models/AuditLog');

// @desc    Get Admin Dashboard Stats & Chart Data
// @route   GET /api/dashboard/stats
// @access  Private (Admin, Receptionist)
const getDashboardStats = async (req, res) => {
  try {
    // 1. Total counts
    const totalPatients = await Patient.countDocuments();
    const totalDoctors = await Doctor.countDocuments();
    const totalAppointments = await Appointment.countDocuments();

    // 2. Revenue calculation
    const paidBills = await Bill.find({ paymentStatus: 'Paid' });
    const totalRevenue = paidBills.reduce((acc, curr) => acc + curr.totalAmount, 0);

    // 3. Appointments per month (Aggregation)
    // We group by month of the appointment date
    const appointmentsByMonth = await Appointment.aggregate([
      {
        $group: {
          _id: { $month: '$date' },
          count: { $sum: 1 },
        },
      },
      { $sort: { _id: 1 } },
    ]);

    // Format to 12 months list
    const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const formattedAppointments = monthNames.map((name, index) => {
      const match = appointmentsByMonth.find((m) => m._id === index + 1);
      return {
        month: name,
        appointments: match ? match.count : 0,
      };
    });

    // 4. Revenue per month (Aggregation)
    const revenueByMonth = await Bill.aggregate([
      { $match: { paymentStatus: 'Paid', paidAt: { $exists: true } } },
      {
        $group: {
          _id: { $month: '$paidAt' },
          total: { $sum: '$totalAmount' },
        },
      },
      { $sort: { _id: 1 } },
    ]);

    const formattedRevenue = monthNames.map((name, index) => {
      const match = revenueByMonth.find((r) => r._id === index + 1);
      return {
        month: name,
        revenue: match ? match.total : 0,
      };
    });

    // 5. Doctor specializations distribution
    const specializations = await Doctor.aggregate([
      {
        $group: {
          _id: '$specialization',
          count: { $sum: 1 },
        },
      },
    ]);

    // 6. Recent Audit Logs
    const recentActivity = await AuditLog.find()
      .populate('user', 'name email role')
      .sort({ timestamp: -1 })
      .limit(10);

    res.json({
      success: true,
      data: {
        totals: {
          patients: totalPatients,
          doctors: totalDoctors,
          appointments: totalAppointments,
          revenue: totalRevenue,
        },
        appointmentsChart: formattedAppointments,
        revenueChart: formattedRevenue,
        specializations,
        recentActivity,
      },
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = {
  getDashboardStats,
};
