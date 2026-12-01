const jwt = require('jsonwebtoken');
const mongoose = require('mongoose');
const { Admin } = require('../config/models');

const JWT_SECRET = process.env.JWT_SECRET || 'teamup_admin_secret_key_2026_jwt';

const getAdminFromReq = async (req) => {
  const token = req.cookies?.admin_token || req.headers?.authorization?.replace(/^Bearer\s+/, '');
  if (!token) return null;
  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    if (!decoded || !decoded.id) return null;
    return await Admin.findById(decoded.id).lean();
  } catch {
    return null;
  }
};

const sanitizeAdmin = (admin) => {
  if (!admin) return null;
  const { password, ...safe } = admin;
  safe._id = safe._id.toString();
  return safe;
};

const createLookupMap = async (Model, ids) => {
  const validIds = (ids || []).filter((id) => id && mongoose.Types.ObjectId.isValid(id.toString()));
  if (validIds.length === 0) return {};
  const docs = await Model.find({ _id: { $in: validIds } }).lean();
  const map = {};
  docs.forEach((doc) => {
    map[doc._id.toString()] = doc;
  });
  return map;
};

module.exports = {
  JWT_SECRET,
  getAdminFromReq,
  sanitizeAdmin,
  createLookupMap,
};
