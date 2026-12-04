const express = require('express');
const router = express.Router();
const User = require('../models/User');
const Event = require('../models/Event');
const Registration = require('../models/Registration');
const { protect, adminOnly } = require('../middleware/auth');

// @route   GET /api/admin/dashboard
// @desc    Get admin dashboard metrics & stats
// @access  Private (Admin only)
router.get('/dashboard', protect, adminOnly, async (req, res) => {
  try {
    const totalStudents = await User.countDocuments({ role: 'student' });
    const totalEvents = await Event.countDocuments();
    const totalRegistrations = await Registration.countDocuments();

    // Upcoming events with registration count
    const today = new Date(new Date().setHours(0, 0, 0, 0));
    const upcomingEvents = await Event.find({ date: { $gte: today } })
      .sort({ date: 1 })
      .limit(5);

    const upcomingWithStats = await Promise.all(
      upcomingEvents.map(async (event) => {
        const count = await Registration.countDocuments({ eventId: event._id });
        return {
          ...event.toObject(),
          totalRegistrations: count
        };
      })
    );

    res.json({
      totalStudents,
      totalEvents,
      totalRegistrations,
      upcomingEvents: upcomingWithStats
    });
  } catch (error) {
    console.error('Admin dashboard stats error:', error);
    res.status(500).json({ message: 'Server error fetching admin dashboard data' });
  }
});

// @route   GET /api/admin/events/:eventId/participants
// @desc    Get participants list for a specific event
// @access  Private (Admin only)
router.get('/events/:eventId/participants', protect, adminOnly, async (req, res) => {
  try {
    const { eventId } = req.params;

    const event = await Event.findById(eventId);
    if (!event) {
      return res.status(404).json({ message: 'Event not found' });
    }

    const registrations = await Registration.find({ eventId })
      .populate('userId', 'name email createdAt')
      .sort({ registeredAt: -1 });

    const participants = registrations
      .filter((reg) => reg.userId !== null)
      .map((reg) => ({
        registrationId: reg._id,
        registeredAt: reg.registeredAt,
        fullName: reg.fullName || reg.userId.name,
        email: reg.email || reg.userId.email,
        phone: reg.phone || 'N/A',
        college: reg.college || 'N/A',
        department: reg.department || 'N/A',
        year: reg.year || 'N/A',
        studentId: reg.studentId || 'N/A',
        student: {
          id: reg.userId._id,
          name: reg.userId.name,
          email: reg.userId.email,
          createdAt: reg.userId.createdAt
        }
      }));

    res.json({
      event: {
        id: event._id,
        title: event.title,
        capacity: event.capacity,
        date: event.date,
        venue: event.venue
      },
      totalParticipants: participants.length,
      participants
    });
  } catch (error) {
    console.error('Get participants error:', error);
    res.status(500).json({ message: 'Server error fetching event participants' });
  }
});

module.exports = router;
