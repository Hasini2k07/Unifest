# College Event Registration System 🎓

A full-stack, beginner-friendly web application designed for colleges and universities to manage campus events, student registrations, and administrator dashboards.

---

## 🌟 Key Features

### Student Features
- **Account Registration & Login**: Secure signup and authentication with JWT & bcrypt password hashing.
- **Event Catalog**: View upcoming events with live search and category filtering (Technical, Cultural, Workshops, Sports).
- **Event Details**: Deep dive into event descriptions, dates, venue, organizer details, and real-time seat availability.
- **Instant Seat Registration**: One-click registration for events with automated seat tracking.
- **Duplicate & Capacity Checks**: Backend & frontend validation preventing double registrations or overbooking beyond capacity.
- **My Registrations & Dashboard**: Track upcoming vs completed registered events with the ability to cancel seats.

### Admin Features
- **Admin Dashboard**: Real-time metrics showing total students, total events, total registrations, and upcoming event summaries.
- **Event Management**: Create, edit, and delete campus events.
- **Participant Tracking**: View full participant lists with student names, emails, and timestamped registration records.

---

## 🛠️ Technology Stack

- **Frontend**: React.js (Vite), JavaScript (ES6+), React Router v6, Axios, Lucide React Icons, Vanilla CSS Design System
- **Backend**: Node.js, Express.js REST API, JWT Authentication, bcryptjs
- **Database**: MongoDB & Mongoose Object Data Modeling (with automatic in-memory fallback for zero-setup local dev)

---

## 📁 Project Folder Structure

```
.
├── client/                     # Vite + React Frontend Application
│   ├── public/
│   ├── src/
│   │   ├── components/         # Navbar, Footer, EventCard, Protected & Admin Routes
│   │   ├── context/            # AuthContext for global user state & JWT tokens
│   │   ├── pages/              # Home, Events, EventDetails, Login, Register, Dashboards, ManageEvents, Form pages
│   │   ├── services/           # Axios API configuration
│   │   ├── App.jsx             # React Router configuration
│   │   ├── main.jsx            # Application entry point
│   │   └── index.css           # Custom college-theme CSS system
│   ├── index.html
│   ├── vite.config.js
│   └── package.json
│
├── server/                     # Node.js + Express REST API Backend
│   ├── config/                 # Database connection logic (`db.js`)
│   ├── middleware/             # Auth & Admin authorization middlewares (`auth.js`)
│   ├── models/                 # Mongoose Schemas (User, Event, Registration)
│   ├── routes/                 # Express API routes (auth, events, registrations, admin)
│   ├── seed.js                 # Seed script populating initial sample events and admin/student users
│   ├── server.js               # Express application entry point
│   ├── .env.example
│   ├── .env
│   └── package.json
│
├── .gitignore
└── README.md
```

---

## 🔑 Test Login Credentials (Local Development)

The database seed script generates pre-configured local test accounts:

### 👑 Admin User
- **Email**: `admin@college.edu`
- **Password**: `admin123`
- **Role**: `admin`

### 🎓 Student User
- **Email**: `student@college.edu`
- **Password**: `student123`
- **Role**: `student`

---

## 🚀 Quick Start & Installation

### Prerequisites
- [Node.js](https://nodejs.org/) (v16 or higher)
- [npm](https://www.npmjs.com/)
- (Optional) Local MongoDB running on `mongodb://127.0.0.1:27017` — *if local MongoDB is not running, the application automatically falls back to an in-memory database for seamless local testing.*

---

### Step 1: Install Dependencies

#### Backend (`server/`):
```bash
cd server
npm install
```

#### Frontend (`client/`):
```bash
cd client
npm install
```

---

### Step 2: Seed the Database
Run the seed script from the `server/` directory to create initial admin & student accounts and sample events:

```bash
cd server
npm run seed
```

---

### Step 3: Start the Backend Server
From the `server/` directory:

```bash
cd server
npm run dev
```
The Express server will start on **`http://localhost:5000`**.

---

### Step 4: Start the Frontend Application
From the `client/` directory in a new terminal:

```bash
cd client
npm run dev
```
The Vite development server will start on **`http://localhost:3000`**.

Open your browser and navigate to `http://localhost:3000`.

---

## ⚙️ Environment Variables

### Backend (`server/.env`):
```env
PORT=5000
MONGODB_URI=mongodb://127.0.0.1:27017/college_event_db
JWT_SECRET=college_event_secret_key_12345
```

---

## 📡 API Endpoints Overview

### Authentication
- `POST /api/auth/register` — Register a new student or admin account
- `POST /api/auth/login` — Authenticate and retrieve JWT token
- `GET /api/auth/me` — Fetch currently authenticated user profile

### Events
- `GET /api/events` — Retrieve all events (supports `?search=` and `?category=`)
- `GET /api/events/:id` — Retrieve details for a specific event
- `POST /api/events` — *(Admin Only)* Create a new event
- `PUT /api/events/:id` — *(Admin Only)* Update an existing event
- `DELETE /api/events/:id` — *(Admin Only)* Delete an event and clean up registrations

### Registrations
- `POST /api/registrations/:eventId` — *(Student Only)* Register for an event
- `GET /api/registrations/my` — *(Student Only)* Get current student's registered events
- `DELETE /api/registrations/:eventId` — *(Student Only)* Cancel event registration

### Admin
- `GET /api/admin/dashboard` — *(Admin Only)* Fetch overall metrics and statistics
- `GET /api/admin/events/:eventId/participants` — *(Admin Only)* Get participant roster for an event
