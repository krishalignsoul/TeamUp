const express = require('express');
const bcrypt = require('bcryptjs');
const mongoose = require('mongoose');
const {
  User,
  Ground,
  TurfBooking,
  TurfOwner,
  Offer,
  OfferRedemption,
  PlatformSetting,
} = require('../config/models');
const { photoConfig } = require('../config/photoStorage');
const { resolveTurfOwner } = require('../utils/helpers');

const router = express.Router();

// =============================================================
// 1. TURF BOOKINGS & PLATFORM MARGINS
// =============================================================

router.get('/turf-bookings', async (req, res) => {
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
        conditions.push({ turfId: { $in: myGrounds.map((g) => g._id) } });
      } else {
        conditions.push({ _id: new mongoose.Types.ObjectId() });
      }
    }

    if (search) {
      conditions.push({
        $or: [
          { date: new RegExp(search, 'i') },
          { startTime: new RegExp(search, 'i') },
        ],
      });
    }

    if (status && status !== 'all') {
      if (['paid', 'pending', 'refunded'].includes(status.toLowerCase())) {
        conditions.push({ paymentStatus: status.toLowerCase() });
      } else {
        conditions.push({ status: status.toLowerCase() });
      }
    }

    const query = conditions.length > 0 ? { $and: conditions } : {};
    const total = await TurfBooking.countDocuments(query);
    const rawItems = await TurfBooking.find(query)
      .populate('turfId', 'name ground_name address city pricePerHour coverPhoto')
      .populate('userId', 'username full_name email mobile phone profile_photo marginPercentage')
      .populate('offerId', 'title code discountType discountValue')
      .populate('matchId', 'title')
      .populate('tournamentId', 'title')
      .sort({ date: -1, startTime: -1 })
      .skip((page - 1) * limit)
      .limit(limit)
      .lean();

    const items = rawItems.map((b) => {
      const userMargin = b.userId && typeof b.userId.marginPercentage === 'number' ? b.userId.marginPercentage : 10;
      const marginPct = typeof b.marginPercentage === 'number' ? b.marginPercentage : userMargin;
      const totalAmt = Number(b.amount || 0);
      const marginAmt = typeof b.marginAmount === 'number' && b.marginAmount > 0
        ? b.marginAmount
        : Math.round((totalAmt * marginPct) / 100);
      const payout = typeof b.ownerPayout === 'number' && b.ownerPayout > 0
        ? b.ownerPayout
        : Math.max(0, totalAmt - marginAmt);

      return { ...b, marginPercentage: marginPct, marginAmount: marginAmt, ownerPayout: payout };
    });

    const allMatching = await TurfBooking.find(query).select('amount marginAmount ownerPayout marginPercentage').lean();
    let totalTurnover = 0;
    let totalMargin = 0;
    let totalOwnerPayout = 0;

    allMatching.forEach((b) => {
      const amt = Number(b.amount || 0);
      const mPct = typeof b.marginPercentage === 'number' ? b.marginPercentage : 10;
      const mAmt = typeof b.marginAmount === 'number' && b.marginAmount > 0 ? b.marginAmount : Math.round((amt * mPct) / 100);
      const pAmt = typeof b.ownerPayout === 'number' && b.ownerPayout > 0 ? b.ownerPayout : Math.max(0, amt - mAmt);
      totalTurnover += amt;
      totalMargin += mAmt;
      totalOwnerPayout += pAmt;
    });

    res.json({
      items,
      summary: {
        totalTurnover,
        totalMargin,
        totalOwnerPayout,
        avgMarginPercentage: totalTurnover > 0 ? Math.round((totalMargin / totalTurnover) * 100) : 10,
      },
      meta: { page, limit, total, totalPages: Math.ceil(total / limit) || 1 },
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.post('/turf-bookings', async (req, res) => {
  try {
    const data = { ...req.body };
    const amount = Number(data.amount || 0);
    let marginPct = data.marginPercentage !== undefined && data.marginPercentage !== '' ? Number(data.marginPercentage) : null;
    if (marginPct === null && data.userId) {
      const u = await User.findById(data.userId);
      if (u && typeof u.marginPercentage === 'number') marginPct = u.marginPercentage;
    }
    if (marginPct === null) marginPct = 10;
    data.marginPercentage = marginPct;
    data.marginAmount = Math.round((amount * marginPct) / 100);
    data.ownerPayout = Math.max(0, amount - data.marginAmount);

    const booking = new TurfBooking(data);
    await booking.save();
    const populated = await TurfBooking.findById(booking._id)
      .populate('turfId', 'name ground_name address city pricePerHour')
      .populate('userId', 'username full_name email phone marginPercentage');
    res.status(201).json(populated);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

router.put('/turf-bookings/:id', async (req, res) => {
  try {
    const data = { ...req.body };
    const existing = await TurfBooking.findById(req.params.id);
    const amount = data.amount !== undefined ? Number(data.amount) : Number(existing?.amount || 0);
    const marginPct = data.marginPercentage !== undefined && data.marginPercentage !== ''
      ? Number(data.marginPercentage)
      : Number(existing?.marginPercentage ?? 10);

    data.marginPercentage = marginPct;
    data.marginAmount = Math.round((amount * marginPct) / 100);
    data.ownerPayout = Math.max(0, amount - data.marginAmount);

    const updated = await TurfBooking.findByIdAndUpdate(req.params.id, data, { new: true })
      .populate('turfId', 'name ground_name address city pricePerHour')
      .populate('userId', 'username full_name email phone marginPercentage');
    res.json(updated);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

router.patch('/turf-bookings/:id/margin', async (req, res) => {
  try {
    const { id } = req.params;
    const { marginPercentage, marginAmount } = req.body;
    const booking = await TurfBooking.findById(id);
    if (!booking) return res.status(404).json({ message: 'Booking not found' });

    const amount = Number(booking.amount || 0);
    let finalMarginPct = booking.marginPercentage ?? 10;
    let finalMarginAmt = 0;

    if (marginPercentage !== undefined && marginPercentage !== '') {
      finalMarginPct = Math.max(0, Math.min(100, Number(marginPercentage)));
      finalMarginAmt = Math.round((amount * finalMarginPct) / 100);
    } else if (marginAmount !== undefined && marginAmount !== '') {
      finalMarginAmt = Math.max(0, Number(marginAmount));
      finalMarginPct = amount > 0 ? Math.round((finalMarginAmt / amount) * 100) : 0;
    }

    const ownerPayout = Math.max(0, amount - finalMarginAmt);
    const updated = await TurfBooking.findByIdAndUpdate(
      id,
      { marginPercentage: finalMarginPct, marginAmount: finalMarginAmt, ownerPayout },
      { new: true }
    )
      .populate('turfId', 'name ground_name address city pricePerHour')
      .populate('userId', 'username full_name email phone marginPercentage');

    res.json(updated);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

router.delete('/turf-bookings/:id', async (req, res) => {
  try {
    await TurfBooking.findByIdAndDelete(req.params.id);
    res.json({ success: true });
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

router.post('/turf-bookings/bulk-margin', async (req, res) => {
  try {
    const { bookingIds, marginPercentage, applyToAll } = req.body;
    const pct = Math.max(0, Math.min(100, Number(marginPercentage ?? 10)));

    let query = {};
    if (!applyToAll) {
      if (!Array.isArray(bookingIds) || bookingIds.length === 0) {
        return res.status(400).json({ message: 'No bookings selected' });
      }
      query = { _id: { $in: bookingIds } };
    }

    const bookings = await TurfBooking.find(query);
    let count = 0;
    for (const b of bookings) {
      const amount = Number(b.amount || 0);
      const marginAmount = Math.round((amount * pct) / 100);
      const ownerPayout = Math.max(0, amount - marginAmount);
      await TurfBooking.updateOne({ _id: b._id }, { $set: { marginPercentage: pct, marginAmount, ownerPayout } });
      count++;
    }

    res.json({ success: true, count, marginPercentage: pct });
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

router.get('/margin/global', async (req, res) => {
  try {
    const setting = PlatformSetting ? await PlatformSetting.findOne({ key: 'globalMarginPercentage' }) : null;
    const globalMarginPercentage = setting && typeof setting.value === 'number' ? setting.value : 10;
    const [totalUsers, totalBookings] = await Promise.all([
      User.countDocuments(),
      TurfBooking.countDocuments(),
    ]);
    res.json({ globalMarginPercentage, totalUsers, totalBookings });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.post('/margin/global', async (req, res) => {
  try {
    const marginPercentage = Math.max(0, Math.min(100, Number(req.body.marginPercentage ?? 10)));
    const { applyToAllUsers, applyToAllBookings } = req.body;

    if (PlatformSetting) {
      await PlatformSetting.findOneAndUpdate(
        { key: 'globalMarginPercentage' },
        {
          key: 'globalMarginPercentage',
          value: marginPercentage,
          description: 'Default platform commission margin percentage considered for all users & bookings',
        },
        { upsert: true, new: true }
      );
    }

    let usersUpdated = 0;
    if (applyToAllUsers) {
      const userResult = await User.updateMany({}, { $set: { marginPercentage } });
      usersUpdated = userResult.modifiedCount || userResult.matchedCount || 0;
    }

    let bookingsUpdated = 0;
    if (applyToAllBookings) {
      const allBookings = await TurfBooking.find({});
      for (const b of allBookings) {
        const amount = Number(b.amount || 0);
        const marginAmount = Math.round((amount * marginPercentage) / 100);
        const ownerPayout = Math.max(0, amount - marginAmount);
        await TurfBooking.updateOne({ _id: b._id }, { $set: { marginPercentage, marginAmount, ownerPayout } });
        bookingsUpdated++;
      }
    }

    res.json({ success: true, globalMarginPercentage: marginPercentage, usersUpdated, bookingsUpdated });
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

// =============================================================
// 2. TURF OWNERS CRUD
// =============================================================

router.get('/turf-owners', async (req, res) => {
  try {
    const page = Math.max(1, parseInt(req.query.page) || 1);
    const limit = Math.max(1, parseInt(req.query.limit) || 25);
    const search = (req.query.search || '').trim();
    const status = (req.query.status || '').trim();

    const conditions = [];
    if (search) {
      conditions.push({
        $or: [
          { name: new RegExp(search, 'i') },
          { email: new RegExp(search, 'i') },
          { businessName: new RegExp(search, 'i') },
          { phone: new RegExp(search, 'i') },
        ],
      });
    }

    if (status && status !== 'all') {
      if (['verified', 'pending', 'rejected'].includes(status.toLowerCase())) {
        conditions.push({ kycStatus: status.toLowerCase() });
      } else if (status.toLowerCase() === 'active') {
        conditions.push({ isActive: true });
      } else if (status.toLowerCase() === 'inactive') {
        conditions.push({ isActive: false });
      }
    }

    const query = conditions.length > 0 ? { $and: conditions } : {};
    const total = await TurfOwner.countDocuments(query);
    const items = await TurfOwner.find(query).sort({ createdAt: -1 }).skip((page - 1) * limit).limit(limit).lean();

    res.json({
      items: items.map((o) => ({ ...o, _id: o._id.toString() })),
      meta: { page, limit, total, totalPages: Math.ceil(total / limit) || 1 },
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.post('/turf-owners', async (req, res) => {
  try {
    const ownerData = { ...req.body };
    if (!ownerData.password) ownerData.password = 'Owner@123';
    if (ownerData.profile_photo) {
      ownerData.profile_photo = photoConfig.saveBase64Image(ownerData.profile_photo, 'turfowner', 'owner') || ownerData.profile_photo;
    }
    const owner = new TurfOwner(ownerData);
    await owner.save();
    res.status(201).json(owner);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

router.put('/turf-owners/:id', async (req, res) => {
  try {
    const updateData = { ...req.body };
    if (updateData.password) updateData.password = await bcrypt.hash(updateData.password, 10);
    else delete updateData.password;

    if (updateData.profile_photo) {
      updateData.profile_photo = photoConfig.saveBase64Image(updateData.profile_photo, 'turfowner', `owner-${req.params.id}`) || updateData.profile_photo;
    }
    const owner = await TurfOwner.findByIdAndUpdate(req.params.id, { $set: updateData }, { new: true });
    if (!owner) return res.status(404).json({ message: 'Turf Owner not found' });
    res.json(owner);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

router.patch('/turf-owners/:id/kyc', async (req, res) => {
  try {
    const owner = await TurfOwner.findByIdAndUpdate(req.params.id, { kycStatus: req.body.kycStatus }, { new: true });
    if (!owner) return res.status(404).json({ message: 'Turf Owner not found' });
    res.json(owner);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

router.patch('/turf-owners/:id/status', async (req, res) => {
  try {
    const owner = await TurfOwner.findByIdAndUpdate(req.params.id, { isActive: req.body.isActive }, { new: true });
    if (!owner) return res.status(404).json({ message: 'Turf Owner not found' });
    res.json(owner);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

router.delete('/turf-owners/:id', async (req, res) => {
  try {
    const owner = await TurfOwner.findByIdAndDelete(req.params.id);
    if (!owner) return res.status(404).json({ message: 'Turf Owner not found' });
    res.json({ success: true, message: 'Turf Owner deleted successfully' });
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

// =============================================================
// 3. OFFERS & REDEMPTIONS
// =============================================================

router.get('/offers', async (req, res) => {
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
        conditions.push({ $or: [{ ownerId: ownerDoc._id }, { turfId: { $in: myGrounds.map((g) => g._id) } }] });
      } else {
        conditions.push({ _id: new mongoose.Types.ObjectId() });
      }
    }

    if (search) {
      conditions.push({ $or: [{ title: new RegExp(search, 'i') }, { code: new RegExp(search, 'i') }] });
    }

    if (status && status !== 'all') {
      const sLower = status.toLowerCase();
      if (sLower === 'active') conditions.push({ isActive: true });
      else if (sLower === 'disabled' || sLower === 'inactive') conditions.push({ isActive: false });
      else if (sLower === 'first_booking') conditions.push({ firstBookingOnly: true });
      else if (['percentage', 'flat', 'coins'].includes(sLower)) conditions.push({ discountType: sLower });
    }

    const query = conditions.length > 0 ? { $and: conditions } : {};
    let total = await Offer.countDocuments(query);
    if (total === 0 && !search && (status === 'all' || !status)) {
      await Offer.create({
        title: 'First Booking Welcome Bonus: Get 500 Coins!',
        code: 'FIRST500',
        description: 'Book your first sports turf or arena slot and instantly receive 500 TeamUp Coins credited directly to your account wallet!',
        discountType: 'coins',
        discountValue: 500,
        rewardCoins: 500,
        targetAudience: 'first_booking',
        firstBookingOnly: true,
        minBookingAmount: 0,
        usageLimit: 5000,
        perUserLimit: 1,
        usedCount: 24,
        validFrom: new Date('2026-01-01'),
        validTo: new Date('2026-12-31'),
        isActive: true,
      });
      total = 1;
    }

    const items = await Offer.find(query)
      .populate('turfId', 'name ground_name address city pricePerHour coverPhoto')
      .populate('ownerId', 'name businessName phone email')
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit)
      .lean();

    res.json({
      items: items.map((o) => ({ ...o, _id: o._id.toString() })),
      meta: { page, limit, total, totalPages: Math.ceil(total / limit) || 1 },
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.post('/offers', async (req, res) => {
  try {
    const payload = { ...req.body };
    if (!payload.turfId || payload.turfId === 'all') delete payload.turfId;
    if (!payload.ownerId || payload.ownerId === 'all') delete payload.ownerId;
    if (payload.discountType === 'coins' && !payload.rewardCoins && payload.discountValue) {
      payload.rewardCoins = Number(payload.discountValue);
    }
    const offer = new Offer(payload);
    await offer.save();
    const populated = await Offer.findById(offer._id)
      .populate('turfId', 'name ground_name address city')
      .populate('ownerId', 'name businessName phone');
    res.status(201).json(populated || offer);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

router.put('/offers/:id', async (req, res) => {
  try {
    const payload = { ...req.body };
    if (!payload.turfId || payload.turfId === 'all') payload.turfId = null;
    if (!payload.ownerId || payload.ownerId === 'all') payload.ownerId = null;
    if (payload.discountType === 'coins' && !payload.rewardCoins && payload.discountValue) {
      payload.rewardCoins = Number(payload.discountValue);
    }
    const offer = await Offer.findByIdAndUpdate(req.params.id, { $set: payload }, { new: true })
      .populate('turfId', 'name ground_name address city')
      .populate('ownerId', 'name businessName phone');
    if (!offer) return res.status(404).json({ message: 'Offer not found' });
    res.json(offer);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

router.post('/offers/reward-user', async (req, res) => {
  try {
    const { userId, coins = 500, offerId } = req.body;
    if (!userId) return res.status(400).json({ error: 'User ID is required' });
    const user = await User.findById(userId);
    if (!user) return res.status(404).json({ error: 'User not found' });

    const amount = Number(coins) || 500;
    const updatedUser = await User.findByIdAndUpdate(userId, { $inc: { coins: amount } }, { new: true });
    if (offerId && mongoose.Types.ObjectId.isValid(offerId)) {
      await Offer.findByIdAndUpdate(offerId, { $inc: { usedCount: 1 } });
    }

    res.json({
      success: true,
      message: `🎉 Successfully awarded ${amount} coins to ${user.fullName || user.username}!`,
      newBalance: updatedUser.coins || amount,
      user: updatedUser,
    });
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

router.patch('/offers/:id/status', async (req, res) => {
  try {
    const offer = await Offer.findByIdAndUpdate(req.params.id, { isActive: req.body.isActive }, { new: true });
    if (!offer) return res.status(404).json({ message: 'Offer not found' });
    res.json(offer);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

router.delete('/offers/:id', async (req, res) => {
  try {
    const offer = await Offer.findByIdAndDelete(req.params.id);
    if (!offer) return res.status(404).json({ message: 'Offer not found' });
    res.json({ success: true, message: 'Offer deleted successfully' });
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

router.get('/offer-redemptions', async (req, res) => {
  try {
    const page = Math.max(1, parseInt(req.query.page) || 1);
    const limit = Math.max(1, parseInt(req.query.limit) || 25);
    const search = (req.query.search || '').trim();

    const total = await OfferRedemption.countDocuments({});
    const items = await OfferRedemption.find({})
      .populate('offerId', 'title code discountType discountValue')
      .populate('userId', 'username full_name email phone profile_photo')
      .populate('bookingId', 'date startTime endTime amount originalAmount discountAmount')
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit)
      .lean();

    let filtered = items.map((r) => ({ ...r, _id: r._id.toString() }));
    if (search) {
      const reg = new RegExp(search, 'i');
      filtered = filtered.filter((r) =>
        (r.offerId?.title && reg.test(r.offerId.title)) ||
        (r.offerId?.code && reg.test(r.offerId.code)) ||
        (r.userId?.full_name && reg.test(r.userId.full_name)) ||
        (r.userId?.username && reg.test(r.userId.username)) ||
        (r.userId?.email && reg.test(r.userId.email))
      );
    }

    res.json({
      items: filtered,
      meta: {
        page,
        limit,
        total: search ? filtered.length : total,
        totalPages: Math.ceil((search ? filtered.length : total) / limit) || 1,
      },
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;
