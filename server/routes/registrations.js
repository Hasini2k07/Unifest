const express = require('express');
const router = express.Router();
const Event = require('../models/Event');
const Registration = require('../models/Registration');
const { protect, studentOnly } = require('../middleware/auth');

// @route   POST /api/registrations/:eventId
// @desc    Register logged-in student for an event with participant form details
// @access  Private (Student only)
router.post('/:eventId', protect, studentOnly, async (req, res) => {
  try {
    const { eventId } = req.params;
    const userId = req.user._id;
    const { fullName, email, phone, college, department, year, studentId } = req.body;

    // Check event existence
    const event = await Event.findById(eventId);
    if (!event) {
      return res.status(404).json({ message: 'Event not found' });
    }

    // Prevent duplicate registration
    const existingRegistration = await Registration.findOne({ userId, eventId });
    if (existingRegistration) {
      return res.status(400).json({ message: 'You have already registered for this event' });
    }

    // Check event capacity
    const currentRegistrations = await Registration.countDocuments({ eventId });
    if (currentRegistrations >= event.capacity) {
      return res.status(400).json({ message: 'Registration failed: Event capacity is full' });
    }

    // Form Field Validation
    const regName = fullName ? fullName.trim() : req.user.name;
    const regEmail = email ? email.trim().toLowerCase() : req.user.email;
    const regPhone = phone ? phone.trim() : '';
    const regCollege = college ? college.trim() : '';
    const regDept = department ? department.trim() : '';
    const regYear = year ? year.trim() : '';
    const regStudentId = studentId ? studentId.trim() : '';

    if (!regName || !regEmail || !regPhone || !regCollege || !regDept || !regYear || !regStudentId) {
      return res.status(400).json({ message: 'Please fill in all required registration form fields' });
    }

    // Email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(regEmail)) {
      return res.status(400).json({ message: 'Please provide a valid email address' });
    }

    // Phone validation
    const phoneRegex = /^[0-9+\-\s()]{7,15}$/;
    if (!phoneRegex.test(regPhone)) {
      return res.status(400).json({ message: 'Please provide a valid phone number (at least 7 digits)' });
    }

    // Create registration
    const registration = await Registration.create({
      userId,
      eventId,
      fullName: regName,
      email: regEmail,
      phone: regPhone,
      college: regCollege,
      department: regDept,
      year: regYear,
      studentId: regStudentId,
      status: 'Registered'
    });

    res.status(201).json({
      message: 'Successfully registered for this event!',
      registration
    });
  } catch (error) {
    console.error('Registration error:', error);
    if (error.code === 11000) {
      return res.status(400).json({ message: 'You have already registered for this event' });
    }
    res.status(500).json({ message: 'Server error registering for event' });
  }
});

// @route   GET /api/registrations/my
// @desc    Get all registrations of the logged-in student
// @access  Private (Student only)
router.get('/my', protect, studentOnly, async (req, res) => {
  try {
    const registrations = await Registration.find({ userId: req.user._id })
      .populate('eventId')
      .sort({ registeredAt: -1 });

    const formattedRegistrations = registrations
      .filter((reg) => reg.eventId !== null) // Filter out deleted events if any
      .map((reg) => {
        const event = reg.eventId;
        const eventDate = new Date(event.date);
        const isUpcoming = eventDate >= new Date(new Date().setHours(0, 0, 0, 0));

        return {
          registrationId: reg._id,
          registeredAt: reg.registeredAt,
          status: isUpcoming ? 'Upcoming' : 'Completed',
          registrationStatus: reg.status || 'Registered',
          participant: {
            fullName: reg.fullName || req.user.name,
            email: reg.email || req.user.email,
            phone: reg.phone || '',
            college: reg.college || '',
            department: reg.department || '',
            year: reg.year || '',
            studentId: reg.studentId || ''
          },
          event: {
            id: event._id,
            title: event.title,
            description: event.description,
            date: event.date,
            time: event.time,
            venue: event.venue,
            organizer: event.organizer,
            category: event.category,
            image: event.image
          }
        };
      });

    res.json(formattedRegistrations);
  } catch (error) {
    console.error('Get my registrations error:', error);
    res.status(500).json({ message: 'Server error fetching registrations' });
  }
});

// @route   DELETE /api/registrations/:eventId
// @desc    Cancel registration for an event
// @access  Private (Student only)
router.delete('/:eventId', protect, studentOnly, async (req, res) => {
  try {
    const { eventId } = req.params;
    const userId = req.user._id;

    const registration = await Registration.findOneAndDelete({ userId, eventId });
    if (!registration) {
      return res.status(404).json({ message: 'Registration record not found' });
    }

    res.json({ message: 'Registration cancelled successfully' });
  } catch (error) {
    console.error('Cancel registration error:', error);
    res.status(500).json({ message: 'Server error cancelling registration' });
  }
});

module.exports = router;
