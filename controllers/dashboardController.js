const Doctor = require('../models/Doctor');
const Patient = require('../models/Patient');
const Drug = require('../models/Drug');
const Company = require('../models/Company');
const Pharmacy = require('../models/Pharmacy');
const User = require('../models/User');
const { AuditLog } = require('../utils/audit');
const { hasPermission } = require('../config/permissions');
const { PLACEHOLDER_SPECIALTY, PLACEHOLDER_GENDER } = require('../utils/profiles');


const ENTITIES = [
  { key: 'doctors', label: 'Doctors', model: Doctor, tone: 'teal', name: (d) => `Dr. ${d.fname} ${d.lname}` },
  { key: 'patients', label: 'Patients', model: Patient, tone: 'sky', name: (p) => `${p.fname} ${p.lname}` },
  { key: 'drugs', label: 'Drugs', model: Drug, tone: 'amber', name: (d) => d.name },
  { key: 'companies', label: 'Companies', model: Company, tone: 'sage', name: (c) => c.name },
  { key: 'pharmacies', label: 'Pharmacies', model: Pharmacy, tone: 'rose', name: (p) => p.name },
];

exports.show = async (req, res, next) => {
  try {
    const { role } = req.user;
    if (role === 'patient') return res.redirect('/my-care'); 
    if (role === 'pharmacist') return res.redirect('/drugs'); 

    const filterFor = (key) => {
      if (key === 'patients' && role === 'doctor') {
        return req.user.doctor ? { doctors: req.user.doctor } : { _id: { $in: [] } };
      }
      return {};
    };

    const visible = ENTITIES.filter((e) => hasPermission(role, e.key, 'read') && !(e.key === 'patients' && role === 'patient'));
    const drawers = await Promise.all(visible.map(async (e) => {
      const filter = filterFor(e.key);
      const [count, latest] = await Promise.all([
        e.model.countDocuments(filter),
        e.model.find(filter).sort({ _id: -1 }).limit(3),
      ]);
      return { key: e.key, label: e.label, tone: e.tone, count, latest: latest.map(e.name) };
    }));

    const data = { drawers, title: 'Dashboard', activity: [], accounts: null, careList: [], notices: [], pharmacy: null };

    if (role === 'admin') {
      data.accounts = await User.countDocuments();
      data.activity = await AuditLog.find().sort({ at: -1 }).limit(8).lean();
    }

    if (role === 'doctor' && req.user.doctor) {
      const doctor = await Doctor.findById(req.user.doctor).populate('patients', 'fname lname age');
      if (doctor) {
        data.careList = doctor.patients.slice(0, 6).map((p) => ({ href: `/patients/${p._id}`, name: `${p.fname} ${p.lname}`, meta: `${p.age} years` }));
        if (doctor.specialty === PLACEHOLDER_SPECIALTY) {
          data.notices.push({ text: 'Your specialty is not set yet.', href: `/doctors/${doctor._id}/edit`, action: 'Complete your profile' });
        }
      }
    }

    if (role === 'patient' && req.user.patient) {
      const patient = await Patient.findById(req.user.patient).populate('doctors', 'fname lname specialty');
      if (patient) {
        data.careList = patient.doctors.slice(0, 6).map((d) => ({ href: `/doctors/${d._id}`, name: `Dr. ${d.fname} ${d.lname}`, meta: d.specialty }));
        if (patient.age === 0 || patient.gender === PLACEHOLDER_GENDER) {
          data.notices.push({ text: 'Your age or gender is not filled in yet.', href: `/patients/${patient._id}/edit`, action: 'Complete your profile' });
        }
      }
    }

    if (role === 'pharmacist' || role === 'admin') {
      const [noCompany, unstocked] = await Promise.all([
        Drug.countDocuments({ company: null }),
        Drug.countDocuments({ $or: [{ pharmacies: { $exists: false } }, { pharmacies: { $size: 0 } }] }),
      ]);
      data.pharmacy = { noCompany, unstocked };
    }

    res.render('dashboard', data);
  } catch (err) { next(err); }
};
