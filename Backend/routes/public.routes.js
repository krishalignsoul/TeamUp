const express = require('express');
const bcrypt = require('bcryptjs');
const mongoose = require('mongoose');
const {
  User,
  Match,
  Sport,
  Ground,
  TurfBooking,
  TurfReview,
  Tournament,
  TournamentInquiry,
  Rating,
  Offer,
  PlatformSetting,
} = require('../config/models');
const { defaultSports, defaultGrounds, locations } = require('../data');
const { photoConfig } = require('../config/photoStorage');
const { seedProjectRatingsIfEmpty } = require('../config/seed');
const { updateGroundRatings } = require('../utils/helpers');

const router = express.Router();

// =============================================================
// MATCHES & COMMUNITY DISCOVERY
// =============================================================

router.get('/matches', async (req, res) => {
  try {
    const matchesCollection = await Match.find().sort({ match_date: 1, createdAt: -1 }).lean();
    const sportsFromDb = await Sport.find().lean();
    const sportEmojiMap = {};
    sportsFromDb.forEach((s) => {
      sportEmojiMap[s.sport_name] = s.emoji || '🏅';
    });

    const formattedMatches = matchesCollection.map((m) => ({
      match_id: m._id.toString(),
      created_by: m.created_by,
      sport_name: m.sport_name || m.title,
      emoji: sportEmojiMap[m.sport_name] || '🏅',
      author_name: m.author_name || 'Community Member',
      title: m.title,
      description: m.description || m.content || '',
      match_date: m.match_date,
      start_time: m.start_time || '09:00',
      end_time: m.end_time || '10:30',
      min_players: m.min_players || 2,
      max_players: m.max_players || 10,
      current_players: m.current_players || (m.participants?.length || 1),
      skill_level: m.skill_level || 'Open for All',
      visibility: m.visibility || 'Public',
      entry_fee: m.entry_fee || '0.00',
      ground_name: m.ground_name || '',
      ground_city: m.ground_city || '',
      image_url: m.image_url || m.photo || null,
      participants:
        m.participants && m.participants.length > 0
          ? m.participants
          : m.author_name
            ? [{ user_id: m.created_by || 'host', name: m.author_name, is_host: true }]
            : [],
    }));

    const now = new Date();
    const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();

    const isMatchLeftToGo = (m) => {
      if (!m.match_date) return false;
      const d = new Date(m.match_date);
      if (isNaN(d.getTime())) return false;
      const dayStart = new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();
      if (dayStart > todayStart) return true;
      if (dayStart < todayStart) return false;

      const timeStr = m.end_time || m.start_time;
      if (timeStr && typeof timeStr === 'string') {
        const clean = timeStr.trim().toLowerCase();
        const isPM = clean.includes('pm');
        const isAM = clean.includes('am');
        const parts = clean.replace(/[^\d:]/g, '').split(':');
        let hours = parseInt(parts[0], 10);
        const mins = parseInt(parts[1] || '0', 10);
        if (!isNaN(hours)) {
          if (isPM && hours < 12) hours += 12;
          if (isAM && hours === 12) hours = 0;
          d.setHours(hours, isNaN(mins) ? 0 : mins, 0, 0);
          return d.getTime() >= now.getTime();
        }
      }
      return true;
    };

    res.json({ success: true, matches: formattedMatches.filter(isMatchLeftToGo) });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.post('/matches', async (req, res) => {
  try {
    const {
      sport, created_by, title, description, match_date,
      start_time, end_time, min_players, max_players,
      skill_level, visibility, entry_fee, city, ground, image,
    } = req.body;

    const savedImageUrl = image ? photoConfig.saveBase64Image(image, 'userpost', 'post') || image : null;

    let authorName = 'Player';
    if (mongoose.Types.ObjectId.isValid(created_by)) {
      const u = await User.findById(created_by);
      if (u) authorName = u.fullName || u.full_name || u.username;
    }

    if (ground) {
      const gDoc = await Ground.findOne({ $or: [{ ground_name: ground }, { name: ground }] });
      if (gDoc) {
        const gStatus = (gDoc.status || 'Active').trim().toLowerCase();
        if (gDoc.isActive === false || (gStatus && gStatus !== 'active')) {
          return res.status(403).json({
            error: `Arena "${ground}" is currently ${gDoc.status || 'Inactive'} and disabled for hosting matches.`,
          });
        }
      }
    }

    const newMatch = new Match({
      sport_name: sport || title || 'Match',
      created_by: String(created_by),
      author_name: authorName,
      title: title || sport || 'Match Meetup',
      description: description || '',
      content: description || title || '',
      photo: savedImageUrl || '',
      match_date: match_date ? new Date(match_date) : new Date(),
      start_time: start_time || '09:00',
      end_time: end_time || '10:00',
      min_players: Number(min_players) || 1,
      max_players: Number(max_players) || 5,
      current_players: 1,
      skill_level: skill_level || 'Beginner',
      visibility: visibility || 'Public',
      entry_fee: entry_fee || '0.00',
      ground_name: ground || '',
      ground_city: city || '',
      image_url: savedImageUrl || null,
      participants: [{
        user_id: String(created_by),
        name: authorName,
        join_status: 'Confirmed',
        joined_at: new Date(),
      }],
    });
    await newMatch.save();
    res.status(201).json({ success: true, match: newMatch });
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

router.post('/matches/:id/interest', async (req, res) => {
  try {
    const { id } = req.params;
    const userIdStr = String(req.body.user_id || '1');

    let targetDoc = mongoose.Types.ObjectId.isValid(id) ? await Match.findById(id) : null;
    if (!targetDoc) targetDoc = await Match.findOne({ _id: id });
    if (!targetDoc) return res.status(404).json({ error: 'Match not found' });

    if (!Array.isArray(targetDoc.participants)) targetDoc.participants = [];

    const participantIndex = targetDoc.participants.findIndex((p) => {
      const pId = String(p.user_id || p._id || '');
      return pId === userIdStr || (p.username && p.username === userIdStr);
    });

    let isInterested = false;
    if (participantIndex > -1) {
      targetDoc.participants.splice(participantIndex, 1);
    } else {
      let participantName = 'Player';
      let participantPhoto = '';
      let participantUsername = 'player';
      if (mongoose.Types.ObjectId.isValid(userIdStr)) {
        const u = await User.findById(userIdStr);
        if (u) {
          participantName = u.fullName || u.full_name || u.username || 'Player';
          participantPhoto = u.profile_photo || u.photo || '';
          participantUsername = u.username || 'player';
        }
      }
      targetDoc.participants.push({
        user_id: userIdStr,
        name: participantName,
        full_name: participantName,
        username: participantUsername,
        profile_photo: participantPhoto,
      });
      isInterested = true;
    }

    targetDoc.current_players = targetDoc.participants.length || 1;
    targetDoc.markModified('participants');
    targetDoc.markModified('current_players');
    await targetDoc.save();

    res.json({
      success: true,
      isInterested,
      current_players: targetDoc.current_players,
      participants: targetDoc.participants,
      message: isInterested ? 'Successfully joined the match!' : 'Successfully removed from the match.',
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// =============================================================
// SPORTS, GROUNDS & LOCATIONS REFERENCE DATA
// =============================================================

router.get('/sports', async (req, res) => {
  try {
    let sports = await Sport.find();
    if (sports.length === 0) {
      await Sport.insertMany(defaultSports);
      sports = await Sport.find();
    }
    res.json({ success: true, sports });
  } catch {
    res.json({ success: true, sports: defaultSports });
  }
});

router.get('/grounds', async (req, res) => {
  try {
    let grounds = await Ground.find();
    if (grounds.length === 0) {
      await Ground.insertMany(defaultGrounds);
      grounds = await Ground.find();
    }
    res.json({ success: true, grounds });
  } catch {
    res.json({ success: true, grounds: defaultGrounds });
  }
});

router.get('/locations', (req, res) => {
  res.json({ success: true, locations });
});

// =============================================================
// PUBLIC REVIEWS & PLATFORM RATINGS
// =============================================================

router.get('/reviews', async (req, res) => {
  try {
    let ratings = await Rating.find({ displayOnLanding: { $ne: false } })
      .sort({ rating: -1, created_at: -1 })
      .limit(15)
      .lean();

    if (!ratings || ratings.length === 0) {
      await seedProjectRatingsIfEmpty();
      ratings = await Rating.find({ displayOnLanding: { $ne: false } })
        .sort({ rating: -1, created_at: -1 })
        .limit(15)
        .lean();
    }

    const formatted = ratings.map((r, idx) => {
      const authorName = r.name || 'Verified Player';
      const initials = authorName.split(' ').map((n) => n[0]).join('').slice(0, 2).toUpperCase() || 'TU';
      return {
        id: r._id ? r._id.toString() : idx.toString(),
        rating: r.rating || 5,
        review: r.feedback || r.review || 'Great sports platform!',
        feedback: r.feedback || r.review || 'Great sports platform!',
        author_name: authorName,
        location: r.location || 'Verified Player',
        sport: r.sport || r.category || 'Website Helpfulness',
        category: r.category || 'Website Feedback',
        role: 'Verified Player',
        initials,
        created_at: r.created_at || r.createdAt,
      };
    });

    res.json({ success: true, reviews: formatted });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

router.get('/ratings', async (req, res) => {
  try {
    const ratings = await Rating.find()
      .populate('userId', 'full_name fullName username profile_photo')
      .sort({ created_at: -1, rating: -1 })
      .lean();
    res.json({ success: true, ratings });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

const createRatingHandler = async (req, res) => {
  try {
    const { userId, name, email, rating, feedback, review, category, location, sport } = req.body;
    const finalFeedback = feedback || review;

    if (!finalFeedback || rating === undefined) {
      return res.status(400).json({ error: 'Rating (1-5) and written feedback are required.' });
    }

    let reviewerName = name || 'Community Player';
    let userObjId = null;

    if (userId && mongoose.Types.ObjectId.isValid(userId)) {
      userObjId = new mongoose.Types.ObjectId(userId);
      const u = await User.findById(userId);
      if (u) reviewerName = u.fullName || u.full_name || u.username || reviewerName;
    }

    const newRating = new Rating({
      userId: userObjId,
      user_id: userObjId,
      name: reviewerName,
      email: email || '',
      rating: Math.min(5, Math.max(1, Number(rating))),
      feedback: finalFeedback,
      review: finalFeedback,
      category: category || 'Website Helpfulness',
      location: location || 'Verified Community Member',
      sport: sport || 'TeamUp Platform',
    });

    await newRating.save();
    res.status(201).json({
      success: true,
      message: 'Thank you for your feedback on our website!',
      rating: newRating,
    });
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

router.post('/ratings', createRatingHandler);
router.post('/reviews', createRatingHandler);

// =============================================================
// USER PROFILE UPDATES
// =============================================================

router.put('/users/:userId', async (req, res) => {
  try {
    const { userId } = req.params;
    const updateData = { ...req.body };
    if (updateData.full_name) updateData.fullName = updateData.full_name;
    if (updateData.profile_photo !== undefined) updateData.photo = updateData.profile_photo;

    if (updateData.photo) {
      updateData.photo = photoConfig.saveBase64Image(updateData.photo, 'user', `user-${userId}`) || updateData.photo;
      updateData.profile_photo = updateData.photo;
    }

    const user = mongoose.Types.ObjectId.isValid(userId)
      ? await User.findByIdAndUpdate(userId, updateData, { new: true })
      : await User.findOneAndUpdate(
          { $or: [{ username: updateData.username }, { email: updateData.email }] },
          updateData,
          { new: true }
        );

    if (!user) return res.status(404).json({ error: 'User not found' });
    res.json({ success: true, user });
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

router.post('/users/:userId/change-password', async (req, res) => {
  try {
    const { userId } = req.params;
    const { currentPassword, newPassword } = req.body;

    const user = mongoose.Types.ObjectId.isValid(userId)
      ? await User.findById(userId)
      : await User.findOne({ username: req.body.username });

    if (!user) return res.status(404).json({ error: 'User not found' });

    const isMatch = user.password && (user.password.startsWith('$2a$') || user.password.startsWith('$2b$'))
      ? await bcrypt.compare(currentPassword, user.password)
      : user.password === currentPassword;

    if (!isMatch) return res.status(400).json({ error: 'Current password does not match.' });

    user.password = await bcrypt.hash(newPassword, 10);
    await user.save();
    res.json({ success: true, message: 'Password changed successfully' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// =============================================================
// TURF BOOKINGS (PUBLIC & USERPANEL)
// =============================================================

router.get('/turf-bookings', async (req, res) => {
  try {
    const { turfId, userId, date, status, ground_name } = req.query;
    const filter = {};
    if (date) filter.date = date;
    if (userId) filter.userId = userId;

    if (status && status !== 'all') {
      filter.status = status === 'confirmed' ? { $ne: 'cancelled' } : status;
    } else {
      filter.status = { $ne: 'cancelled' };
    }

    const turfQueries = [];
    if (turfId) {
      if (mongoose.Types.ObjectId.isValid(turfId)) turfQueries.push({ turfId: new mongoose.Types.ObjectId(turfId) });
      turfQueries.push({ turfId });
    }
    if (ground_name) {
      const g = await Ground.findOne({ $or: [{ ground_name }, { name: ground_name }] });
      if (g) {
        turfQueries.push({ turfId: g._id }, { turfId: g._id.toString() });
      }
    }
    if (turfQueries.length > 0) filter.$or = turfQueries;

    const bookings = await TurfBooking.find(filter)
      .populate('turfId', 'name ground_name address city pricePerHour coverPhoto')
      .populate('userId', 'username full_name email phone profile_photo')
      .populate('matchId')
      .populate('tournamentId')
      .sort({ date: 1, startTime: 1 });

    res.json(bookings);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.get('/turf-bookings/:id', async (req, res) => {
  try {
    const booking = await TurfBooking.findById(req.params.id)
      .populate('turfId', 'name ground_name address city pricePerHour coverPhoto')
      .populate('userId', 'username full_name email phone profile_photo')
      .populate('matchId')
      .populate('tournamentId');
    if (!booking) return res.status(404).json({ error: 'Booking not found' });
    res.json(booking);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.post('/turf-bookings', async (req, res) => {
  try {
    let { turfId, userId, matchId, tournamentId, date, startTime, endTime, amount, paymentStatus, status, ground_name } = req.body;

    if (!turfId && ground_name) {
      const g = await Ground.findOne({ $or: [{ ground_name }, { name: ground_name }] });
      if (g) turfId = g._id;
    }
    if (!userId) {
      const u = await User.findOne();
      if (u) userId = u._id;
    }
    if (!turfId || !date || !startTime || !endTime) {
      return res.status(400).json({ error: 'turfId, date, startTime, and endTime are required' });
    }

    let groundDoc = mongoose.Types.ObjectId.isValid(turfId) ? await Ground.findById(turfId) : null;
    if (!groundDoc && ground_name) groundDoc = await Ground.findOne({ $or: [{ ground_name }, { name: ground_name }] });

    if (groundDoc) {
      const gStatus = (groundDoc.status || 'Active').trim().toLowerCase();
      if (groundDoc.isActive === false || (gStatus && gStatus !== 'active')) {
        return res.status(403).json({
          error: `Arena "${groundDoc.ground_name || groundDoc.name}" is currently ${groundDoc.status || 'Inactive'} and disabled for bookings.`,
        });
      }
    }

    const turfConditions = [{ turfId }];
    if (mongoose.Types.ObjectId.isValid(turfId)) turfConditions.push({ turfId: new mongoose.Types.ObjectId(turfId) });

    const existingBookings = await TurfBooking.find({
      $or: turfConditions,
      date,
      status: { $ne: 'cancelled' },
    });

    if (existingBookings.some((b) => startTime < b.endTime && endTime > b.startTime)) {
      return res.status(409).json({ error: 'This time slot is already booked for this turf.' });
    }

    let userMargin = null;
    if (userId) {
      const uDoc = await User.findById(userId).select('marginPercentage');
      if (uDoc && typeof uDoc.marginPercentage === 'number') userMargin = uDoc.marginPercentage;
    }
    if (userMargin === null && PlatformSetting) {
      const gSet = await PlatformSetting.findOne({ key: 'globalMarginPercentage' });
      if (gSet && typeof gSet.value === 'number') userMargin = gSet.value;
    }
    if (userMargin === null) userMargin = 10;

    const totalAmount = Number(amount || 0);
    const marginAmount = Math.round((totalAmount * userMargin) / 100);
    const ownerPayout = Math.max(0, totalAmount - marginAmount);

    const booking = new TurfBooking({
      turfId,
      userId,
      matchId: matchId || null,
      tournamentId: tournamentId || null,
      date,
      startTime,
      endTime,
      amount: totalAmount,
      marginPercentage: userMargin,
      marginAmount,
      ownerPayout,
      paymentStatus: paymentStatus || 'paid',
      status: status || 'confirmed',
    });
    await booking.save();

    let coinsRewarded = 0;
    if (userId) {
      try {
        const priorCount = await TurfBooking.countDocuments({
          userId,
          _id: { $ne: booking._id },
          status: { $ne: 'cancelled' },
        });
        if (priorCount === 0) {
          const firstOffer = await Offer.findOne({
            isActive: true,
            $or: [{ firstBookingOnly: true }, { targetAudience: 'first_booking' }, { discountType: 'coins' }],
          });
          if (firstOffer) {
            coinsRewarded = Number(firstOffer.rewardCoins || firstOffer.discountValue || 500);
            await User.findByIdAndUpdate(userId, { $inc: { coins: coinsRewarded } });
            await Offer.findByIdAndUpdate(firstOffer._id, { $inc: { usedCount: 1 } });
          }
        }
      } catch (err) {
        console.warn('Error processing first booking offer reward:', err.message);
      }
    }

    const populated = await TurfBooking.findById(booking._id)
      .populate('turfId', 'name ground_name address city pricePerHour coverPhoto')
      .populate('userId', 'username full_name email phone profile_photo');

    res.status(201).json({ success: true, booking: populated, coinsRewarded });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({ error: 'Double booking detected. This slot is already reserved.' });
    }
    res.status(400).json({ error: error.message });
  }
});

router.put('/turf-bookings/:id', async (req, res) => {
  try {
    const updated = await TurfBooking.findByIdAndUpdate(
      req.params.id,
      { $set: req.body },
      { new: true, runValidators: true }
    )
      .populate('turfId', 'name ground_name address city pricePerHour coverPhoto')
      .populate('userId', 'username full_name email phone profile_photo');

    if (!updated) return res.status(404).json({ error: 'Booking not found' });
    res.json({ success: true, booking: updated });
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

router.delete('/turf-bookings/:id', async (req, res) => {
  try {
    const deleted = await TurfBooking.findByIdAndDelete(req.params.id);
    if (!deleted) return res.status(404).json({ error: 'Booking not found' });
    res.json({ success: true, message: 'Booking removed successfully' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// =============================================================
// TURF REVIEWS (PUBLIC & USERPANEL)
// =============================================================

router.get('/turf-reviews', async (req, res) => {
  try {
    const filter = {};
    if (req.query.turfId) filter.turfId = req.query.turfId;
    if (req.query.userId) filter.userId = req.query.userId;

    const reviews = await TurfReview.find(filter)
      .populate('userId', 'username full_name profile_photo')
      .populate('turfId', 'name ground_name address city')
      .sort({ createdAt: -1 });
    res.json(reviews);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.post('/turf-reviews', async (req, res) => {
  try {
    const { turfId, userId, rating, comment, photos } = req.body;
    if (!turfId || !userId || rating === undefined) {
      return res.status(400).json({ error: 'turfId, userId, and rating are required' });
    }

    const review = await TurfReview.findOneAndUpdate(
      { turfId, userId },
      { $set: { rating: Number(rating), comment: comment || '', photos: Array.isArray(photos) ? photos : [] } },
      { upsert: true, new: true, setDefaultsOnInsert: true, runValidators: true }
    ).populate('userId', 'username full_name profile_photo');

    await updateGroundRatings(turfId);
    res.status(201).json({ success: true, review });
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

router.delete('/turf-reviews/:id', async (req, res) => {
  try {
    const review = await TurfReview.findByIdAndDelete(req.params.id);
    if (!review) return res.status(404).json({ error: 'Review not found' });
    await updateGroundRatings(review.turfId);
    res.json({ success: true, message: 'Review deleted successfully' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// =============================================================
// TOURNAMENTS & PUBLIC INQUIRIES
// =============================================================

router.get('/tournaments', async (req, res) => {
  try {
    const { turfId, sportId, status, ground_name } = req.query;
    const filter = {};
    if (turfId && mongoose.Types.ObjectId.isValid(turfId)) filter.turfId = turfId;
    if (sportId && mongoose.Types.ObjectId.isValid(sportId)) filter.sportId = sportId;
    if (status) filter.status = status;

    let tournaments = await Tournament.find(filter)
      .populate('turfId', 'name ground_name address city coverPhoto')
      .populate('createdBy', 'username full_name email profile_photo')
      .populate('sportId', 'sport_name icon')
      .populate('registeredTeams', 'username full_name profile_photo')
      .sort({ startDate: -1 });

    if (ground_name) {
      const gLower = ground_name.toLowerCase();
      tournaments = tournaments.filter((t) =>
        (t.turfId?.ground_name || t.turfId?.name || '').toLowerCase().includes(gLower)
      );
    }

    res.json(tournaments);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.get('/tournaments/:id', async (req, res) => {
  try {
    const tournament = await Tournament.findById(req.params.id)
      .populate('turfId', 'name ground_name address city coverPhoto')
      .populate('createdBy', 'username full_name email profile_photo')
      .populate('sportId', 'sport_name icon')
      .populate('registeredTeams', 'username full_name profile_photo');
    if (!tournament) return res.status(404).json({ error: 'Tournament not found' });
    res.json(tournament);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.post('/tournaments', async (req, res) => {
  try {
    const { turfId, createdBy, title, sportId, startDate, endDate, maxTeams, registeredTeams, entryFee, prize, status } = req.body;
    if (!turfId || !createdBy || !title || !startDate || !endDate) {
      return res.status(400).json({ error: 'turfId, createdBy, title, startDate, and endDate are required' });
    }

    if (turfId && mongoose.Types.ObjectId.isValid(turfId)) {
      const gDoc = await Ground.findById(turfId);
      if (gDoc) {
        const gStatus = (gDoc.status || 'Active').trim().toLowerCase();
        if (gDoc.isActive === false || (gStatus && gStatus !== 'active')) {
          return res.status(403).json({
            error: `Arena "${gDoc.ground_name || gDoc.name}" is currently ${gDoc.status || 'Inactive'} and disabled for tournaments.`,
          });
        }
      }
    }

    const tournament = new Tournament({
      turfId,
      createdBy,
      title,
      sportId: sportId || null,
      startDate: new Date(startDate),
      endDate: new Date(endDate),
      maxTeams: maxTeams || 8,
      registeredTeams: Array.isArray(registeredTeams) ? registeredTeams : [],
      entryFee: entryFee || 0,
      prize: prize || '',
      status: status || 'upcoming',
    });
    await tournament.save();
    const populated = await Tournament.findById(tournament._id)
      .populate('turfId', 'name ground_name address city coverPhoto')
      .populate('createdBy', 'username full_name email profile_photo')
      .populate('sportId', 'sport_name icon');

    res.status(201).json({ success: true, tournament: populated });
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

router.put('/tournaments/:id', async (req, res) => {
  try {
    const updated = await Tournament.findByIdAndUpdate(
      req.params.id,
      { $set: req.body },
      { new: true, runValidators: true }
    )
      .populate('turfId', 'name ground_name address city coverPhoto')
      .populate('createdBy', 'username full_name email profile_photo')
      .populate('sportId', 'sport_name icon')
      .populate('registeredTeams', 'username full_name profile_photo');
    if (!updated) return res.status(404).json({ error: 'Tournament not found' });
    res.json({ success: true, tournament: updated });
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

router.post('/tournaments/:id/register', async (req, res) => {
  try {
    const { userId } = req.body;
    if (!userId) return res.status(400).json({ error: 'userId is required to register' });

    const tournament = await Tournament.findById(req.params.id);
    if (!tournament) return res.status(404).json({ error: 'Tournament not found' });

    if (tournament.registeredTeams.some((id) => id.toString() === userId.toString())) {
      return res.status(400).json({ error: 'Team/User is already registered for this tournament' });
    }
    if (tournament.registeredTeams.length >= (tournament.maxTeams || 8)) {
      return res.status(400).json({ error: 'Tournament has reached maximum capacity of teams' });
    }

    tournament.registeredTeams.push(userId);
    await tournament.save();
    const populated = await Tournament.findById(tournament._id).populate('registeredTeams', 'username full_name profile_photo');
    res.json({ success: true, message: 'Successfully registered for tournament', tournament: populated });
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

router.delete('/tournaments/:id', async (req, res) => {
  try {
    const deleted = await Tournament.findByIdAndDelete(req.params.id);
    if (!deleted) return res.status(404).json({ error: 'Tournament not found' });
    res.json({ success: true, message: 'Tournament deleted successfully' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.post('/tournament-inquiries', async (req, res) => {
  try {
    const inquiryData = { ...req.body };
    if (!inquiryData.inquiryId) {
      inquiryData.inquiryId = `TRN-${Math.floor(100000 + Math.random() * 900000)}`;
    }
    if (inquiryData.turfId || inquiryData.ground_name) {
      const ground = await Ground.findOne({
        $or: [
          ...(inquiryData.turfId && mongoose.Types.ObjectId.isValid(inquiryData.turfId) ? [{ _id: inquiryData.turfId }] : []),
          ...(inquiryData.ground_name ? [{ ground_name: inquiryData.ground_name }, { name: inquiryData.ground_name }] : []),
        ],
      });
      if (ground) {
        inquiryData.turfId = ground._id;
        inquiryData.ground_name = ground.ground_name || ground.name;
        inquiryData.city = ground.city || inquiryData.city;
        inquiryData.ownerId = ground.ownerId || inquiryData.ownerId;
        inquiryData.ownerEmail = ground.ownerEmail || inquiryData.ownerEmail;
      }
    }
    const inquiry = new TournamentInquiry(inquiryData);
    await inquiry.save();
    res.status(201).json({ success: true, inquiry });
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

module.exports = router;
