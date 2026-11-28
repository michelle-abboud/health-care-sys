const User = require('../models/User');
const { ROLES } = require('../models/User');
const { PASSWORD_REGEX, PASSWORD_MESSAGE } = require('../utils/validators');
const { syncProfileForRole } = require('../utils/profiles');
const { setFlash } = require('../middleware/flash');
const { logAudit } = require('../utils/audit');

const activeAdmins = () => User.countDocuments({ role: 'admin', isActive: true });

exports.list = async (req, res, next) => {
  try {
    const users = await User.find().sort('name');
    res.render('users/index', { users, roles: ROLES, title: 'Accounts' });
  } catch (err) { next(err); }
};

exports.create = async (req, res, next) => {
  try {
    const { name = '', email = '', password = '', role = '' } = req.body;
    const back = (msg) => { setFlash(res, 'error', msg); return res.redirect('/users'); };

    if (!name.trim() || !email.trim()) return back('Name and email are required.');
    if (!ROLES.includes(role)) return back('Invalid role.');
    if (!PASSWORD_REGEX.test(password)) return back(PASSWORD_MESSAGE);
    if (await User.exists({ email: email.trim().toLowerCase() })) return back('That email is already registered.');

    const user = await User.create({ name, email, password, role });
    try {
      await syncProfileForRole(user, req.body); // specialty / yearsOfExperience / age / gender when given
    } catch (err) {
      await User.findByIdAndDelete(user._id); // keep account and record in step: no half-created users
      if (err.name === 'ValidationError') return back(Object.values(err.errors)[0].message);
      throw err;
    }
    await logAudit('User', user._id, 'CREATE', { email: user.email, role });
    setFlash(res, 'success', `Account created for ${user.email} (${role}).`);
    res.redirect('/users');
  } catch (err) { next(err); }
};

exports.updateRole = async (req, res, next) => {
  try {
    const { role } = req.body;
    if (!ROLES.includes(role)) return next({ status: 400, message: 'Invalid role' });

    const user = await User.findById(req.params.id);
    if (!user) return next({ status: 404, message: 'User not found' });

    const isSelf = String(user._id) === String(req.user._id);
    if (user.role === 'admin' && role !== 'admin' && (await activeAdmins()) <= 1) {
      setFlash(res, 'error', 'There must always be at least one active admin.');
      return res.redirect('/users');
    }

    user.role = role;
    await user.save();
    await syncProfileForRole(user);
    await logAudit('User', user._id, 'UPDATE_ROLE', { role });

    if (isSelf && role !== 'admin') {
      setFlash(res, 'success', `You are now a ${role}. Admin pages are no longer available to you.`);
      return res.redirect('/dashboard');
    }
    setFlash(res, 'success', `${user.email} is now ${role}.`);
    res.redirect('/users');
  } catch (err) { next(err); }
};

exports.toggleActive = async (req, res, next) => {
  try {
    if (req.params.id === String(req.user._id)) {
      setFlash(res, 'error', 'You cannot deactivate your own account.');
      return res.redirect('/users');
    }
    const user = await User.findById(req.params.id);
    if (!user) return next({ status: 404, message: 'User not found' });
    if (user.isActive && user.role === 'admin' && (await activeAdmins()) <= 1) {
      setFlash(res, 'error', 'There must always be at least one active admin.');
      return res.redirect('/users');
    }
    user.isActive = !user.isActive;
    await user.save();
    await logAudit('User', user._id, user.isActive ? 'ACTIVATE' : 'DEACTIVATE', {});
    setFlash(res, 'success', `${user.email} ${user.isActive ? 'activated' : 'deactivated'}.`);
    res.redirect('/users');
  } catch (err) { next(err); }
};
