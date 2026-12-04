const express = require('express');
const router = express.Router();
const Feedback = require('../models/Feedback');
const Event = require('../models/Event');
const Registration = require('../models/Registration');
const { protect, studentOnly, adminOnly } = require('../middleware/auth');

// @route   POST /api/feedback
// @desc    Submit feedback for a completed, registered event
// @access  Private (Student only)
router.post('/', protect, studentOnly, async (req, res) => {
  try {
    const { eventId, rating, comment } = req.body;
    const userId = req.user._id;

    // Validation
    if (!eventId || rating === undefined || !comment) {
      return res.status(400).json({ message: 'Event, rating, and feedback comment are required' });
    }

    const numericRating = Number(rating);
    if (isNaN(numericRating) || numericRating < 1 || numericRating > 5) {
      return res.status(400).json({ message: 'Rating must be between 1 and 5 stars' });
    }

    if (comment.trim().length === 0) {
      return res.status(400).json({ message: 'Feedback comment cannot be empty' });
    }

    // Security Check 1: Check event existence
    const event = await Event.findById(eventId);
    if (!event) {
      return res.status(404).json({ message: 'Event not found' });
    }

    // Security Check 2: Check if student registered for this event
    const registration = await Registration.findOne({ userId, eventId });
    if (!registration) {
      return res.status(403).json({ message: 'You can only submit feedback for events you registered for.' });
    }

    // Security Check 3: Check if event is completed (event date in the past)
    const todayStart = new Date(new Date().setHours(0, 0, 0, 0));
    const eventDate = new Date(event.date);
    if (eventDate >= todayStart) {
      return res.status(400).json({ message: 'Feedback can only be submitted for completed events.' });
    }

    // Security Check 4: Check for duplicate feedback
    const existingFeedback = await Feedback.findOne({ userId, eventId });
    if (existingFeedback) {
      return res.status(400).json({ message: 'You have already submitted feedback for this event.' });
    }

    // Create feedback
    const feedback = await Feedback.create({
      userId,
      eventId,
      rating: numericRating,
      comment: comment.trim()
    });

    res.status(201).json({
      message: 'Feedback submitted successfully.',
      feedback
    });
  } catch (error) {
    console.error('Submit feedback error:', error);
    if (error.code === 11000) {
      return res.status(400).json({ message: 'You have already submitted feedback for this event.' });
    }
    res.status(500).json({ message: 'Server error submitting feedback' });
  }
});

// @route   GET /api/feedback/my
// @desc    Get all feedback submitted by the logged-in student
// @access  Private (Student only)
router.get('/my', protect, studentOnly, async (req, res) => {
  try {
    const feedbackList = await Feedback.find({ userId: req.user._id })
      .populate('eventId', 'title date time category venue')
      .sort({ createdAt: -1 });

    res.json(feedbackList);
  } catch (error) {
    console.error('Get my feedback error:', error);
    res.status(500).json({ message: 'Server error fetching your feedback' });
  }
});

// @route   GET /api/feedback
// @desc    Get all student feedback with filtering & stats for admin
// @access  Private (Admin only)
router.get('/', protect, adminOnly, async (req, res) => {
  try {
    const { eventId, rating } = req.query;
    let query = {};

    if (eventId) {
      query.eventId = eventId;
    }

    if (rating && rating !== 'All') {
      query.rating = Number(rating);
    }

    const feedbackItems = await Feedback.find(query)
      .populate('userId', 'name email')
      .populate('eventId', 'title date category venue')
      .sort({ createdAt: -1 });

    // Calculate Summary Stats across all feedback (or filtered query)
    const totalFeedback = feedbackItems.length;
    let averageRating = 0;
    let fiveStarCount = 0;
    let oneStarCount = 0;

    if (totalFeedback > 0) {
      const sum = feedbackItems.reduce((acc, item) => acc + item.rating, 0);
      averageRating = (sum / totalFeedback).toFixed(1);
      fiveStarCount = feedbackItems.filter((item) => item.rating === 5).length;
      oneStarCount = feedbackItems.filter((item) => item.rating === 1).length;
    }

    res.json({
      stats: {
        totalFeedback,
        averageRating: Number(averageRating),
        fiveStarReviews: fiveStarCount,
        oneStarReviews: oneStarCount
      },
      feedback: feedbackItems
    });
  } catch (error) {
    console.error('Get admin feedback error:', error);
    res.status(500).json({ message: 'Server error fetching feedback' });
  }
});

module.exports = router;
