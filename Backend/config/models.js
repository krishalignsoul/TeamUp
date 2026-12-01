const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const fs = require('fs');
const path = require('path');
const { photoConfig } = require('./photoStorage');

const modelsDir = path.join(__dirname, '..', 'models');
const models = {};

function resolveJsonType(val) {
  if (typeof val === 'string') {
    switch (val) {
      case 'String': return String;
      case 'Number': return Number;
      case 'Boolean': return Boolean;
      case 'Date': return Date;
      case 'ObjectId': return mongoose.Schema.Types.ObjectId;
      case 'Mixed': return mongoose.Schema.Types.Mixed;
      default: return String;
    }
  }
  return val;
}

function parseJsonField(fieldDef) {
  if (Array.isArray(fieldDef)) {
    if (fieldDef.length === 0) return [];
    const item = fieldDef[0];
    if (typeof item === 'string') return [resolveJsonType(item)];
    if (typeof item === 'object') return [parseJsonField(item)];
    return [];
  }
  if (fieldDef && typeof fieldDef === 'object') {
    if (fieldDef.type !== undefined) {
      return { ...fieldDef, type: resolveJsonType(fieldDef.type) };
    }
    const nested = {};
    for (const [k, v] of Object.entries(fieldDef)) {
      nested[k] = parseJsonField(v);
    }
    return nested;
  }
  return resolveJsonType(fieldDef);
}

function attachModelHooks(modelName, schema) {
  if (modelName === 'Ground') {
    schema.pre('validate', function (next) {
      if (this.name && !this.ground_name) this.ground_name = this.name;
      if (this.ground_name && !this.name) this.name = this.ground_name;
      if (this.city && (!this.address || !this.address.city)) {
        this.address = this.address || {};
        this.address.city = this.city;
      } else if (this.address?.city && !this.city) {
        this.city = this.address.city;
      }
      if (this.area && (!this.address || !this.address.area)) {
        this.address = this.address || {};
        this.address.area = this.area;
      } else if (this.address?.area && !this.area) {
        this.area = this.address.area;
      }
      if (this.isActive !== undefined) {
        this.status = this.isActive ? 'Active' : 'Inactive';
      } else if (this.status) {
        this.isActive = this.status === 'Active';
      }
      if (this.coverPhoto && typeof this.coverPhoto === 'string' && this.coverPhoto.startsWith('data:image')) {
        this.coverPhoto = photoConfig.saveBase64Image(this.coverPhoto, 'turf', 'ground') || this.coverPhoto;
      }
      if (Array.isArray(this.images)) {
        this.images = this.images.map((img, i) => {
          if (img && typeof img === 'string' && img.startsWith('data:image')) {
            return photoConfig.saveBase64Image(img, 'turf', `ground-${i}`) || img;
          }
          return img;
        });
      }
      if (typeof next === 'function') next();
    });
  } else if (modelName === 'User') {
    schema.pre('validate', function (next) {
      if (this.full_name && !this.fullName) this.fullName = this.full_name;
      if (this.fullName && !this.full_name) this.full_name = this.fullName;
      if (this.photo && !this.profile_photo) this.profile_photo = this.photo;
      if (this.profile_photo && !this.photo) this.photo = this.profile_photo;
      if (this.photo && typeof this.photo === 'string' && this.photo.startsWith('data:image')) {
        this.photo = photoConfig.saveBase64Image(this.photo, 'user', 'user') || this.photo;
        this.profile_photo = this.photo;
      }
      if (this.profile_photo && typeof this.profile_photo === 'string' && this.profile_photo.startsWith('data:image')) {
        this.profile_photo = photoConfig.saveBase64Image(this.profile_photo, 'user', 'user') || this.profile_photo;
        this.photo = this.profile_photo;
      }
      if (typeof next === 'function') next();
    });
  } else if (modelName === 'Rating') {
    schema.pre('validate', function (next) {
      if (this.feedback && !this.review) this.review = this.feedback;
      if (this.review && !this.feedback) this.feedback = this.review;
      if (this.userId && !this.user_id) this.user_id = this.userId;
      if (this.user_id && !this.userId && mongoose.Types.ObjectId.isValid(this.user_id)) {
        this.userId = this.user_id;
      }
      if (typeof next === 'function') next();
    });
  } else if (modelName === 'TurfReview') {
    schema.pre('validate', function (next) {
      if (this.comment && !this.review) this.review = this.comment;
      if (this.review && !this.comment) this.comment = this.review;
      if (typeof next === 'function') next();
    });
  } else if (modelName === 'Match') {
    schema.pre('validate', function (next) {
      if (this.content && !this.description) this.description = this.content;
      if (this.description && !this.content) this.content = this.description;
      if (this.photo && !this.image_url) this.image_url = this.photo;
      if (this.image_url && !this.photo) this.photo = this.image_url;
      if (typeof next === 'function') next();
    });
  } else if (modelName === 'TurfOwner') {
    schema.pre('save', async function (next) {
      if (this.isModified('password') && this.password && !this.password.startsWith('$2a$') && !this.password.startsWith('$2b$')) {
        this.password = await bcrypt.hash(this.password, 10);
      }
      if (typeof next === 'function') next();
    });
  } else if (modelName === 'Offer') {
    schema.pre('validate', function (next) {
      if (this.code && typeof this.code === 'string') {
        this.code = this.code.trim().toUpperCase();
      }
      if (typeof next === 'function') next();
    });
  }
}

fs.readdirSync(modelsDir)
  .filter((f) => f.endsWith('.json'))
  .forEach((file) => {
    const modelName = path.basename(file, '.json');
    const tableDef = JSON.parse(fs.readFileSync(path.join(modelsDir, file), 'utf8'));

    const schemaFields = {};
    for (const [fieldName, fieldDef] of Object.entries(tableDef.fields || {})) {
      schemaFields[fieldName] = parseJsonField(fieldDef);
    }

    const schema = new mongoose.Schema(schemaFields, {
      collection: tableDef.collection || modelName.toLowerCase() + 's',
      timestamps: tableDef.timestamps !== false,
      strict: false,
    });

    if (Array.isArray(tableDef.indexes)) {
      for (const idx of tableDef.indexes) {
        if (idx.fields) schema.index(idx.fields, idx.options || {});
      }
    }

    attachModelHooks(modelName, schema);
    models[modelName] = mongoose.models[modelName] || mongoose.model(modelName, schema);
  });

module.exports = models;
