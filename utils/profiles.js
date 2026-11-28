
const Doctor = require('../models/Doctor');
const Patient = require('../models/Patient');

const PLACEHOLDER_SPECIALTY = 'Not set yet';
const PLACEHOLDER_GENDER = 'Not specified';

function splitName(full = '') {
  const parts = full.trim().split(/\s+/).filter(Boolean);
  const fname = parts.shift() || 'Unnamed';
  return { fname, lname: parts.join(' ') || '-' };
}


async function ensureDoctorProfile(user, data = {}) {
  if (user.doctor && (await Doctor.exists({ _id: user.doctor }))) return user.doctor;
  const { fname, lname } = splitName(user.name);
  const doctor = await Doctor.create({
    fname,
    lname,
    specialty: (data.specialty || '').trim() || PLACEHOLDER_SPECIALTY,
    yearsOfExperience: Number.isFinite(Number(data.yearsOfExperience)) && data.yearsOfExperience !== ''
      ? Number(data.yearsOfExperience)
      : 0,
  });
  user.doctor = doctor._id;
  await user.save();
  return doctor._id;
}


async function ensurePatientProfile(user, data = {}) {
  if (user.patient && (await Patient.exists({ _id: user.patient }))) return user.patient;
  const { fname, lname } = splitName(user.name);
  const patient = await Patient.create({
    fname,
    lname,
    age: Number.isFinite(Number(data.age)) && data.age !== '' ? Number(data.age) : 0,
    gender: (data.gender || '').trim() || PLACEHOLDER_GENDER,
    medicalHistory: data.medicalHistory || '',
  });
  user.patient = patient._id;
  await user.save();
  return patient._id;
}


async function syncProfileForRole(user, data = {}) {
  if (user.role === 'doctor') await ensureDoctorProfile(user, data);
  if (user.role === 'patient') await ensurePatientProfile(user, data);
}

module.exports = {
  PLACEHOLDER_SPECIALTY,
  PLACEHOLDER_GENDER,
  splitName,
  ensureDoctorProfile,
  ensurePatientProfile,
  syncProfileForRole,
};
