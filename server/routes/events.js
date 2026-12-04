const express = require('express');
const router = express.Router();
const Event = require('../models/Event');
const Registration = require('../models/Registration');
const { protect, adminOnly } = require('../middleware/auth');

// @route   GET /api/events
// @desc    Get events with search, category, and upcoming filters
// @access  Public
router.get('/', async (req, res) => {
  try {
    const { search, category, upcoming } = req.query;
    let query = {};

    // Filter upcoming events only (date >= start of today and not cancelled)
    if (upcoming === 'true') {
      const todayStart = new Date(new Date().setHours(0, 0, 0, 0));
      query.date = { $gte: todayStart };
      query.status = { $ne: 'Cancelled' };
    }

    if (category && category !== 'All') {
      query.category = category;
    }

    if (search) {
      query.$or = [
        { title: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } },
        { venue: { $regex: search, $options: 'i' } },
        { organizer: { $regex: search, $options: 'i' } }
      ];
    }

    const events = await Event.find(query).sort({ date: 1 });

    const todayStart = new Date(new Date().setHours(0, 0, 0, 0));
    const todayEnd = new Date(new Date().setHours(23, 59, 59, 999));

    // Calculate total registrations, remaining seats, and status
    const eventsWithDetails = await Promise.all(
      events.map(async (event) => {
        const registrationCount = await Registration.countDocuments({ eventId: event._id });
        const remainingSeats = Math.max(0, event.capacity - registrationCount);

        const evtDate = new Date(event.date);
        let calculatedStatus = event.status || 'Upcoming';
        if (event.status !== 'Cancelled') {
          if (evtDate < todayStart) {
            calculatedStatus = 'Completed';
          } else if (evtDate >= todayStart && evtDate <= todayEnd) {
            calculatedStatus = 'Ongoing';
          } else {
            calculatedStatus = 'Upcoming';
          }
        }

        return {
          ...event.toObject(),
          totalRegistrations: registrationCount,
          remainingSeats,
          status: calculatedStatus
        };
      })
    );

    res.json(eventsWithDetails);
  } catch (error) {
    console.error('Get events error:', error);
    res.status(500).json({ message: 'Server error fetching events' });
  }
});

// @route   GET /api/events/:id
// @desc    Get single event details with registration details
// @access  Public
router.get('/:id', async (req, res) => {
  try {
    const event = await Event.findById(req.params.id);
    if (!event) {
      return res.status(404).json({ message: 'Event not found' });
    }

    const registrationCount = await Registration.countDocuments({ eventId: event._id });
    const remainingSeats = Math.max(0, event.capacity - registrationCount);

    const todayStart = new Date(new Date().setHours(0, 0, 0, 0));
    const todayEnd = new Date(new Date().setHours(23, 59, 59, 999));
    const evtDate = new Date(event.date);
    let calculatedStatus = event.status || 'Upcoming';
    if (event.status !== 'Cancelled') {
      if (evtDate < todayStart) {
        calculatedStatus = 'Completed';
      } else if (evtDate >= todayStart && evtDate <= todayEnd) {
        calculatedStatus = 'Ongoing';
      } else {
        calculatedStatus = 'Upcoming';
      }
    }

    res.json({
      ...event.toObject(),
      totalRegistrations: registrationCount,
      remainingSeats,
      status: calculatedStatus
    });
  } catch (error) {
    console.error('Get event details error:', error);
    res.status(500).json({ message: 'Server error fetching event details' });
  }
});

// @route   POST /api/events
// @desc    Create new event
// @access  Private (Admin only)
router.post('/', protect, adminOnly, async (req, res) => {
  try {
    const { title, description, date, time, venue, organizer, category, capacity, image, status } = req.body;

    if (!title || !description || !date || !time || !venue || !organizer || !category || capacity === undefined) {
      return res.status(400).json({ message: 'Please provide all required event fields' });
    }

    if (Number(capacity) <= 0) {
      return res.status(400).json({ message: 'Capacity must be a positive number' });
    }

    const event = await Event.create({
      title,
      description,
      date,
      time,
      venue,
      organizer,
      category,
      capacity: Number(capacity),
      image: image || 'https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=800&q=80',
      status: status || 'Upcoming'
    });

    res.status(201).json({
      message: 'Event created successfully',
      event
    });
  } catch (error) {
    console.error('Create event error:', error);
    res.status(500).json({ message: 'Server error creating event' });
  }
});

// @route   PUT /api/events/:id
// @desc    Update an event
// @access  Private (Admin only)
router.put('/:id', protect, adminOnly, async (req, res) => {
  try {
    const { title, description, date, time, venue, organizer, category, capacity, image, status } = req.body;

    let event = await Event.findById(req.params.id);
    if (!event) {
      return res.status(404).json({ message: 'Event not found' });
    }

    if (capacity !== undefined && Number(capacity) <= 0) {
      return res.status(400).json({ message: 'Capacity must be a positive number' });
    }

    event.title = title !== undefined ? title : event.title;
    event.description = description !== undefined ? description : event.description;
    event.date = date !== undefined ? date : event.date;
    event.time = time !== undefined ? time : event.time;
    event.venue = venue !== undefined ? venue : event.venue;
    event.organizer = organizer !== undefined ? organizer : event.organizer;
    event.category = category !== undefined ? category : event.category;
    event.capacity = capacity !== undefined ? Number(capacity) : event.capacity;
    if (image) event.image = image;
    if (status !== undefined) event.status = status;

    await event.save();

    res.json({
      message: 'Event updated successfully',
      event
    });
  } catch (error) {
    console.error('Update event error:', error);
    res.status(500).json({ message: 'Server error updating event' });
  }
});

// @route   PUT /api/events/:id/cancel
// @desc    Cancel an event (Admin only)
// @access  Private (Admin only)
router.put('/:id/cancel', protect, adminOnly, async (req, res) => {
  try {
    const event = await Event.findById(req.params.id);
    if (!event) {
      return res.status(404).json({ message: 'Event not found' });
    }

    event.status = 'Cancelled';
    await event.save();

    res.json({ message: 'Event cancelled successfully', event });
  } catch (error) {
    console.error('Cancel event error:', error);
    res.status(500).json({ message: 'Server error cancelling event' });
  }
});

// @route   DELETE /api/events/:id
// @desc    Delete an event and its registrations
// @access  Private (Admin only)
router.delete('/:id', protect, adminOnly, async (req, res) => {
  try {
    const event = await Event.findById(req.params.id);
    if (!event) {
      return res.status(404).json({ message: 'Event not found' });
    }

    await Registration.deleteMany({ eventId: event._id });
    await Event.findByIdAndDelete(event._id);

    res.json({ message: 'Event and associated registrations deleted successfully' });
  } catch (error) {
    console.error('Delete event error:', error);
    res.status(500).json({ message: 'Server error deleting event' });
  }
});

module.exports = router;
