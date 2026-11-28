const Doctor = require('../models/Doctor');
const Patient = require('../models/Patient');
const User = require('../models/User');
const crud = require('./crudController');

const p = crud(Patient, 'Patient', ['doctors'], ['doctors'], null, {
  baseFilter: (req) => {
    if (req.user.role !== 'doctor') return {};
    return req.user.doctor ? { doctors: req.user.doctor } : { _id: { $in: [] } };
  },

  afterCreate: async (req, patient) => {
    if (req.user.role === 'doctor' && req.user.doctor) {
      await Promise.all([
        Patient.findByIdAndUpdate(patient._id, { $addToSet: { doctors: req.user.doctor } }),
        Doctor.findByIdAndUpdate(req.user.doctor, { $addToSet: { patients: patient._id } }),
      ]);
    }
  },
});

const remove = async (req, res, next) => {
  try {
    await Doctor.updateMany({ patients: req.params.id }, { $pull: { patients: req.params.id } });
    await User.updateMany({ patient: req.params.id }, { $set: { patient: null } });
    return p.remove(req, res, next);
  } catch (err) { next(err); }
};

module.exports = { ...p, remove, beforeSave: [] };
