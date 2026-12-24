const crypto = require('crypto');
const jwt = require('jsonwebtoken');
const env = require('../config/env');
const supabase = require('../config/supabase');
const { HttpError, asyncHandler } = require('../utils/errors');

const safeEqual = (a, b) => {
  if (!a || !b) return false;
  const A = Buffer.from(String(a));
  const B = Buffer.from(String(b));
  return A.length > 0 && A.length === B.length && crypto.timingSafeEqual(A, B);
};

// ESP32 -> backend: shared secret in the `x-device-key` header
// Trusted scripts may use the optional admin key; browser simulation uses a signed-in session.
const requireDevice = (req, res, next) => {
  const deviceKey = req.get('x-device-key');
  const adminKey = req.get('x-api-key');

  if (safeEqual(deviceKey, env.DEVICE_API_KEY) || (env.ADMIN_API_KEY && safeEqual(adminKey, env.ADMIN_API_KEY))) {
    return next();
  }

  // The browser-based RFID simulator uses the signed-in user's app session.
  const token = (req.get('authorization') || '').replace(/^Bearer\s+/i, '');
  if (token) {
    try {
      const user = jwt.verify(token, env.JWT_SECRET);
      if (user?.id && ['admin', 'staff'].includes(user.role)) {
        req.user = user;
        return next();
      }
    } catch (_) {
      // Fall through to the standard unauthorized response.
    }
  }

  next(new HttpError(401, 'Invalid or missing device key or user session'));
};

// Dashboard / staff authentication:
// Optional trusted-script admin key or a valid Supabase access token.
const requireStaff = asyncHandler(async (req, res, next) => {
  const adminKey = req.get('x-api-key');
  if (env.ADMIN_API_KEY && safeEqual(adminKey, env.ADMIN_API_KEY)) {
    req.user = { id: 'admin-key', role: 'admin' };
    return next();
  }

  const token = (req.get('authorization') || '').replace(/^Bearer\s+/i, '');
  if (token && supabase) {
    const { data, error } = await supabase.auth.getUser(token);
    if (!error && data?.user) {
      req.user = data.user;
      return next();
    }
  }

  throw new HttpError(401, 'Missing or invalid staff credentials');
});

module.exports = { requireDevice, requireStaff };
