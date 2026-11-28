const jwt = require('jsonwebtoken');
const User = require('../models/User');
const { hasPermission } = require('../config/permissions');
const { setFlash } = require('./flash');


async function attachUser(req, res, next) {
  req.user = null;
  try {
    const token = req.cookies && req.cookies.token;
    if (token) {
      const payload = jwt.verify(token, process.env.JWT_SECRET);
      const user = await User.findById(payload.id).select('-password');
      if (user && user.isActive) req.user = user;
    }
  } catch (err) {
  }
  res.locals.user = req.user;
  res.locals.can = (entity, action) => (req.user ? hasPermission(req.user.role, entity, action) : false);
  next();
}

function authenticate(req, res, next) {
  if (req.user) return next();
  setFlash(res, 'error', 'Please log in to continue.');
  res.redirect('/login');
}

function authorize(...roles) {
  return (req, res, next) => {
    if (req.user && roles.includes(req.user.role)) return next();
    next({ status: 403, message: 'You do not have permission to access this page.' });
  };
}

function can(entity, action) {
  return (req, res, next) => {
    if (req.user && hasPermission(req.user.role, entity, action)) return next();
    next({ status: 403, message: 'You do not have permission to access this page.' });
  };
}

module.exports = { attachUser, authenticate, authorize, can };
