const express = require('express');
const fs = require('fs');
const path = require('path');

const ROOT_DIR = path.resolve(__dirname, '..');
const PHOTO_PATHS_FILE = path.join(ROOT_DIR, 'photoPaths.json');

const DEFAULT_PHOTO_PATHS = {
  turf_ground: 'public/photo/Turf/ground',
  turf_turfowner: 'public/photo/Turf/turfowner',
  turf_tournament: 'public/photo/Turf/tournament',
  user_photo: 'public/photo/User/photo',
  user_post: 'public/photo/User/post',
  admin_photo: 'public/photo/Admin/photo',
};

const photoPaths = fs.existsSync(PHOTO_PATHS_FILE)
  ? JSON.parse(fs.readFileSync(PHOTO_PATHS_FILE, 'utf8'))
  : DEFAULT_PHOTO_PATHS;

// Ensure all upload directories exist on startup
Object.values(DEFAULT_PHOTO_PATHS).forEach((relPath) => {
  const dir = path.join(ROOT_DIR, relPath);
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
});

const CATEGORY_MAP = {
  ground: 'public/photo/Turf/ground',
  turf: 'public/photo/Turf/ground',
  turf_ground: 'public/photo/Turf/ground',
  turfowner: 'public/photo/Turf/turfowner',
  turf_owner: 'public/photo/Turf/turfowner',
  turf_turfowner: 'public/photo/Turf/turfowner',
  tournament: 'public/photo/Turf/tournament',
  turf_tournament: 'public/photo/Turf/tournament',
  user: 'public/photo/User/photo',
  user_photo: 'public/photo/User/photo',
  userphoto: 'public/photo/User/photo',
  userpost: 'public/photo/User/post',
  post: 'public/photo/User/post',
  user_post: 'public/photo/User/post',
  admin: 'public/photo/Admin/photo',
  admin_photo: 'public/photo/Admin/photo',
  adminphoto: 'public/photo/Admin/photo',
};

const photoConfig = {
  photoPaths,

  saveBase64Image(base64String, category, prefix = 'img') {
    if (!base64String || typeof base64String !== 'string') return null;
    if (!base64String.startsWith('data:image')) return base64String;

    try {
      const matches = base64String.match(/^data:image\/([a-zA-Z0-9+]+);base64,(.+)$/);
      const ext = matches ? (matches[1] === 'jpeg' ? 'jpg' : matches[1]) : 'jpg';
      const data = matches ? matches[2] : base64String;
      const fileName = `${prefix}-${Date.now()}-${Math.round(Math.random() * 1e6)}.${ext}`;

      const key = String(category || '').toLowerCase().trim();
      const relPath = CATEGORY_MAP[key] || photoPaths[category] || 'public/photo/Turf/ground';

      const targetDir = path.join(ROOT_DIR, relPath);
      if (!fs.existsSync(targetDir)) fs.mkdirSync(targetDir, { recursive: true });

      fs.writeFileSync(path.join(targetDir, fileName), Buffer.from(data, 'base64'));

      const urlPrefix = '/' + relPath.replace(/^public\//, '').replace(/^\/?/, '');
      return `${urlPrefix}/${fileName}`;
    } catch (err) {
      console.error(`Error saving photo for ${category}:`, err);
      return null;
    }
  },
};

/**
 * Mounts static photo routes and a clean SVG placeholder fallback under /photo.
 */
function setupPhotoMiddleware(app) {
  app.use('/photo', express.static(path.join(ROOT_DIR, 'public', 'photo')));

  // Legacy static aliases
  app.use('/photo/user', express.static(path.join(ROOT_DIR, 'public', 'photo', 'User', 'photo')));
  app.use('/photo/admin', express.static(path.join(ROOT_DIR, 'public', 'photo', 'Admin', 'photo')));
  app.use('/photo/userpost', express.static(path.join(ROOT_DIR, 'public', 'photo', 'User', 'post')));
  app.use('/photo/ground', express.static(path.join(ROOT_DIR, 'public', 'photo', 'Turf', 'ground')));
  app.use('/photo/turf', express.static(path.join(ROOT_DIR, 'public', 'photo', 'Turf', 'ground')));

  // Clean SVG placeholder fallback for missing assets
  app.use('/photo', (req, res) => {
    const requested = (req.path || '').toLowerCase();
    const isTurf = requested.includes('ground') || requested.includes('turf');
    const isTournament = requested.includes('tournament');
    const isAdmin = requested.includes('admin');
    const isOwner = requested.includes('owner');

    const title = isTournament ? 'Tournament' : isTurf ? 'Sports Arena' : isAdmin ? 'Admin' : isOwner ? 'Turf Owner' : 'Player';
    const color = isTournament ? '#f59e0b' : isTurf ? '#3ca370' : isAdmin ? '#818cf8' : isOwner ? '#38bdf8' : '#34d399';
    const icon = isTournament ? '🏆' : isTurf ? '🏟️' : isAdmin ? '🛡️' : isOwner ? '🏢' : '👤';

    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="600" height="400" viewBox="0 0 600 400">
      <rect width="600" height="400" fill="#0f172a"/>
      <rect x="20" y="20" width="560" height="360" rx="20" fill="#1e293b" stroke="${color}" stroke-width="2" stroke-dasharray="6,6"/>
      <text x="50%" y="42%" text-anchor="middle" font-size="64" font-family="-apple-system, BlinkMacSystemFont, Segoe UI, Roboto">${icon}</text>
      <text x="50%" y="60%" text-anchor="middle" fill="#f8fafc" font-size="22" font-family="-apple-system, BlinkMacSystemFont, Segoe UI, Roboto" font-weight="bold">${title}</text>
      <text x="50%" y="70%" text-anchor="middle" fill="#94a3b8" font-size="13" font-family="-apple-system, BlinkMacSystemFont, Segoe UI, Roboto">TeamUp Verified Asset</text>
    </svg>`;

    res.setHeader('Content-Type', 'image/svg+xml');
    res.setHeader('Cache-Control', 'public, max-age=3600');
    res.send(svg);
  });
}

module.exports = { photoConfig, setupPhotoMiddleware, ROOT_DIR };
