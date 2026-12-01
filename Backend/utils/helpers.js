const mongoose = require('mongoose');
const { TurfOwner, Ground, TurfReview } = require('../config/models');

/**
 * Escapes regex special characters from user input.
 */
function escapeRegex(str) {
  return String(str || '').replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

/**
 * Resolves a TurfOwner document from either ownerId (ObjectId, email, or name) or ownerEmail.
 */
async function resolveTurfOwner(ownerId, ownerEmail) {
  let ownerDoc = null;
  if (ownerId && mongoose.Types.ObjectId.isValid(ownerId)) {
    ownerDoc = await TurfOwner.findById(ownerId);
  }
  if (!ownerDoc && ownerEmail) {
    ownerDoc = await TurfOwner.findOne({ email: new RegExp(`^${escapeRegex(ownerEmail)}$`, 'i') });
  }
  if (!ownerDoc && ownerId) {
    ownerDoc = await TurfOwner.findOne({
      $or: [
        { email: new RegExp(`^${escapeRegex(ownerId)}$`, 'i') },
        { name: new RegExp(`^${escapeRegex(ownerId)}$`, 'i') },
      ],
    });
  }
  return ownerDoc;
}

/**
 * Recalculates average rating and review count on a Ground document.
 */
async function updateGroundRatings(turfId) {
  try {
    const reviews = await TurfReview.find({ turfId });
    const reviewCount = reviews.length;
    const avgRating = reviewCount > 0
      ? Math.round((reviews.reduce((sum, r) => sum + (r.rating || 0), 0) / reviewCount) * 10) / 10
      : 0;
    await Ground.findByIdAndUpdate(turfId, { avgRating, reviewCount });
  } catch (e) {
    console.error('Failed to sync ground rating:', e.message);
  }
}

/**
 * Formats a User Mongoose doc/object into a consistent, password-free payload.
 */
function formatSafeUser(user) {
  return {
    _id: user._id.toString(),
    user_id: user._id.toString(),
    id: user._id.toString(),
    username: user.username,
    email: user.email,
    fullName: user.fullName || user.full_name || user.username,
    full_name: user.full_name || user.fullName || user.username,
    mobile: user.mobile || '',
    city: user.city || '',
    area: user.area || '',
    gender: user.gender || '',
    photo: user.profile_photo || user.photo || null,
    profile_photo: user.profile_photo || user.photo || null,
    status: user.status || 'Active',
  };
}

/**
 * Formats a TurfOwner Mongoose doc/object into a consistent, password-free payload.
 */
function formatSafeOwner(owner, includeBank = false) {
  const payload = {
    _id: owner._id.toString(),
    id: owner._id.toString(),
    user_id: owner._id.toString(),
    name: owner.name,
    fullName: owner.name,
    full_name: owner.name,
    username: owner.email.split('@')[0],
    email: owner.email,
    phone: owner.phone,
    mobile: owner.phone,
    businessName: owner.businessName,
    businessAddress: owner.businessAddress,
    gstNumber: owner.gstNumber,
    role: 'turf_owner',
    kycStatus: owner.kycStatus || 'verified',
    status: owner.isActive !== false ? 'Active' : 'Inactive',
    isActive: owner.isActive !== false,
  };
  if (includeBank) {
    payload.bankDetails = owner.bankDetails || {};
  }
  return payload;
}

module.exports = {
  escapeRegex,
  resolveTurfOwner,
  updateGroundRatings,
  formatSafeUser,
  formatSafeOwner,
};
