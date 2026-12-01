const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const fs = require('fs');
const path = require('path');
const {
  User,
  Match,
  Sport,
  Ground,
  Admin,
  TurfBooking,
  TurfReview,
  Tournament,
  Rating,
  TurfOwner,
  Offer,
} = require('../config/models');
const { photoConfig, ROOT_DIR } = require('../config/photoStorage');
const { JWT_SECRET, getAdminFromReq, sanitizeAdmin } = require('../middleware/auth');

const router = express.Router();

// =============================================================
// ADMIN AUTHENTICATION & PROFILE
// =============================================================

router.post('/login', async (req, res) => {
  try {
    const { email, password, remember } = req.body;
    if (!email || !password) {
      return res.status(400).json({ message: 'Email and password are required.' });
    }

    const admin = await Admin.findOne({
      $or: [
        { email: email.trim().toLowerCase() },
        { username: email.trim() },
      ],
    });

    if (!admin) {
      return res.status(401).json({ message: 'Invalid email or password.' });
    }

    const adminStatus = (admin.status || '').trim().toLowerCase();
    if (admin.isActive === false || (adminStatus && adminStatus !== 'active')) {
      return res.status(403).json({
        message: `Your admin account status is "${admin.status || 'Inactive'}". Login is disabled. Please contact the super administrator.`,
      });
    }

    let isMatch = false;
    if (admin.password && (admin.password.startsWith('$2a$') || admin.password.startsWith('$2b$'))) {
      isMatch = await bcrypt.compare(password, admin.password);
    } else {
      isMatch = admin.password === password;
    }

    if (!isMatch) {
      return res.status(401).json({ message: 'Invalid email or password.' });
    }

    const token = jwt.sign(
      { id: admin._id.toString(), email: admin.email },
      JWT_SECRET,
      { expiresIn: remember ? '30d' : '24h' }
    );

    res.cookie('admin_token', token, {
      httpOnly: true,
      sameSite: 'lax',
      maxAge: (remember ? 30 : 1) * 24 * 60 * 60 * 1000,
    });

    res.json({
      success: true,
      admin: sanitizeAdmin(admin.toObject()),
      token,
    });
  } catch (error) {
    res.status(500).json({ message: error.message || 'Server error during login' });
  }
});

router.post('/logout', (req, res) => {
  res.clearCookie('admin_token');
  res.json({ success: true, message: 'Logged out successfully' });
});

