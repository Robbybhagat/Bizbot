const express = require('express');
const router = express.Router();
const User = require('../models/User');
const Business = require('../models/Business');
const Appointment = require('../models/Appointment');
const Order = require('../models/Order');
const Lead = require('../models/Lead');
const FAQ = require('../models/FAQ');

// @desc    Seed developer database with dummy data
// @route   POST /api/seed
// @access  Public (Dev only)
router.post('/', async (req, res) => {
  try {
    // 1. Wipe existing databases
    await User.deleteMany({});
    await Business.deleteMany({});
    await Appointment.deleteMany({});
    await Order.deleteMany({});
    await Lead.deleteMany({});
    await FAQ.deleteMany({});

    console.log('Seeding: databases cleared...');

    // 2. Create demo Business (type: clinic)
    const business = new Business({
      name: 'Elite Dental Clinic',
      type: 'clinic',
      phone: '+1 (555) 019-2834',
      address: '123 Health Ave, Suite 100, Wellness City',
      hours: '9:00 AM - 5:00 PM',
      twilioSid: '',
      twilioToken: '',
      openaiKey: '',
      whatsappNumber: '',
    });
    
    // We will set ownerId shortly
    await business.save();

    // 3. Create demo User
    // Password 'password123' will be hashed in pre-save middleware
    const user = new User({
      name: 'Demo Clinic Owner',
      email: 'demo@bizbot.com',
      password: 'password123',
      businessId: business._id,
      role: 'admin',
    });
    await user.save();

    // Update Business ownerId
    business.ownerId = user._id;
    await business.save();

    console.log('Seeding: Business and User created successfully...');

    // 4. Create 5 sample appointments
    const today = new Date();
    
    const tomorrow10 = new Date(today);
    tomorrow10.setDate(today.getDate() + 1);
    tomorrow10.setHours(10, 0, 0, 0);

    const tomorrow14 = new Date(today);
    tomorrow14.setDate(today.getDate() + 1);
    tomorrow14.setHours(14, 0, 0, 0);

    const yesterday11 = new Date(today);
    yesterday11.setDate(today.getDate() - 1);
    yesterday11.setHours(11, 0, 0, 0);

    const inTwoDays9 = new Date(today);
    inTwoDays9.setDate(today.getDate() + 2);
    inTwoDays9.setHours(9, 0, 0, 0);

    const inThreeDays16 = new Date(today);
    inThreeDays16.setDate(today.getDate() + 3);
    inThreeDays16.setHours(16, 0, 0, 0);

    const appointments = [
      {
        businessId: business._id,
        customerName: 'Alice Johnson',
        customerPhone: '+15551112222',
        service: 'Routine Dental Checkup',
        dateTime: tomorrow10,
        status: 'confirmed',
        notes: 'Requested a gentle hygienist.',
      },
      {
        businessId: business._id,
        customerName: 'Bob Smith',
        customerPhone: '+15553334444',
        service: 'Teeth Whitening',
        dateTime: tomorrow14,
        status: 'pending',
        notes: 'First time customer.',
      },
      {
        businessId: business._id,
        customerName: 'Charlie Brown',
        customerPhone: '+15555556666',
        service: 'Root Canal Treatment',
        dateTime: yesterday11,
        status: 'cancelled',
        notes: 'Cancelled due to work conflict.',
      },
      {
        businessId: business._id,
        customerName: 'Diana Prince',
        customerPhone: '+15557778888',
        service: 'Orthodontic Consultation',
        dateTime: inTwoDays9,
        status: 'confirmed',
        notes: 'Interested in Invisalign.',
      },
      {
        businessId: business._id,
        customerName: 'Ethan Hunt',
        customerPhone: '+15559990000',
        service: 'Dental Cleaning',
        dateTime: inThreeDays16,
        status: 'pending',
        notes: 'Wants to schedule future followups.',
      },
    ];
    await Appointment.insertMany(appointments);

    // 5. Create 5 sample orders
    const orders = [
      {
        businessId: business._id,
        customerName: 'Alice Johnson',
        customerPhone: '+15551112222',
        items: [
          { name: 'Electric Toothbrush', qty: 1, price: 89.99 },
          { name: 'Dental Floss', qty: 2, price: 4.99 },
        ],
        total: 99.97,
        status: 'delivered',
      },
      {
        businessId: business._id,
        customerName: 'Bob Smith',
        customerPhone: '+15553334444',
        items: [
          { name: 'Teeth Whitening Kit', qty: 1, price: 45.00 },
        ],
        total: 45.00,
        status: 'ready',
      },
      {
        businessId: business._id,
        customerName: 'Frank Castle',
        customerPhone: '+15552223333',
        items: [
          { name: 'Sensitive Toothpaste', qty: 3, price: 6.99 },
        ],
        total: 20.97,
        status: 'preparing',
      },
      {
        businessId: business._id,
        customerName: 'Bruce Wayne',
        customerPhone: '+15554445555',
        items: [
          { name: 'Premium Mouthwash', qty: 2, price: 12.50 },
          { name: 'Toothbrush Soft', qty: 4, price: 3.50 },
        ],
        total: 39.00,
        status: 'received',
      },
      {
        businessId: business._id,
        customerName: 'Selina Kyle',
        customerPhone: '+15556667777',
        items: [
          { name: 'Dental Pick Set', qty: 1, price: 15.99 },
        ],
        total: 15.99,
        status: 'received',
      },
    ];
    await Order.insertMany(orders);

    // 6. Create 10 sample leads
    const leads = [
      {
        businessId: business._id,
        name: 'Alice Johnson',
        phone: '+15551112222',
        email: 'alice@johnson.com',
        source: 'whatsapp',
        interest: 'Dental checkup pricing',
        status: 'contacted',
        notes: 'Sent pricing information. Wants to book next week.',
      },
      {
        businessId: business._id,
        name: 'Bob Smith',
        phone: '+15553334444',
        email: 'bob@smith.com',
        source: 'whatsapp',
        interest: 'Whitening promotions',
        status: 'converted',
        notes: 'Purchased whitening kit and booked appt.',
      },
      {
        businessId: business._id,
        name: 'Grace Hopper',
        phone: '+15558889999',
        email: 'grace@hopper.edu',
        source: 'manual',
        interest: 'Teeth alignment services',
        status: 'new',
        notes: 'Inquired via front desk. Needs orthodonist follow-up.',
      },
      {
        businessId: business._id,
        name: 'Alan Turing',
        phone: '+15550001111',
        email: 'alan@turing.org',
        source: 'landing',
        interest: 'New patient registration',
        status: 'new',
        notes: 'Registered online. Call to confirm schedule.',
      },
      {
        businessId: business._id,
        name: 'Ada Lovelace',
        phone: '+15551234567',
        email: 'ada@lovelace.dev',
        source: 'whatsapp',
        interest: 'Emergency dental extraction',
        status: 'contacted',
        notes: 'Urgent pain. Referred to emergency hotline.',
      },
      {
        businessId: business._id,
        name: 'Steve Rogers',
        phone: '+15559876543',
        email: 'steve@rogers.com',
        source: 'landing',
        interest: 'Sports mouthguards',
        status: 'new',
        notes: 'Filled contact form on website.',
      },
      {
        businessId: business._id,
        name: 'Tony Stark',
        phone: '+15552468135',
        email: 'tony@stark.com',
        source: 'manual',
        interest: 'Premium gold implants',
        status: 'converted',
        notes: 'Paid retainer fee. Pre-op scheduled.',
      },
      {
        businessId: business._id,
        name: 'Peter Parker',
        phone: '+15551357924',
        email: 'peter@dailybugle.net',
        source: 'whatsapp',
        interest: 'Wisdom teeth extraction',
        status: 'new',
        notes: 'Checking if wisdom teeth extraction is covered.',
      },
      {
        businessId: business._id,
        name: 'Clark Kent',
        phone: '+15553692580',
        email: 'clark@dailyplanet.com',
        source: 'landing',
        interest: 'Routine checkup coverage',
        status: 'contacted',
        notes: 'Emailed insurance card for checkup.',
      },
      {
        businessId: business._id,
        name: 'Lois Lane',
        phone: '+15557418529',
        email: 'lois@dailyplanet.com',
        source: 'whatsapp',
        interest: 'Laser gum therapy',
        status: 'new',
        notes: 'Heard about new laser tech on advertising.',
      },
    ];
    await Lead.insertMany(leads);

    // 7. Create 8 sample FAQs
    const faqs = [
      {
        businessId: business._id,
        question: 'What are your operational hours?',
        answer: 'We are open Monday to Friday, from 9:00 AM to 5:00 PM. We are closed on weekends.',
        keywords: ['hours', 'open', 'timing', 'schedule', 'when', 'operational'],
        isActive: true,
        hitCount: 14,
      },
      {
        businessId: business._id,
        question: 'Where are you located?',
        answer: 'Our clinic is located at 123 Health Ave, Suite 100, Wellness City.',
        keywords: ['location', 'address', 'where', 'find', 'direction', 'map'],
        isActive: true,
        hitCount: 9,
      },
      {
        businessId: business._id,
        question: 'How can I book an appointment?',
        answer: 'You can book an appointment by replying with "book" or by calling our office at +1 (555) 019-2834.',
        keywords: ['book', 'appointment', 'reserve', 'schedule', 'booking', 'slot'],
        isActive: true,
        hitCount: 23,
      },
      {
        businessId: business._id,
        question: 'What services do you offer?',
        answer: 'We offer general cleanings, fillings, root canals, teeth whitening, crowns, dental implants, and orthodontic consultations.',
        keywords: ['services', 'cleanings', 'whitening', 'treatments', 'offer', 'do you do'],
        isActive: true,
        hitCount: 5,
      },
      {
        businessId: business._id,
        question: 'Do you accept insurance?',
        answer: 'Yes, we accept major dental insurance plans. Please contact our office with your insurance provider details to verify coverage.',
        keywords: ['insurance', 'coverage', 'copay', 'pay', 'accept'],
        isActive: true,
        hitCount: 18,
      },
      {
        businessId: business._id,
        question: 'What should I do in case of a dental emergency?',
        answer: 'For dental emergencies, please call our emergency hotline at +1 (555) 019-2834 immediately or visit the nearest emergency room.',
        keywords: ['emergency', 'urgent', 'pain', 'broken', 'toothache'],
        isActive: true,
        hitCount: 3,
      },
      {
        businessId: business._id,
        question: 'How much does a routine checkup cost?',
        answer: 'A routine checkup and cleaning starts at $99. Prices may vary depending on insurance and additional treatments required.',
        keywords: ['cost', 'price', 'pricing', 'fees', 'how much', 'rate'],
        isActive: true,
        hitCount: 11,
      },
      {
        businessId: business._id,
        question: 'Do you offer teeth whitening?',
        answer: 'Yes, we offer both professional in-office whitening treatments (Zoom whitening) and customized take-home whitening kits.',
        keywords: ['teeth whitening', 'whitening', 'bleaching', 'smile'],
        isActive: true,
        hitCount: 8,
      },
    ];
    await FAQ.insertMany(faqs);

    console.log('Seeding: FAQs created successfully...');

    res.status(200).json({
      success: true,
      message: 'Demo database seeded successfully!',
      credentials: {
        email: 'demo@bizbot.com',
        password: 'password123',
      },
    });
  } catch (error) {
    console.error('Seed error:', error);
    res.status(500).json({ success: false, message: error.message });
  }
});

module.exports = router;
