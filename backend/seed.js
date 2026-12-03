require('dotenv').config();
const mongoose = require('mongoose');
const User = require('./models/User');
const Appointment = require('./models/Appointment');
const Prescription = require('./models/Prescription');

const seedData = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('Connected to MongoDB for seeding...');

    await User.deleteMany({});
    await Appointment.deleteMany({});
    await Prescription.deleteMany({});

    const admin = await User.create({
      name: 'System Administrator',
      email: 'admin@mediconnect.in',
      password: 'Password@123',
      role: 'admin',
      phone: '+91 9876543210',
      isVerified: true,
    });

    const drSharma = await User.create({
      name: 'Dr. Ananya Sharma',
      email: 'dr.sharma@mediconnect.in',
      password: 'Password@123',
      role: 'doctor',
      phone: '+91 9811122233',
      gender: 'Female',
      specialization: 'Cardiology',
      qualification: 'MBBS, MD, DM (Cardiology)',
      experienceYears: 12,
      consultationFee: 800,
      bio: 'Senior Consultant Cardiologist specializing in preventive cardiology, hypertension, and heart failure management.',
      isVerified: true,
      availableSlots: ['09:00 AM', '10:30 AM', '12:00 PM', '03:00 PM', '05:00 PM'],
    });

    const drIyer = await User.create({
      name: 'Dr. Karthik Iyer',
      email: 'dr.iyer@mediconnect.in',
      password: 'Password@123',
      role: 'doctor',
      phone: '+91 9822233344',
      gender: 'Male',
      specialization: 'Dermatology',
      qualification: 'MBBS, MD (Dermatology)',
      experienceYears: 8,
      consultationFee: 600,
      bio: 'Clinical and aesthetic dermatologist experienced in chronic skin allergies, acne protocols, and tele-dermatology.',
      isVerified: true,
      availableSlots: ['10:00 AM', '11:30 AM', '02:00 PM', '04:30 PM', '06:30 PM'],
    });

    const drPending = await User.create({
      name: 'Dr. Vikram Sen',
      email: 'dr.sen@mediconnect.in',
      password: 'Password@123',
      role: 'doctor',
      phone: '+91 9833344455',
      gender: 'Male',
      specialization: 'General Medicine',
      qualification: 'MBBS, MD (Internal Medicine)',
      experienceYears: 6,
      consultationFee: 500,
      bio: 'Internal medicine specialist focusing on diabetes, thyroid disorders, and infectious diseases.',
      isVerified: false,
    });

    const patientRahul = await User.create({
      name: 'Rahul Verma',
      email: 'rahul@example.com',
      password: 'Password@123',
      role: 'patient',
      phone: '+91 9900112233',
      gender: 'Male',
      age: 32,
      bloodGroup: 'B+',
      medicalHistory: 'Mild seasonal allergic rhinitis; no known drug allergies.',
    });

    const today = new Date().toISOString().split('T')[0];

    const upcomingAppt = await Appointment.create({
      patient: patientRahul._id,
      doctor: drSharma._id,
      date: today,
      timeSlot: '05:00 PM',
      consultationType: 'Chat',
      symptoms: 'Occasional palpitations after evening workout and mild fatigue over the last week.',
      status: 'Confirmed',
      fee: drSharma.consultationFee,
      paymentStatus: 'Paid',
      roomId: 'medi-demo-room-01',
    });

    const completedAppt = await Appointment.create({
      patient: patientRahul._id,
      doctor: drIyer._id,
      date: '2026-11-20',
      timeSlot: '11:30 AM',
      consultationType: 'Chat',
      symptoms: 'Dry itchy rash on forearms for 10 days.',
      status: 'Completed',
      fee: drIyer.consultationFee,
      paymentStatus: 'Paid',
      roomId: 'medi-demo-room-02',
    });

    await Prescription.create({
      appointment: completedAppt._id,
      doctor: drIyer._id,
      patient: patientRahul._id,
      diagnosis: 'Contact Dermatitis (Mild)',
      medications: [
        {
          name: 'Tab. Levocetirizine 5mg',
          dosage: '1 Tablet',
          frequency: 'Once daily at night',
          duration: '7 days',
          instructions: 'Take after dinner',
        },
        {
          name: 'Mometasone Furoate 0.1% Cream',
          dosage: 'Thin layer',
          frequency: 'Twice daily',
          duration: '10 days',
          instructions: 'Apply gently over affected forearm areas',
        },
      ],
      labTests: ['Complete Blood Count (CBC)', 'Serum IgE'],
      advice: 'Use fragrance-free moisturizer twice daily and avoid harsh soaps.',
      followUpDate: '2026-12-05',
    });

    console.log('Seed data inserted successfully!');
    console.log('Admin Login:   admin@mediconnect.in / Password@123');
    console.log('Doctor Login:  dr.sharma@mediconnect.in / Password@123');
    console.log('Patient Login: rahul@example.com / Password@123');
    process.exit();
  } catch (error) {
    console.error('Seeding error:', error);
    process.exit(1);
  }
};

seedData();
