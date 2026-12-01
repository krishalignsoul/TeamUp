const express = require('express');
const mongoose = require('mongoose');
const {
  Ground,
  Tournament,
  TournamentInquiry,
  TurfReview,
  Rating,
} = require('../config/models');
const { photoConfig } = require('../config/photoStorage');
const { resolveTurfOwner, updateGroundRatings } = require('../utils/helpers');

const router = express.Router();

// =============================================================
// 1. TOURNAMENTS CRUD
// =============================================================

router.get('/tournaments', async (req, res) => {
  try {
    const page = Math.max(1, parseInt(req.query.page) || 1);
    const limit = Math.max(1, parseInt(req.query.limit) || 25);
    const search = (req.query.search || '').trim();
    const status = (req.query.status || '').trim();
    const ownerId = (req.query.ownerId || req.query.owner || '').trim();
    const ownerEmail = (req.query.ownerEmail || req.query.email || '').trim();

    const conditions = [];
    if (ownerId || ownerEmail) {
      const ownerDoc = await resolveTurfOwner(ownerId, ownerEmail);
      if (ownerDoc) {
        const myGrounds = await Ground.find({ ownerId: ownerDoc._id }).select('_id');
        conditions.push({ $or: [{ turfId: { $in: myGrounds.map((g) => g._id) } }, { createdBy: ownerDoc._id }] });
      } else {
        conditions.push({ _id: new mongoose.Types.ObjectId() });
      }
    }
    if (search) conditions.push({ title: new RegExp(search, 'i') });
    if (status && status !== 'all') conditions.push({ status: status.toLowerCase() });

    const query = conditions.length > 0 ? { $and: conditions } : {};
    const total = await Tournament.countDocuments(query);
    const items = await Tournament.find(query)
      .populate('turfId', 'name ground_name address city coverPhoto')
      .populate('createdBy', 'username full_name email phone profile_photo')
      .populate('sportId', 'sport_name icon')
      .populate('registeredTeams', 'username full_name profile_photo')
      .sort({ startDate: -1 })
      .skip((page - 1) * limit)
      .limit(limit)
      .lean();

    res.json({ items, meta: { page, limit, total, totalPages: Math.ceil(total / limit) || 1 } });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.post('/tournaments', async (req, res) => {
  try {
    const data = { ...req.body };
    if (data.coverPhoto) {
      data.coverPhoto = photoConfig.saveBase64Image(data.coverPhoto, 'tournament', 'tourn-cov') || data.coverPhoto;
    }
    if (Array.isArray(data.photos)) {
      data.photos = data.photos.map((p, i) => photoConfig.saveBase64Image(p, 'tournament', `tourn-photo-${i}`) || p);
    }
    if (data.turfId && mongoose.Types.ObjectId.isValid(data.turfId)) {
      const gDoc = await Ground.findById(data.turfId);
      if (gDoc) {
        const gStatus = (gDoc.status || 'Active').trim().toLowerCase();
        if (gDoc.isActive === false || (gStatus && gStatus !== 'active')) {
          return res.status(403).json({
            message: `Arena "${gDoc.ground_name || gDoc.name}" is currently ${gDoc.status || 'Inactive'} and disabled for tournaments.`,
          });
        }
      }
    }
    const tournament = new Tournament(data);
    await tournament.save();
    const populated = await Tournament.findById(tournament._id)
      .populate('turfId', 'name ground_name address city')
      .populate('createdBy', 'username full_name email')
      .populate('sportId', 'sport_name icon');
    res.status(201).json(populated);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

router.put('/tournaments/:id', async (req, res) => {
  try {
    const data = { ...req.body };
    if (data.coverPhoto) {
      data.coverPhoto = photoConfig.saveBase64Image(data.coverPhoto, 'tournament', `tourn-${req.params.id}-cov`) || data.coverPhoto;
    }
    if (Array.isArray(data.photos)) {
      data.photos = data.photos.map((p, i) => photoConfig.saveBase64Image(p, 'tournament', `tourn-${req.params.id}-${i}`) || p);
    }
    const updated = await Tournament.findByIdAndUpdate(req.params.id, data, { new: true })
      .populate('turfId', 'name ground_name address city')
      .populate('createdBy', 'username full_name email')
      .populate('sportId', 'sport_name icon');
    res.json(updated);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

router.delete('/tournaments/:id', async (req, res) => {
  try {
    await Tournament.findByIdAndDelete(req.params.id);
    res.json({ success: true });
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

// =============================================================
// 2. TOURNAMENT INQUIRIES CRUD
// =============================================================

router.get('/tournament-inquiries', async (req, res) => {
  try {
    const page = Math.max(1, parseInt(req.query.page) || 1);
    const limit = Math.max(1, parseInt(req.query.limit) || 50);
    const search = (req.query.search || '').trim();
    const status = (req.query.status || '').trim();
    const { ownerId, ownerEmail, turfId } = req.query;

    const query = {};
    if (ownerId || ownerEmail) {
      const groundConditions = [];
      if (ownerId && mongoose.Types.ObjectId.isValid(ownerId)) {
        groundConditions.push({ ownerId: new mongoose.Types.ObjectId(ownerId) });
      }
      if (ownerEmail) groundConditions.push({ ownerEmail: ownerEmail.toLowerCase() });

      const ownedGrounds = await Ground.find({ $or: groundConditions }).select('_id ground_name name');
      const groundIds = ownedGrounds.map((g) => g._id);
      const groundNames = ownedGrounds.map((g) => g.ground_name || g.name).filter(Boolean);

      const ownerInquiryConditions = [{ turfId: { $in: groundIds } }, { ground_name: { $in: groundNames } }];
      if (ownerId && mongoose.Types.ObjectId.isValid(ownerId)) {
        ownerInquiryConditions.push({ ownerId: new mongoose.Types.ObjectId(ownerId) });
      }
      if (ownerEmail) ownerInquiryConditions.push({ ownerEmail: ownerEmail.toLowerCase() });
      query.$or = ownerInquiryConditions;
    }

    if (turfId && mongoose.Types.ObjectId.isValid(turfId)) query.turfId = new mongoose.Types.ObjectId(turfId);
    if (status && status !== 'all') query.status = status;

    if (search) {
      const searchRegex = new RegExp(search, 'i');
      query.$and = [
        ...(query.$and || []),
        {
          $or: [
            { tournamentName: searchRegex },
            { organizerName: searchRegex },
            { organizerPhone: searchRegex },
            { ground_name: searchRegex },
            { sport: searchRegex },
            { organization: searchRegex },
          ],
        },
      ];
    }

    const total = await TournamentInquiry.countDocuments(query);
    const items = await TournamentInquiry.find(query)
      .populate('turfId', 'name ground_name address city coverPhoto')
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit)
      .lean();

    res.json({ items, meta: { page, limit, total, totalPages: Math.ceil(total / limit) || 1 } });
  } catch (error) {
    res.status(500).json({ message: error.message });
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
    res.status(201).json(inquiry);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

router.put('/tournament-inquiries/:id', async (req, res) => {
  try {
    const updated = await TournamentInquiry.findByIdAndUpdate(req.params.id, req.body, { new: true });
    res.json(updated);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

router.delete('/tournament-inquiries/:id', async (req, res) => {
  try {
    await TournamentInquiry.findByIdAndDelete(req.params.id);
    res.json({ success: true });
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

// =============================================================
// 3. TURF REVIEWS CRUD
// =============================================================

router.get('/turf-reviews', async (req, res) => {
  try {
    const page = Math.max(1, parseInt(req.query.page) || 1);
    const limit = Math.max(1, parseInt(req.query.limit) || 25);
    const search = (req.query.search || '').trim();
    const rating = (req.query.rating || req.query.status || '').trim();
    const ownerId = (req.query.ownerId || req.query.owner || '').trim();
    const ownerEmail = (req.query.ownerEmail || req.query.email || '').trim();

    const conditions = [];
    if (ownerId || ownerEmail) {
      const ownerDoc = await resolveTurfOwner(ownerId, ownerEmail);
      if (ownerDoc) {
        const myGrounds = await Ground.find({ ownerId: ownerDoc._id }).select('_id');
        conditions.push({ turfId: { $in: myGrounds.map((g) => g._id) } });
      } else {
        conditions.push({ _id: new mongoose.Types.ObjectId() });
      }
    }

    if (search) conditions.push({ comment: new RegExp(search, 'i') });
    if (rating && rating !== 'all') {
      const numRating = parseInt(rating);
      if (!isNaN(numRating)) conditions.push({ rating: numRating });
    }

    const landing = (req.query.landing || req.query.displayOnLanding || '').trim();
    if (landing === 'visible') conditions.push({ displayOnLanding: { $ne: false } });
    else if (landing === 'hidden') conditions.push({ displayOnLanding: false });

    const query = conditions.length > 0 ? { $and: conditions } : {};
    const total = await TurfReview.countDocuments(query);
    const rawItems = await TurfReview.find(query)
      .populate('turfId', 'name ground_name address city coverPhoto')
      .populate('userId', 'username full_name email profile_photo photo')
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit)
      .lean();

    const items = rawItems.map((item) => ({ ...item, displayOnLanding: item.displayOnLanding !== false }));
    res.json({ items, meta: { page, limit, total, totalPages: Math.ceil(total / limit) || 1 } });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.put('/turf-reviews/:id', async (req, res) => {
  try {
    const updated = await TurfReview.findByIdAndUpdate(req.params.id, { $set: req.body }, { new: true })
      .populate('turfId', 'name ground_name address city coverPhoto')
      .populate('userId', 'username full_name email profile_photo photo')
      .lean();
    if (!updated) return res.status(404).json({ message: 'Turf review not found' });
    res.json({ success: true, item: { ...updated, displayOnLanding: updated.displayOnLanding !== false } });
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

router.patch('/turf-reviews/:id/toggle-landing', async (req, res) => {
  try {
    const review = await TurfReview.findById(req.params.id);
    if (!review) return res.status(404).json({ message: 'Turf review not found' });
    review.displayOnLanding = !(review.displayOnLanding !== false);
    await review.save();
    res.json({ success: true, displayOnLanding: review.displayOnLanding });
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

router.delete('/turf-reviews/:id', async (req, res) => {
  try {
    const review = await TurfReview.findByIdAndDelete(req.params.id);
    if (review && review.turfId) await updateGroundRatings(review.turfId);
    res.json({ success: true });
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

// =============================================================
// 4. WEBSITE & PROJECT RATINGS CRUD
// =============================================================

router.get('/ratings', async (req, res) => {
  try {
    const page = Math.max(1, parseInt(req.query.page) || 1);
    const limit = Math.max(1, parseInt(req.query.limit) || 25);
    const search = (req.query.search || '').trim();
    const rating = (req.query.rating || req.query.status || '').trim();

    const conditions = [];
    if (search) {
      conditions.push({
        $or: [
          { review: new RegExp(search, 'i') },
          { feedback: new RegExp(search, 'i') },
          { name: new RegExp(search, 'i') },
          { category: new RegExp(search, 'i') },
        ],
      });
    }
    if (rating && rating !== 'all') {
      const numRating = parseInt(rating);
      if (!isNaN(numRating)) conditions.push({ rating: numRating });
    }

    const landing = (req.query.landing || req.query.displayOnLanding || '').trim();
    if (landing === 'visible') conditions.push({ displayOnLanding: { $ne: false } });
    else if (landing === 'hidden') conditions.push({ displayOnLanding: false });

    const query = conditions.length > 0 ? { $and: conditions } : {};
    const total = await Rating.countDocuments(query);
    const items = await Rating.find(query)
      .populate('userId', 'full_name fullName username profile_photo')
      .sort({ created_at: -1, _id: -1 })
      .skip((page - 1) * limit)
      .limit(limit)
      .lean();

    const enriched = items.map((r) => {
      const userObj = r.userId;
      return {
        ...r,
        _id: r._id.toString(),
        rating: r.rating || 5,
        review: r.feedback || r.review || 'Helpful project and community platform!',
        displayOnLanding: r.displayOnLanding !== false,
        created_at: r.created_at || r.createdAt || new Date(),
        user_id: userObj
          ? {
              _id: userObj._id ? userObj._id.toString() : '',
              full_name: userObj.full_name || userObj.fullName || userObj.username || r.name || 'User',
              username: userObj.username || 'user',
            }
          : { full_name: r.name || 'Community Member' },
        match_id: { title: r.category || 'Website Helpfulness' },
      };
    });

    res.json({ items: enriched, meta: { page, limit, total, totalPages: Math.ceil(total / limit) || 1 } });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.put('/ratings/:id', async (req, res) => {
  try {
    const updated = await Rating.findByIdAndUpdate(req.params.id, { $set: req.body }, { new: true })
      .populate('userId', 'full_name fullName username profile_photo')
      .lean();
    if (!updated) return res.status(404).json({ message: 'Rating not found' });
    res.json({ success: true, item: { ...updated, displayOnLanding: updated.displayOnLanding !== false } });
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

router.patch('/ratings/:id/toggle-landing', async (req, res) => {
  try {
    const rating = await Rating.findById(req.params.id);
    if (!rating) return res.status(404).json({ message: 'Rating not found' });
    rating.displayOnLanding = !(rating.displayOnLanding !== false);
    await rating.save();
    res.json({ success: true, displayOnLanding: rating.displayOnLanding });
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

router.delete('/ratings/:id', async (req, res) => {
  try {
    await Rating.findByIdAndDelete(req.params.id);
    res.json({ success: true });
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

module.exports = router;
