const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const ROLES = ['admin', 'doctor', 'pharmacist', 'patient'];

const UserSchema = new mongoose.Schema({
  name: { type: String, required: [true, 'Name is required'], trim: true },
  email: {
    type: String,
    required: [true, 'Email is required'],
    unique: true,
    trim: true,
    lowercase: true,
    match: [/^\S+@\S+\.\S+$/, 'Invalid email address'],
  },

  password: { type: String, required: [true, 'Password is required'] },
  role: { type: String, enum: ROLES, default: 'patient' },
  isActive: { type: Boolean, default: true },

  doctor: { type: mongoose.Schema.Types.ObjectId, ref: 'Doctor', default: null },
  patient: { type: mongoose.Schema.Types.ObjectId, ref: 'Patient', default: null },
});


UserSchema.pre('save', async function () {
  if (!this.isModified('password')) return;
  this.password = await bcrypt.hash(this.password, 10);
});

UserSchema.methods.comparePassword = function (plain) {
  return bcrypt.compare(plain, this.password);
};

module.exports = mongoose.model('User', UserSchema);
module.exports.ROLES = ROLES;
