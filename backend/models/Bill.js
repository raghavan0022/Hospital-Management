const mongoose = require('mongoose');

const billSchema = new mongoose.Schema(
  {
    patient: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Patient',
      required: true,
    },
    appointment: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Appointment',
      required: true,
    },
    consultationFee: {
      type: Number,
      required: true,
      default: 0,
    },
    medicineCharges: {
      type: Number,
      required: true,
      default: 0,
    },
    otherCharges: {
      type: Number,
      required: true,
      default: 0,
    },
    totalAmount: {
      type: Number,
      required: true,
      default: 0,
    },
    paymentStatus: {
      type: String,
      enum: ['Paid', 'Unpaid'],
      default: 'Unpaid',
    },
    paymentMethod: {
      type: String,
      enum: ['Cash', 'Card', 'Online', 'Insurance', 'Pending'],
      default: 'Pending',
    },
    paidAt: Date,
  },
  {
    timestamps: true,
  }
);

billSchema.pre('save', function (next) {
  this.totalAmount = this.consultationFee + this.medicineCharges + this.otherCharges;
  if (this.paymentStatus === 'Paid' && !this.paidAt) {
    this.paidAt = new Date();
  }
  next();
});

const Bill = mongoose.model('Bill', billSchema);
module.exports = Bill;
