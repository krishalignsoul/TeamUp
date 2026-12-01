const express = require('express');
const bcrypt = require('bcryptjs');
const mongoose = require('mongoose');
const { User, Sport, Ground, Match, Admin, TurfOwner } = require('../config/models');
const { photoConfig } = require('../config/photoStorage');
const { sanitizeAdmin, createLookupMap } = require('../middleware/auth');
const { resolveTurfOwner, escapeRegex } = require('../utils/helpers');

const router = express.Router();

// =============================================================
// 1. USERS CRUD
// =============================================================

router.get('/users', async (req, res) => {
  try {
    const page = Math.max(1, parseInt(req.query.page) || 1);
    const limit = Math.max(1, parseInt(req.query.limit) || 25);
    const search = (req.query.search || '').trim();
    const status = (req.query.status || '').trim();

    const conditions = [];
    if (search) {
      conditions.push({
        $or: [
          { full_name: new RegExp(search, 'i') },
          { fullName: new RegExp(search, 'i') },
          { username: new RegExp(search, 'i') },
          { email: new RegExp(search, 'i') },
        ],
      });
    }

    if (status && status !== 'all') {
      if (status.toLowerCase() === 'active') {
        conditions.push({
          $or: [
            { status: { $in: ['Active', 'active'] } },
            { status: null },
            { status: { $exists: false } },
          ],
        });
      } else if (status.toLowerCase() === 'inactive') {
        conditions.push({ status: { $in: ['Inactive', 'inactive', 'Blocked', 'blocked'] } });
      }
    }

    const query = conditions.length > 0 ? { $and: conditions } : {};
    const total = await User.countDocuments(query);
    const items = await User.find(query)
      .sort({ created_at: -1, createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit)
      .lean();

    const normalized = items.map((u) => ({
      ...u,
      _id: u._id.toString(),
      full_name: u.full_name || u.fullName || u.username,
      profile_photo: u.profile_photo || u.photo || '',
      status: u.status || 'Active',
    }));

    res.json({
      items: normalized,
      meta: { page, limit, total, totalPages: Math.ceil(total / limit) || 1 },
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.post('/users', async (req, res) => {
  try {
    const data = { ...req.body };
    data.password = await bcrypt.hash(data.password || '123456', 10);
    if (data.full_name) data.fullName = data.full_name;
    if (data.profile_photo) data.photo = data.profile_photo;
    if (data.photo) {
      data.photo = photoConfig.saveBase64Image(data.photo, 'user', 'user') || data.photo;
      data.profile_photo = data.photo;
    }
    data.status = data.status || 'Active';

    const user = new User(data);
    await user.save();
    res.status(201).json(user);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

router.put('/users/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const data = { ...req.body };
    if (data.password) {
      data.password = await bcrypt.hash(data.password, 10);
    } else {
      delete data.password;
    }
    if (data.full_name) data.fullName = data.full_name;
    if (data.profile_photo !== undefined) data.photo = data.profile_photo;
    if (data.photo) {
      data.photo = photoConfig.saveBase64Image(data.photo, 'user', `user-${id}`) || data.photo;
      data.profile_photo = data.photo;
    }

    const user = await User.findByIdAndUpdate(id, data, { new: true });
    if (!user) return res.status(404).json({ message: 'User not found' });
    res.json(user);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

router.patch('/users/:id/status', async (req, res) => {
  try {
    const user = await User.findByIdAndUpdate(req.params.id, { status: req.body.status }, { new: true });
    res.json(user);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

router.patch('/users/:id/margin', async (req, res) => {
  try {
    const marginPercentage = Math.max(0, Math.min(100, Number(req.body.marginPercentage || 0)));
    const user = await User.findByIdAndUpdate(req.params.id, { marginPercentage }, { new: true });
    if (!user) return res.status(404).json({ message: 'User not found' });
    res.json(user);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

router.post('/users/bulk-margin', async (req, res) => {
  try {
    const { userIds, marginPercentage, applyToAll } = req.body;
    const pct = Math.max(0, Math.min(100, Number(marginPercentage ?? 10)));

    let query = {};
    if (!applyToAll) {
      if (!Array.isArray(userIds) || userIds.length === 0) {
        return res.status(400).json({ message: 'No users selected' });
      }
      query = { _id: { $in: userIds } };
    }

    const result = await User.updateMany(query, { $set: { marginPercentage: pct } });
    res.json({
      success: true,
      count: result.modifiedCount || result.matchedCount || 0,
      marginPercentage: pct,
    });
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

router.delete('/users/:id', async (req, res) => {
  try {
    await User.findByIdAndDelete(req.params.id);
    res.json({ success: true, message: 'User deleted' });
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

// =============================================================
// 2. SPORTS CRUD
// =============================================================

router.get('/sports', async (req, res) => {
  try {
    const page = Math.max(1, parseInt(req.query.page) || 1);
    const limit = Math.max(1, parseInt(req.query.limit) || 25);
    const search = (req.query.search || '').trim();
    const status = (req.query.status || '').trim();

    const conditions = [];
    if (search) conditions.push({ sport_name: new RegExp(search, 'i') });
    if (status && status !== 'all') conditions.push({ status: new RegExp(`^${status}$`, 'i') });

    const query = conditions.length > 0 ? { $and: conditions } : {};
    const total = await Sport.countDocuments(query);
    const items = await Sport.find(query).skip((page - 1) * limit).limit(limit).lean();

    res.json({
      items: items.map((s) => ({ ...s, _id: s._id.toString() })),
      meta: { page, limit, total, totalPages: Math.ceil(total / limit) || 1 },
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.post('/sports', async (req, res) => {
  try {
    const sport = new Sport(req.body);
    await sport.save();
    res.status(201).json(sport);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

router.put('/sports/:id', async (req, res) => {
  try {
    const sport = await Sport.findByIdAndUpdate(req.params.id, req.body, { new: true });
    res.json(sport);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

router.delete('/sports/:id', async (req, res) => {
  try {
    await Sport.findByIdAndDelete(req.params.id);
    res.json({ success: true });
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

// =============================================================
// 3. GROUNDS CRUD
// =============================================================

router.get('/grounds', async (req, res) => {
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
        if (ownerDoc.email === 'rajesh.arena@teamup.com') {
          conditions.push({
            ownerId: ownerDoc._id,
            name: { $not: /#\d+/ },
            ground_name: { $not: /#\d+/ },
            $or: [
              { ground_name: /Green Turf Arena/i },
              { name: /Green Turf Arena/i },
              { ground_name: /City Sports Complex/i },
              { name: /City Sports Complex/i },
            ],
          });
        } else {
          conditions.push({ ownerId: ownerDoc._id });
        }
      } else if (ownerId && mongoose.Types.ObjectId.isValid(ownerId)) {
        conditions.push({ ownerId: new mongoose.Types.ObjectId(ownerId) });
      } else {
        conditions.push({ _id: new mongoose.Types.ObjectId() });
      }
    }

    if (search) {
      conditions.push({
        $or: [
          { ground_name: new RegExp(search, 'i') },
          { name: new RegExp(search, 'i') },
          { city: new RegExp(search, 'i') },
          { 'address.city': new RegExp(search, 'i') },
          { area: new RegExp(search, 'i') },
        ],
      });
    }

    if (status && status !== 'all') {
      if (['approved', 'pending', 'rejected'].includes(status.toLowerCase())) {
        conditions.push({ approvalStatus: status.toLowerCase() });
      } else {
        conditions.push({
          $or: [
            { status: new RegExp(`^${status}$`, 'i') },
            { isActive: status.toLowerCase() === 'active' },
          ],
        });
      }
    }

    const query = conditions.length > 0 ? { $and: conditions } : {};
    const total = await Ground.countDocuments(query);
    const items = await Ground.find(query)
      .populate('ownerId', 'name businessName phone email')
      .skip((page - 1) * limit)
      .limit(limit)
      .lean();

    res.json({
      items: items.map((g) => ({ ...g, _id: g._id.toString() })),
      meta: { page, limit, total, totalPages: Math.ceil(total / limit) || 1 },
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.post('/grounds', async (req, res) => {
  try {
    const groundData = { ...req.body };
    if (groundData.ownerId && !mongoose.Types.ObjectId.isValid(groundData.ownerId)) {
      const ownerDoc = await TurfOwner.findOne({
        $or: [
          { email: new RegExp(`^${escapeRegex(groundData.ownerEmail || groundData.ownerId)}$`, 'i') },
          { name: new RegExp(`^${escapeRegex(groundData.ownerId)}$`, 'i') },
        ],
      });
      if (ownerDoc) groundData.ownerId = ownerDoc._id;
      else delete groundData.ownerId;
    }

    if (groundData.coverPhoto) {
      groundData.coverPhoto = photoConfig.saveBase64Image(groundData.coverPhoto, 'turf', 'turf') || groundData.coverPhoto;
    }
    if (Array.isArray(groundData.images)) {
      groundData.images = groundData.images.map((img, i) => photoConfig.saveBase64Image(img, 'turf', `turf-img-${i}`) || img);
    }

    const ground = new Ground(groundData);
    await ground.save();
    const populated = await Ground.findById(ground._id).populate('ownerId', 'name businessName phone email');
    res.status(201).json(populated || ground);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

router.put('/grounds/:id', async (req, res) => {
  try {
    const updateData = { ...req.body };
    if (updateData.coverPhoto) {
      updateData.coverPhoto = photoConfig.saveBase64Image(updateData.coverPhoto, 'turf', `turf-${req.params.id}`) || updateData.coverPhoto;
    }
    if (Array.isArray(updateData.images)) {
      updateData.images = updateData.images.map((img, i) => photoConfig.saveBase64Image(img, 'turf', `turf-${req.params.id}-${i}`) || img);
    }

    const ground = await Ground.findByIdAndUpdate(req.params.id, updateData, { new: true })
      .populate('ownerId', 'name businessName phone email');
    res.json(ground);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

router.patch('/grounds/:id/status', async (req, res) => {
  try {
    const ground = await Ground.findByIdAndUpdate(
      req.params.id,
      { status: req.body.status, isActive: req.body.status === 'Active' },
      { new: true }
    );
    res.json(ground);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

router.patch('/grounds/:id/approval', async (req, res) => {
  try {
    const ground = await Ground.findByIdAndUpdate(
      req.params.id,
      { approvalStatus: req.body.approvalStatus },
      { new: true }
    ).populate('ownerId', 'name businessName phone email');
    res.json(ground);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

router.delete('/grounds/:id', async (req, res) => {
  try {
    await Ground.findByIdAndDelete(req.params.id);
    res.json({ success: true });
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

// =============================================================
// 4. MATCHES CRUD
// =============================================================

router.get('/matches', async (req, res) => {
  try {
    const page = Math.max(1, parseInt(req.query.page) || 1);
    const limit = Math.max(1, parseInt(req.query.limit) || 25);
    const search = (req.query.search || '').trim();
    const status = (req.query.status || '').trim();

    const conditions = [];
    if (search) {
      conditions.push({
        $or: [
          { title: new RegExp(search, 'i') },
          { sport_name: new RegExp(search, 'i') },
          { location: new RegExp(search, 'i') },
        ],
      });
    }
    if (status && status !== 'all') {
      conditions.push({ match_status: new RegExp(`^${status}$`, 'i') });
    }
    const query = conditions.length > 0 ? { $and: conditions } : {};

    const total = await Match.countDocuments(query);
    const matches = await Match.find(query)
      .sort({ created_at: -1, createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit)
      .lean();

    const sportsMap = await createLookupMap(Sport, matches.map((m) => m.sports_id));
    const groundsMap = await createLookupMap(Ground, matches.map((m) => m.ground_id));
    const usersMap = await createLookupMap(User, matches.map((m) => m.created_by));

    const enriched = matches.map((m) => {
      const sportObj = m.sports_id ? sportsMap[m.sports_id.toString()] : null;
      const groundObj = m.ground_id ? groundsMap[m.ground_id.toString()] : null;
      const userObj = m.created_by ? usersMap[m.created_by.toString()] : null;

      return {
        ...m,
        _id: m._id.toString(),
        sports_id: sportObj ? { _id: sportObj._id.toString(), sport_name: sportObj.sport_name } : { sport_name: m.sport_name || '—' },
        ground_id: groundObj ? { _id: groundObj._id.toString(), ground_name: groundObj.ground_name } : { ground_name: m.ground_name || '—' },
        created_by: userObj
          ? { _id: userObj._id.toString(), full_name: userObj.full_name || userObj.fullName || userObj.username, username: userObj.username }
          : { full_name: m.author_name || '—' },
      };
    });

    res.json({
      items: enriched,
      meta: { page, limit, total, totalPages: Math.ceil(total / limit) || 1 },
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.post('/matches', async (req, res) => {
  try {
    const match = new Match(req.body);
    await match.save();
    res.status(201).json(match);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

router.put('/matches/:id', async (req, res) => {
  try {
    const match = await Match.findByIdAndUpdate(req.params.id, req.body, { new: true });
    res.json(match);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

router.delete('/matches/:id', async (req, res) => {
  try {
    await Match.findByIdAndDelete(req.params.id);
    res.json({ success: true });
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

// =============================================================
// 5. COLLEAGUES & ADMIN TEAM
// =============================================================

router.get('/colleagues', async (req, res) => {
  try {
    const page = Math.max(1, parseInt(req.query.page) || 1);
    const limit = Math.max(1, parseInt(req.query.limit) || 25);
    const search = (req.query.search || '').trim();
    const status = (req.query.status || '').trim();

    const conditions = [];
    if (search) {
      conditions.push({
        $or: [
          { full_name: new RegExp(search, 'i') },
          { email: new RegExp(search, 'i') },
          { role: new RegExp(search, 'i') },
          { department: new RegExp(search, 'i') },
          { designation: new RegExp(search, 'i') },
          { username: new RegExp(search, 'i') },
        ],
      });
    }

    if (status && status !== 'all') {
      if (status.toLowerCase() === 'active') {
        conditions.push({ $or: [{ isActive: true }, { status: 'Active' }, { isActive: { $exists: false } }] });
      } else if (status.toLowerCase() === 'inactive') {
        conditions.push({ $or: [{ isActive: false }, { status: 'Inactive' }] });
      }
    }

    const query = conditions.length > 0 ? { $and: conditions } : {};
    const total = await Admin.countDocuments(query);
    const items = await Admin.find(query)
      .select('-password')
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit)
      .lean();

    res.json({
      items: items.map((a) => ({ ...a, _id: a._id.toString() })),
      meta: { page, limit, total, totalPages: Math.ceil(total / limit) || 1 },
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.post('/colleagues', async (req, res) => {
  try {
    const { full_name, email, password, role, designation, department, mobile, profile_photo } = req.body;
    if (!email || !password) {
      return res.status(400).json({ message: 'Email and password are required.' });
    }
    const cleanEmail = email.trim().toLowerCase();
    if (await Admin.findOne({ email: cleanEmail })) {
      return res.status(400).json({ message: 'A colleague with this email already exists.' });
    }

    const colleague = new Admin({
      full_name: full_name || 'Admin Colleague',
      username: cleanEmail.split('@')[0],
      email: cleanEmail,
      password: await bcrypt.hash(password, 10),
      role: role || 'Administrator',
      designation: designation || 'Platform Manager',
      department: department || 'Operations',
      mobile: mobile || '',
      profile_photo: profile_photo || '',
      status: 'Active',
    });

    await colleague.save();
    res.status(201).json(sanitizeAdmin(colleague.toObject()));
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

router.put('/colleagues/:id', async (req, res) => {
  try {
    const updateData = { ...req.body };
    if (updateData.password) updateData.password = await bcrypt.hash(updateData.password, 10);
    else delete updateData.password;

    const colleague = await Admin.findByIdAndUpdate(req.params.id, { $set: updateData }, { new: true }).select('-password');
    if (!colleague) return res.status(404).json({ message: 'Colleague not found' });
    res.json(colleague);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

router.patch('/colleagues/:id/status', async (req, res) => {
  try {
    const colleague = await Admin.findByIdAndUpdate(req.params.id, { status: req.body.status }, { new: true }).select('-password');
    if (!colleague) return res.status(404).json({ message: 'Colleague not found' });
    res.json(colleague);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

router.delete('/colleagues/:id', async (req, res) => {
  try {
    if ((await Admin.countDocuments()) <= 1) {
      return res.status(400).json({ message: 'Cannot remove the last administrator account.' });
    }
    const deleted = await Admin.findByIdAndDelete(req.params.id);
    if (!deleted) return res.status(404).json({ message: 'Colleague not found' });
    res.json({ success: true, message: 'Colleague removed successfully' });
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

module.exports = router;
