const Doctor = require('../models/Doctor');
const Patient = require('../models/Patient');
const User = require('../models/User');
const crud = require('./crudController');
const { PASSWORD_REGEX, PASSWORD_MESSAGE } = require('../utils/validators');
const { setFlash } = require('../middleware/flash');
const { logAudit } = require('../utils/audit');

const d = crud(
  Doctor, 'Doctor', ['patients', 'supervisor'], ['patients'],
  async () => ({ doctors: await Doctor.find().sort('lname') })
);

const supervisorMustExist = async (req, res, next) => {
  try {
    const supervisorId = req.body.supervisor;
    if (supervisorId) {
      if (!(await Doctor.exists({ _id: supervisorId }))) {
        return next({ status: 404, message: 'Supervisor not found' });
      }
      let current = String(supervisorId);
      for (let i = 0; current && i < 100; i++) {
        if (req.params.id && current === req.params.id) {
          return next({ status: 400, message: 'A doctor cannot supervise himself (directly or indirectly)' });
        }
        const boss = await Doctor.findById(current).select('supervisor');
        current = boss && boss.supervisor ? String(boss.supervisor) : null;
      }
    }
    next();
  } catch (err) { next(err); }
};


const create = async (req, res, next) => {
  const back = (msg) => { setFlash(res, 'error', msg); return res.redirect('/doctors/new'); };
  try {
    const { fname = '', lname = '', specialty = '', yearsOfExperience = '', supervisor = '', email = '', password = '' } = req.body;
    if (!email.trim() || !password) return back('Email and a temporary password are required so the doctor can log in.');
    if (!PASSWORD_REGEX.test(password)) return back(PASSWORD_MESSAGE);
    const cleanEmail = email.trim().toLowerCase();
    if (await User.exists({ email: cleanEmail })) return back('That email is already registered.');

    const doctor = new Doctor({
      fname, lname, specialty,
      yearsOfExperience: String(yearsOfExperience).trim() === '' ? undefined : Number(yearsOfExperience),
      supervisor: supervisor || null,
    });
    await doctor.validate();
    const user = new User({ name: `${fname.trim()} ${lname.trim()}`, email: cleanEmail, password, role: 'doctor', doctor: doctor._id });
    await user.validate();

    await doctor.save();
    try {
      await user.save();
    } catch (err) {
      await Doctor.findByIdAndDelete(doctor._id); // no half-created doctors
      throw err;
    }
    await logAudit('Doctor', doctor._id, 'CREATE', { email: cleanEmail, role: 'doctor' });
    setFlash(res, 'success', `Dr. ${doctor.fname} ${doctor.lname} added. They can log in as ${cleanEmail}.`);
    res.redirect('/doctors');
  } catch (err) {
    if (err.name === 'ValidationError') return back(Object.values(err.errors)[0].message);
    if (err.code === 11000) return back('That email is already registered.');
    next(err);
  }
};

const remove = async (req, res, next) => {
  try {

    await Patient.updateMany({ doctors: req.params.id }, { $pull: { doctors: req.params.id } });
    await Doctor.updateMany({ supervisor: req.params.id }, { $set: { supervisor: null } });
    await User.updateMany({ doctor: req.params.id }, { $set: { doctor: null } });
    return d.remove(req, res, next);
  } catch (err) { next(err); }
};

module.exports = { ...d, create, remove, beforeSave: [supervisorMustExist] };
