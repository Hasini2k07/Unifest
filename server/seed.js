const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const dotenv = require('dotenv');

dotenv.config();

const User = require('./models/User');
const Event = require('./models/Event');
const Registration = require('./models/Registration');
const Feedback = require('./models/Feedback');

const connectDB = async () => {
  if (mongoose.connection.readyState === 1) {
    return;
  }
  const connStr = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/college_event_db';
  try {
    await mongoose.connect(connStr, { serverSelectionTimeoutMS: 3000 });
    console.log('Connected to MongoDB for seeding');
  } catch (err) {
    console.log('Local MongoDB not available. Starting MongoMemoryServer for seed script...');
    const { MongoMemoryServer } = require('mongodb-memory-server');
    const mongoServer = await MongoMemoryServer.create({
      instance: {
        launchTimeout: 60000
      }
    });
    await mongoose.connect(mongoServer.getUri());
  }
};

const seedData = async (shouldExit = true) => {
  try {
    await connectDB();

    const adminPasswordHash = await bcrypt.hash('admin123', 10);
    const studentPasswordHash = await bcrypt.hash('student123', 10);

    // List of admin accounts to ensure present
    const admins = [
      { name: 'Campus Admin 1', email: 'admin@college.edu' },
      { name: 'Campus Admin 2', email: 'admin2@college.edu' },
      { name: 'Campus Admin 3', email: 'admin3@college.edu' },
      { name: 'Campus Admin 4', email: 'admin4@college.edu' }
    ];

    // List of student accounts to ensure present
    const students = [
      { name: 'Alex Johnson', email: 'student@college.edu' },
      { name: 'Priya Sharma', email: 'priya@college.edu' }
    ];

    // Duplicate-safe User upserts
    const createdAdmins = [];
    for (const adm of admins) {
      const user = await User.findOneAndUpdate(
        { email: adm.email.toLowerCase() },
        {
          name: adm.name,
          email: adm.email.toLowerCase(),
          password: adminPasswordHash,
          role: 'admin'
        },
        { upsert: true, new: true, setDefaultsOnInsert: true }
      );
      createdAdmins.push(user);
    }

    const createdStudents = [];
    for (const std of students) {
      const user = await User.findOneAndUpdate(
        { email: std.email.toLowerCase() },
        {
          name: std.name,
          email: std.email.toLowerCase(),
          password: studentPasswordHash,
          role: 'student'
        },
        { upsert: true, new: true, setDefaultsOnInsert: true }
      );
      createdStudents.push(user);
    }

    console.log(`Ensured ${createdAdmins.length} admin accounts and ${createdStudents.length} student accounts exist.`);

    // Sample Events Data
    const sampleEvents = [
      {
        title: 'Web Development Bootcamp 2026',
        description: 'Comprehensive hands-on workshop covering HTML5, CSS3, modern JavaScript, and React.js fundamentals.',
        date: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000), // 5 days ago (COMPLETED EVENT)
        time: '10:00 AM - 04:00 PM',
        venue: 'Computer Science Lab 1',
        organizer: 'Web Development Club',
        category: 'Workshop',
        capacity: 60,
        image: 'https://images.unsplash.com/photo-1517694712202-14dd9538aa97?w=800&q=80'
      },
      {
        title: 'Hackathon 2026: Code for Innovation',
        description: 'An intense 24-hour inter-college coding competition to design, build, and pitch groundbreaking web & mobile applications. Prizes worth $5,000!',
        date: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // 7 days from now (UPCOMING)
        time: '09:00 AM - 09:00 AM (Next Day)',
        venue: 'Main Auditorium & Computer Lab 3',
        organizer: 'Department of Computer Science & Engineering',
        category: 'Technical',
        capacity: 100,
        image: 'https://images.unsplash.com/photo-1504384308090-c894fdcc538d?w=800&q=80'
      },
      {
        title: 'Annual Cultural Fest - Rhythm & Spark',
        description: 'Experience vibrant musical performances, dance battles, battle of the bands, drama, and street food stalls. Unmissable campus fest!',
        date: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000), // 14 days from now (UPCOMING)
        time: '04:00 PM - 10:00 PM',
        venue: 'Open Air Amphitheatre',
        organizer: 'Student Cultural Committee',
        category: 'Cultural',
        capacity: 250,
        image: 'https://images.unsplash.com/photo-1492684223066-81342ee5ff30?w=800&q=80'
      },
      {
        title: 'Hands-on AI & Machine Learning Workshop',
        description: 'Learn modern machine learning techniques, Neural Networks, and practical Python LLM applications directly from industry expert guest speakers.',
        date: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000), // 3 days from now (UPCOMING)
        time: '10:00 AM - 01:00 PM',
        venue: 'Seminar Hall B',
        organizer: 'AI & Robotics Club',
        category: 'Workshop',
        capacity: 40,
        image: 'https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?w=800&q=80'
      }
    ];

    const createdEvents = [];
    for (const evt of sampleEvents) {
      const eventDoc = await Event.findOneAndUpdate(
        { title: evt.title },
        evt,
        { upsert: true, new: true, setDefaultsOnInsert: true }
      );
      createdEvents.push(eventDoc);
    }

    console.log(`Ensured ${createdEvents.length} sample events exist.`);

    // Registrations
    const reg1 = await Registration.findOneAndUpdate(
      { userId: createdStudents[0]._id, eventId: createdEvents[0]._id },
      { userId: createdStudents[0]._id, eventId: createdEvents[0]._id },
      { upsert: true, new: true }
    );

    const reg2 = await Registration.findOneAndUpdate(
      { userId: createdStudents[0]._id, eventId: createdEvents[1]._id },
      { userId: createdStudents[0]._id, eventId: createdEvents[1]._id },
      { upsert: true, new: true }
    );

    const reg3 = await Registration.findOneAndUpdate(
      { userId: createdStudents[1]._id, eventId: createdEvents[0]._id },
      { userId: createdStudents[1]._id, eventId: createdEvents[0]._id },
      { upsert: true, new: true }
    );

    // Feedback
    await Feedback.findOneAndUpdate(
      { userId: createdStudents[1]._id, eventId: createdEvents[0]._id },
      {
        userId: createdStudents[1]._id,
        eventId: createdEvents[0]._id,
        rating: 5,
        comment: 'Very useful workshop! The practical coding sessions were super helpful.'
      },
      { upsert: true, new: true }
    );

    console.log('\n==========================================');
    console.log('SEEDING COMPLETED SUCCESSFULLY!');
    console.log('==========================================');
    console.log('Admin Accounts:');
    console.log('  admin@college.edu  / admin123');
    console.log('  admin2@college.edu / admin123');
    console.log('  admin3@college.edu / admin123');
    console.log('  admin4@college.edu / admin123');
    console.log('------------------------------------------');
    console.log('Student Accounts:');
    console.log('  student@college.edu / student123');
    console.log('  priya@college.edu   / student123');
    console.log('==========================================\n');

    if (shouldExit) {
      process.exit(0);
    }
  } catch (error) {
    console.error('Error during seeding:', error);
    if (shouldExit) {
      process.exit(1);
    } else {
      throw error;
    }
  }
};

if (require.main === module) {
  seedData(true);
} else {
  module.exports = seedData;
}