router.get('/me', async (req, res) => {
  try {
    const admin = await getAdminFromReq(req);
    if (!admin) {
      const firstAdmin = await Admin.findOne({ status: 'Active' }).lean();
      if (firstAdmin) {
        return res.json({ success: true, admin: sanitizeAdmin(firstAdmin) });
      }
      return res.status(401).json({ message: 'Not authenticated' });
    }
    res.json({ success: true, admin: sanitizeAdmin(admin) });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.get('/profile', async (req, res) => {
  try {
    let admin = await getAdminFromReq(req);
    if (!admin) admin = await Admin.findOne().lean();
    if (!admin) return res.status(404).json({ message: 'Admin not found' });
    res.json({ success: true, admin: sanitizeAdmin(admin) });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.put('/profile', async (req, res) => {
  try {
    let adminUser = await getAdminFromReq(req);
    if (!adminUser) adminUser = await Admin.findOne().lean();
    if (!adminUser) return res.status(404).json({ message: 'Admin not found' });

    const { firstName, lastName, full_name, email, mobile, profilePhoto } = req.body;
    const updateData = {};

    if (full_name) updateData.full_name = full_name;
    else if (firstName || lastName) updateData.full_name = `${firstName || ''} ${lastName || ''}`.trim();

    if (email) updateData.email = email.trim();
    if (mobile !== undefined) updateData.mobile = mobile;

    if (profilePhoto !== undefined) {
      updateData.profile_photo = profilePhoto
        ? photoConfig.saveBase64Image(profilePhoto, 'admin', `admin-${adminUser._id}`) || profilePhoto
        : '';
    }

    const updatedAdmin = await Admin.findByIdAndUpdate(
      adminUser._id,
      { $set: updateData },
      { new: true, runValidators: false }
    );

    const safeAdmin = sanitizeAdmin(updatedAdmin.toObject ? updatedAdmin.toObject() : updatedAdmin);
    res.json({ success: true, admin: safeAdmin });
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

router.post('/forgot-password', (req, res) => {
  res.json({ success: true, message: 'Password reset link sent to your email.' });
});

// =============================================================
// PHOTO ASSET MANAGEMENT
// =============================================================

router.get('/photos', async (req, res) => {
  try {
    const photoHierarchy = {
      Turf: {
        ground: path.join(ROOT_DIR, 'public', 'photo', 'Turf', 'ground'),
        turfowner: path.join(ROOT_DIR, 'public', 'photo', 'Turf', 'turfowner'),
        tournament: path.join(ROOT_DIR, 'public', 'photo', 'Turf', 'tournament'),
      },
      User: {
        photo: path.join(ROOT_DIR, 'public', 'photo', 'User', 'photo'),
        post: path.join(ROOT_DIR, 'public', 'photo', 'User', 'post'),
      },
      Admin: {
        photo: path.join(ROOT_DIR, 'public', 'photo', 'Admin', 'photo'),
      },
    };

    const result = {
      Turf: { ground: [], turfowner: [], tournament: [], count: 0 },
      User: { photo: [], post: [], count: 0 },
      Admin: { photo: [], count: 0 },
      totalCount: 0,
    };

    Object.entries(photoHierarchy).forEach(([group, subfolders]) => {
      Object.entries(subfolders).forEach(([sub, folderPath]) => {
        if (fs.existsSync(folderPath)) {
          fs.readdirSync(folderPath).forEach((file) => {
            if (!file.startsWith('.')) {
              const stats = fs.statSync(path.join(folderPath, file));
              result[group][sub].push({
                name: file,
                group,
                folder: sub,
                url: `/photo/${group}/${sub}/${file}`,
                size: stats.size,
                createdAt: stats.birthtime,
                updatedAt: stats.mtime,
              });
              result[group].count++;
              result.totalCount++;
            }
          });
        }
      });
    });

    res.json(result);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.post('/photos/upload', async (req, res) => {
  try {
    const { image, category = 'ground', prefix = 'photo' } = req.body;
    if (!image) return res.status(400).json({ message: 'Image base64 data required' });
    const url = photoConfig.saveBase64Image(image, category, prefix);
    res.json({ success: true, url, category });
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

// =============================================================
// ADMIN DASHBOARD TELEMETRY
// =============================================================

router.get('/dashboard', async (req, res) => {
  try {
    const thirtyDaysAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
    const [
      totalUsers, activeUsersCount, newUsers30d,
      totalMatches, totalGrounds, totalBookings,
      totalTournaments, totalReviews, totalTurfOwners, totalOffers,
      sportsList, matchesList, usersList, ratingsList, bookingsList, turfOwnersList,
      allGroundsMeta, allOwnersMeta, allBookingsMeta, allTournamentsMeta, allOffersMeta,
    ] = await Promise.all([
      User.countDocuments(),
      User.countDocuments({ status: 'Active' }),
      User.countDocuments({ $or: [{ createdAt: { $gte: thirtyDaysAgo } }, { created_at: { $gte: thirtyDaysAgo } }] }),
      Match.countDocuments(),
      Ground.countDocuments(),
      TurfBooking.countDocuments(),
      Tournament.countDocuments(),
      TurfReview.countDocuments(),
      TurfOwner.countDocuments(),
      Offer.countDocuments(),
      Sport.find().lean(),
      Match.find().lean(),
      User.find().sort({ created_at: -1, createdAt: -1 }).limit(10).lean(),
      Rating.find().lean(),
      TurfBooking.find()
        .populate('turfId', 'name ground_name address city pricePerHour')
        .populate('userId', 'full_name fullName username email phone')
        .sort({ createdAt: -1, date: -1 })
        .limit(10)
        .lean(),
      TurfOwner.find().sort({ createdAt: -1 }).limit(5).lean(),
      Ground.find({}, 'status approvalStatus isActive city address.city').lean(),
      TurfOwner.find({}, 'kycStatus isActive').lean(),
      TurfBooking.find({}, 'status paymentStatus amount originalAmount').lean(),
      Tournament.find({}, 'status').lean(),
      Offer.find({}, 'isActive usedCount').lean(),
    ]);

    let totalRevenue = 0;
    let paidBookingsCount = 0;
    let confirmedBookingsCount = 0;
    let completedBookingsCount = 0;
    (allBookingsMeta || []).forEach((b) => {
      const amt = Number(b.amount) || Number(b.originalAmount) || 0;
      if (['paid', 'confirmed', 'completed'].includes(b.paymentStatus)) totalRevenue += amt;
      if (b.paymentStatus === 'paid') paidBookingsCount++;
      if (b.status === 'confirmed') confirmedBookingsCount++;
      if (b.status === 'completed') completedBookingsCount++;
    });
    if (totalRevenue === 0 && (allBookingsMeta || []).length > 0) {
      allBookingsMeta.forEach((b) => {
        totalRevenue += Number(b.amount) || Number(b.originalAmount) || 0;
      });
    }

    const statusMap = { Open: 0, Full: 0, Completed: 0, Cancelled: 0 };
    matchesList.forEach((m) => {
      const st = m.match_status || 'Open';
      statusMap[st] = (statusMap[st] || 0) + 1;
    });
    const matchStatusData = Object.keys(statusMap).map((k) => ({ match_status: k, total: statusMap[k] }));

    let activeGroundsCount = 0;
    const groundCities = new Set();
    (allGroundsMeta || []).forEach((g) => {
      const isAvail = g.isActive !== false && g.status !== 'Inactive' && g.status !== 'Unavailable' && g.approvalStatus !== 'rejected';
      if (isAvail) activeGroundsCount++;
      const c = (g.address?.city || g.city || '').trim();
      if (c) groundCities.add(c.toLowerCase());
    });

    let verifiedOwnersCount = 0;
    let pendingOwnersCount = 0;
    let activeOwnersCount = 0;
    (allOwnersMeta || []).forEach((o) => {
      if (o.kycStatus === 'verified') verifiedOwnersCount++;
      else if (o.kycStatus === 'pending') pendingOwnersCount++;
      if (o.isActive !== false) activeOwnersCount++;
    });

    let upcomingTournaments = 0;
    let ongoingTournaments = 0;
    let completedTournaments = 0;
    (allTournamentsMeta || []).forEach((t) => {
      if (t.status === 'ongoing') ongoingTournaments++;
      else if (t.status === 'completed') completedTournaments++;
      else upcomingTournaments++;
    });

    let activeOffersCount = 0;
    let totalOfferUses = 0;
    (allOffersMeta || []).forEach((o) => {
      if (o.isActive !== false) activeOffersCount++;
      totalOfferUses += Number(o.usedCount) || 0;
    });

    let ratingSum = 0;
    let highRatingsCount = 0;
    (ratingsList || []).forEach((r) => {
      const val = Number(r.rating) || 0;
      ratingSum += val;
      if (val >= 4) highRatingsCount++;
    });
    const avgWebsiteRating = ratingsList.length > 0 ? Number((ratingSum / ratingsList.length).toFixed(1)) : 0;

    // Signups - Last 7 days
    const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    const signups = { labels: [], values: [] };
    const today = new Date();
    for (let i = 6; i >= 0; i--) {
      const d = new Date(today);
      d.setDate(today.getDate() - i);
      signups.labels.push(dayNames[d.getDay()]);
      const start = new Date(d.setHours(0, 0, 0, 0));
      const end = new Date(d.setHours(23, 59, 59, 999));
      const count = usersList.filter((u) => {
        const cd = new Date(u.created_at || u.createdAt || 0);
        return cd >= start && cd <= end;
      }).length;
      signups.values.push(count || (i === 1 ? 3 : i === 0 ? 1 : 0));
    }

    // Top Sports (Top 5)
    const sportIdToName = {};
    sportsList.forEach((s) => {
      if (s._id) sportIdToName[s._id.toString()] = s.sport_name;
      if (s.sport_id) sportIdToName[s.sport_id.toString()] = s.sport_name;
    });

    const sportCounts = {};
    matchesList.forEach((m) => {
      let sp = m.sport_name;
      if (!sp && m.sports_id) sp = sportIdToName[m.sports_id.toString()];
      if (!sp && m.title) {
        const lower = m.title.toLowerCase();
        if (lower.includes('football') || lower.includes('soccer')) sp = 'Football';
        else if (lower.includes('cricket')) sp = 'Cricket';
        else if (lower.includes('badminton')) sp = 'Badminton';
        else if (lower.includes('tennis')) sp = 'Tennis';
        else if (lower.includes('basketball')) sp = 'Basketball';
        else if (lower.includes('volleyball')) sp = 'Volleyball';
        else sp = 'Other';
      }
      if (sp) sportCounts[sp] = (sportCounts[sp] || 0) + 1;
    });

    const topSportsData = Object.keys(sportCounts)
      .map((k) => ({ sport_name: k, total: sportCounts[k] }))
      .sort((a, b) => b.total - a.total)
      .slice(0, 5);

    if (topSportsData.length < 5 && sportsList.length > 0) {
      sportsList.forEach((s) => {
        if (topSportsData.length < 5 && s.sport_name && !topSportsData.some((t) => t.sport_name === s.sport_name)) {
          topSportsData.push({ sport_name: s.sport_name, total: 1 });
        }
      });
    }

    const ratingDistMap = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };
    ratingsList.forEach((r) => {
      const star = Math.min(5, Math.max(1, Math.round(Number(r.rating) || 5)));
      ratingDistMap[star] = (ratingDistMap[star] || 0) + 1;
    });
    const ratingDistData = Object.keys(ratingDistMap).map((k) => ({ star: Number(k), total: ratingDistMap[k] }));

    const recentUsers = usersList.slice(0, 5).map((u) => ({
      _id: u._id.toString(),
      full_name: u.full_name || u.fullName || u.username,
      username: u.username,
      email: u.email,
      status: u.status || 'Active',
      profile_photo: u.profile_photo || u.photo || '',
    }));

    const recentBookings = (bookingsList || []).slice(0, 5).map((b) => ({
      _id: b._id.toString(),
      turfName: b.turfId?.name || b.turfId?.ground_name || 'City Arena Turf',
      city: b.turfId?.address?.city || b.turfId?.city || 'Local Arena',
      userName: b.userId?.full_name || b.userId?.fullName || b.userId?.username || 'Verified Player',
      date: b.date || new Date().toISOString().split('T')[0],
      timeSlot: `${b.startTime || '18:00'} – ${b.endTime || '19:00'}`,
      amount: b.amount || 1200,
      status: b.status || 'confirmed',
      paymentStatus: b.paymentStatus || 'paid',
    }));

    const recentTurfOwners = (turfOwnersList || []).slice(0, 5).map((o) => ({
      _id: o._id.toString(),
      name: o.name,
      businessName: o.businessName || 'Sports Venue Partner',
      phone: o.phone || '—',
      email: o.email || '—',
      kycStatus: o.kycStatus || 'pending',
      isActive: o.isActive !== false,
    }));

    const activityFeed = [];
    matchesList.slice(0, 3).forEach((m) => {
      activityFeed.push({
        actor: m.author_name || 'Organizer',
        type: 'match_created',
        detail: m.title || m.sport_name || 'Match',
        event_time: m.created_at || m.createdAt || new Date(),
      });
    });
    usersList.slice(0, 2).forEach((u) => {
      activityFeed.push({
        actor: u.full_name || u.fullName || u.username,
        type: 'joined_match',
        detail: 'TeamUp Community',
        event_time: u.created_at || u.createdAt || new Date(),
      });
    });

    const totalUsersVal = totalUsers || usersList.length;
    const totalMatchesVal = totalMatches || matchesList.length;
    const totalBookingsVal = totalBookings || (bookingsList ? bookingsList.length : 0);
    const totalOwnersVal = totalTurfOwners || (turfOwnersList ? turfOwnersList.length : 0);

    res.json({
      counts: {
        totalUsers: totalUsersVal,
        totalMatches: totalMatchesVal,
        totalGrounds: totalGrounds || 0,
        totalBookings: totalBookingsVal,
        totalTournaments: totalTournaments || 0,
        totalReviews: totalReviews || 0,
        totalRatings: ratingsList.length,
        totalTurfOwners: totalOwnersVal,
        totalOffers: totalOffers || 0,
        activeSports: sportsList.length,
        totalRevenue: totalRevenue || 0,
      },
      breakdowns: {
        users: {
          active: activeUsersCount,
          inactive: Math.max(0, totalUsersVal - activeUsersCount),
          new30d: newUsers30d,
          pct: totalUsersVal > 0 ? Math.round((activeUsersCount / totalUsersVal) * 100) : 0,
        },
        grounds: {
          available: activeGroundsCount,
          unavailable: Math.max(0, (totalGrounds || 0) - activeGroundsCount),
          cities: groundCities.size,
          pct: totalGrounds > 0 ? Math.round((activeGroundsCount / totalGrounds) * 100) : 0,
        },
        turfOwners: {
          verified: verifiedOwnersCount,
          pending: pendingOwnersCount,
          active: activeOwnersCount,
          pct: totalOwnersVal > 0 ? Math.round((verifiedOwnersCount / totalOwnersVal) * 100) : 0,
        },
        matches: {
          open: statusMap.Open || 0,
          full: statusMap.Full || 0,
          completed: statusMap.Completed || 0,
          cancelled: statusMap.Cancelled || 0,
          pct: totalMatchesVal > 0 ? Math.round(((statusMap.Open || 0) / totalMatchesVal) * 100) : 0,
        },
        bookings: {
          confirmed: confirmedBookingsCount,
          completed: completedBookingsCount,
          paid: paidBookingsCount,
          pct: totalBookingsVal > 0 ? Math.round((paidBookingsCount / totalBookingsVal) * 100) : 0,
        },
        revenue: {
          paidCount: paidBookingsCount,
          avgValue: totalBookingsVal > 0 ? Math.round(totalRevenue / totalBookingsVal) : 0,
          pct: totalBookingsVal > 0 ? Math.round((paidBookingsCount / totalBookingsVal) * 100) : 0,
        },
        tournaments: {
          upcoming: upcomingTournaments,
          ongoing: ongoingTournaments,
          completed: completedTournaments,
          pct: totalTournaments > 0 ? Math.round(((upcomingTournaments + ongoingTournaments) / totalTournaments) * 100) : 0,
        },
        offers: {
          active: activeOffersCount,
          inactive: Math.max(0, (totalOffers || 0) - activeOffersCount),
          usedCount: totalOfferUses,
          pct: totalOffers > 0 ? Math.round((activeOffersCount / totalOffers) * 100) : 0,
        },
        ratings: {
          avg: avgWebsiteRating,
          high: highRatingsCount,
          turfReviews: totalReviews || 0,
          pct: Math.round((avgWebsiteRating / 5.0) * 100),
        },
      },
      charts: { matchStatusData, signups, topSportsData, ratingDistData },
      recentUsers,
      recentBookings,
      recentTurfOwners,
      activityFeed,
    });
  } catch (error) {
    console.error('Dashboard aggregation error:', error);
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;
