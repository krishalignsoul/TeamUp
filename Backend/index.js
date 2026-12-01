const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const cookieParser = require('cookie-parser');
require('dotenv').config();

const { setupPhotoMiddleware } = require('./config/photoStorage');
const { syncUpcomingMatchDates, syncTurfOwnersAndOffers } = require('./config/seed');

// Route modules
const adminAuthRoutes = require('./routes/adminAuth.routes');
const adminCoreRoutes = require('./routes/adminCore.routes');
const adminTurfRoutes = require('./routes/adminTurf.routes');
const adminCommunityRoutes = require('./routes/adminCommunity.routes');
const authRoutes = require('./routes/auth.routes');
const publicRoutes = require('./routes/public.routes');

const app = express();

// -------------------------------------------------------------
// Core Middleware & Static Photo Storage
// -------------------------------------------------------------
app.use(cors({ origin: true, credentials: true }));
app.use(cookieParser());
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

setupPhotoMiddleware(app);

app.use((req, res, next) => {
  console.log(`[${new Date().toLocaleTimeString()}] ${req.method} ${req.url}`);
  next();
});

// -------------------------------------------------------------
// Database Connection & Startup Seed Sync
// -------------------------------------------------------------
mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/teamup')
  .then(async () => {
    console.log(' MongoDB connected successfully');
    try {
      await mongoose.connection.db.collection('admins').dropIndex('username_1');
    } catch {
      // Index already removed
    }
  })
  .catch((err) => console.error('MongoDB connection error:', err));

const runStartupSync = () => {
  syncUpcomingMatchDates();
  syncTurfOwnersAndOffers();
};

mongoose.connection.once('open', runStartupSync);
if (mongoose.connection.readyState === 1) runStartupSync();

// -------------------------------------------------------------
// API Route Mounts
// -------------------------------------------------------------
app.use('/api/admin', adminAuthRoutes);       // /login, /logout, /me, /profile, /dashboard, /photos
app.use('/api/admin', adminCoreRoutes);       // /users, /sports, /grounds, /matches, /colleagues
app.use('/api/admin', adminTurfRoutes);       // /turf-bookings, /margin/global, /turf-owners, /offers, /offer-redemptions
app.use('/api/admin', adminCommunityRoutes);  // /tournaments, /tournament-inquiries, /turf-reviews, /ratings
app.use('/api/auth', authRoutes);             // /signup, /login, /turf-owner/*
app.use('/api', publicRoutes);                // /matches, /sports, /grounds, /locations, /reviews, /ratings, /users, /turf-bookings, /turf-reviews, /tournaments

// -------------------------------------------------------------
// Start Server
// -------------------------------------------------------------
const PORT = process.env.PORT || 5001;
app.listen(PORT, '0.0.0.0', () => console.log(`🚀 Server running on http://127.0.0.1:${PORT}`));
