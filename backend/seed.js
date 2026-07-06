const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const dotenv = require('dotenv');

// Load env variables
dotenv.config();

const User = require('./models/User');
const Patient = require('./models/Patient');
const Doctor = require('./models/Doctor');
const Appointment = require('./models/Appointment');
const Prescription = require('./models/Prescription');
const Bill = require('./models/Bill');
const AuditLog = require('./models/AuditLog');

const seedData = async () => {
  try {
    // Connect to database
    await mongoose.connect(process.env.MONGODB_URI, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });
    console.log('MongoDB Connected for seeding data...');

    // Clear existing data
    await User.deleteMany();
    await Patient.deleteMany();
    await Doctor.deleteMany();
    await Appointment.deleteMany();
    await Prescription.deleteMany();
    await Bill.deleteMany();
    await AuditLog.deleteMany();

    console.log('Cleared existing collections.');

    // Pre-hash password
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash('password123', salt);

    // Create base Users
    const usersData = [
      { name: 'Dr. Sarah Connor', email: 'sarah.connor@hms.com', password: hashedPassword, role: 'Doctor' },
      { name: 'Dr. John Doe', email: 'john.doe@hms.com', password: hashedPassword, role: 'Doctor' },
      { name: 'Admin User', email: 'admin@hms.com', password: hashedPassword, role: 'Admin' },
      { name: 'Front Desk Receptionist', email: 'receptionist@hms.com', password: hashedPassword, role: 'Receptionist' },
      { name: 'James Smith', email: 'james.smith@gmail.com', password: hashedPassword, role: 'Patient' },
      { name: 'Emily Davis', email: 'emily.davis@gmail.com', password: hashedPassword, role: 'Patient' },
    ];

    const users = await User.insertMany(usersData);
    console.log('Created Users.');

    // Find profiles
    const doc1User = users.find((u) => u.email === 'sarah.connor@hms.com');
    const doc2User = users.find((u) => u.email === 'john.doe@hms.com');
    const pat1User = users.find((u) => u.email === 'james.smith@gmail.com');
    const pat2User = users.find((u) => u.email === 'emily.davis@gmail.com');
    const adminUser = users.find((u) => u.role === 'Admin');

    // Create Doctors
    const doctor1 = await Doctor.create({
      user: doc1User._id,
      specialization: 'Cardiology',
      experience: 12,
      department: 'Cardiology',
      consultationFee: 150,
      availability: [
        { day: 'Monday', slots: ['09:00 - 10:00', '10:00 - 11:00', '14:00 - 15:00'] },
        { day: 'Wednesday', slots: ['09:00 - 10:00', '10:00 - 11:00', '14:00 - 15:00'] },
        { day: 'Friday', slots: ['09:00 - 10:00', '10:00 - 11:00', '14:00 - 15:00'] },
      ],
    });

    const doctor2 = await Doctor.create({
      user: doc2User._id,
      specialization: 'Pediatrics',
      experience: 8,
      department: 'Pediatrics',
      consultationFee: 100,
      availability: [
        { day: 'Tuesday', slots: ['10:00 - 11:00', '11:00 - 12:00', '15:00 - 16:00'] },
        { day: 'Thursday', slots: ['10:00 - 11:00', '11:00 - 12:00', '15:00 - 16:00'] },
      ],
    });
    console.log('Created Doctor profiles.');

    // Create Patients
    const patient1 = await Patient.create({
      user: pat1User._id,
      age: 45,
      gender: 'Male',
      bloodGroup: 'O+',
      phone: '555-0199',
      address: '742 Evergreen Terrace, Springfield',
      medicalHistory: [
        { condition: 'Hypertension', notes: 'Diagnosed 2 years ago, managed with medication.' },
      ],
      allergies: ['Penicillin'],
    });

    const patient2 = await Patient.create({
      user: pat2User._id,
      age: 28,
      gender: 'Female',
      bloodGroup: 'A-',
      phone: '555-0144',
      address: '123 Fake Street, Sector 7G',
      medicalHistory: [
        { condition: 'Seasonal Asthma', notes: 'Mild asthma during spring season.' },
      ],
      allergies: ['Peanuts'],
    });
    console.log('Created Patient profiles.');

    // Setup dates for mock historical analytics
    // E.g., appointments over the past few months
    const date1 = new Date();
    date1.setDate(date1.getDate() - 10); // 10 days ago
    date1.setUTCHours(0, 0, 0, 0);

    const date2 = new Date();
    date2.setDate(date2.getDate() - 5); // 5 days ago
    date2.setUTCHours(0, 0, 0, 0);

    const date3 = new Date();
    date3.setDate(date3.getDate() + 2); // 2 days in the future
    date3.setUTCHours(0, 0, 0, 0);

    // Create Appointments
    const appt1 = await Appointment.create({
      patient: patient1._id,
      doctor: doctor1._id,
      date: date1,
      timeSlot: '09:00 - 10:00',
      status: 'Completed',
      reason: 'Routine checkup for hypertension',
      notes: 'Patient exhibits normal blood pressure readings.',
    });

    const appt2 = await Appointment.create({
      patient: patient2._id,
      doctor: doctor2._id,
      date: date2,
      timeSlot: '10:00 - 11:00',
      status: 'Completed',
      reason: 'Mild wheezing and cough',
      notes: 'Asthma flare-up due to high pollen levels.',
    });

    const appt3 = await Appointment.create({
      patient: patient1._id,
      doctor: doctor2._id,
      date: date3,
      timeSlot: '11:00 - 12:00',
      status: 'Confirmed',
      reason: 'Consultation about generic pediatric advice',
      notes: '',
    });
    console.log('Created Appointments.');

    // Create Prescriptions
    await Prescription.create({
      appointment: appt1._id,
      patient: patient1._id,
      doctor: doctor1._id,
      date: date1,
      diagnosis: 'Controlled Hypertension',
      medicines: [
        { name: 'Lisinopril', dosage: '10mg', frequency: 'Once daily', duration: '30 days' },
      ],
      advice: 'Reduce sodium intake and check blood pressure daily.',
    });

    await Prescription.create({
      appointment: appt2._id,
      patient: patient2._id,
      doctor: doctor2._id,
      date: date2,
      diagnosis: 'Seasonal Asthma Exacerbation',
      medicines: [
        { name: 'Albuterol Inhaler', dosage: '90mcg', frequency: '2 puffs every 4 hours as needed', duration: '14 days' },
        { name: 'Montelukast', dosage: '10mg', frequency: 'Once daily in evening', duration: '30 days' },
      ],
      advice: 'Avoid pollen exposure where possible and follow asthma action plan.',
    });
    console.log('Created Prescriptions.');

    // Create Bills
    await Bill.create({
      patient: patient1._id,
      appointment: appt1._id,
      consultationFee: 150,
      medicineCharges: 30,
      otherCharges: 20,
      paymentStatus: 'Paid',
      paymentMethod: 'Card',
      paidAt: date1,
    });

    await Bill.create({
      patient: patient2._id,
      appointment: appt2._id,
      consultationFee: 100,
      medicineCharges: 65,
      otherCharges: 0,
      paymentStatus: 'Paid',
      paymentMethod: 'Insurance',
      paidAt: date2,
    });
    console.log('Created Bills.');

    // Create Audit Logs
    await AuditLog.create([
      { user: adminUser._id, action: 'DB_SEED', details: 'Database initialized with seeder script data.', ipAddress: '127.0.0.1' },
      { user: doc1User._id, action: 'LOGIN', details: 'Dr. Sarah Connor logged into the portal.', ipAddress: '127.0.0.1' },
    ]);
    console.log('Created Audit Logs.');

    console.log('Seeding completed successfully!');
    process.exit();
  } catch (error) {
    console.error(`Seeding error: ${error.message}`);
    process.exit(1);
  }
};

seedData();
