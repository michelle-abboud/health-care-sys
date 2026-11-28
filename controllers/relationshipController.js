const Doctor = require('../models/Doctor');
const Patient = require('../models/Patient');
const Company = require('../models/Company');
const Drug = require('../models/Drug');
const Pharmacy = require('../models/Pharmacy');
const linkHandler = require('./linkController');
const { logAudit } = require('../utils/audit');
const { setFlash } = require('../middleware/flash');

exports.doctorPatientPage = async (req, res, next) => {
  try {
    const [doctors, patients] = await Promise.all([
      Doctor.find().populate('patients').sort('lname'),
      Patient.find().sort('lname'),
    ]);
    res.render('relationships/doctor-patient', { doctors, patients });
  } catch (err) { next(err); }
};

const dp = {
  idA: 'doctorId',
  idB: 'patientId',
  redirect: (req) => (req.user.role === 'admin' ? '/relationships/doctor-patient' : '/my-care'),
};
exports.linkDoctorPatient = linkHandler(Doctor, 'Doctor', 'patients', Patient, 'Patient', 'doctors', 'link', dp);
exports.unlinkDoctorPatient = linkHandler(Doctor, 'Doctor', 'patients', Patient, 'Patient', 'doctors', 'unlink', dp);


exports.notAlreadyLinked = async (req, res, next) => {
  try {
    const { doctorId, patientId } = req.body;
    if (doctorId && patientId && (await Patient.exists({ _id: patientId, doctors: doctorId }))) {
      setFlash(res, 'error', req.user.role === 'patient' ? 'That doctor is already assigned to you.' : 'They are already linked.');
      return res.redirect(dp.redirect(req));
    }
    next();
  } catch (err) { next(err); }
};

exports.ownSideOnly = (req, res, next) => {
  const { role } = req.user;
  if (role === 'admin') return next();
  if (role === 'doctor' && req.user.doctor) req.body.doctorId = String(req.user.doctor);
  else if (role === 'patient' && req.user.patient) req.body.patientId = String(req.user.patient);
  else return next({ status: 403, message: 'Your account has no doctor or patient record yet.' });
  next();
};

exports.pharmacyDrugPage = async (req, res, next) => {
  try {
    const [pharmacies, drugs] = await Promise.all([
      Pharmacy.find().populate('drugs').sort('name'),
      Drug.find().sort('name'),
    ]);
    res.render('relationships/pharmacy-drug', { pharmacies, drugs });
  } catch (err) { next(err); }
};

const pd = { idA: 'pharmacyId', idB: 'drugId', redirect: '/relationships/pharmacy-drug' };
exports.linkPharmacyDrug = linkHandler(Pharmacy, 'Pharmacy', 'drugs', Drug, 'Drug', 'pharmacies', 'link', pd);
exports.unlinkPharmacyDrug = linkHandler(Pharmacy, 'Pharmacy', 'drugs', Drug, 'Drug', 'pharmacies', 'unlink', pd);

exports.companyDrugPage = async (req, res, next) => {
  try {
    const [companies, drugs] = await Promise.all([
      Company.find().sort('name'),
      Drug.find().populate('company').sort('name'),
    ]);
    const byCompany = {};
    drugs.forEach((drug) => {
      const key = drug.company ? String(drug.company._id) : 'none';
      (byCompany[key] = byCompany[key] || []).push(drug);
    });
    res.render('relationships/company-drug', { companies, drugs, byCompany });
  } catch (err) { next(err); }
};

exports.assignDrugToCompany = async (req, res, next) => {
  try {
    const { drugId, companyId = '' } = req.body;
    if (!drugId) {
      setFlash(res, 'error', 'Please choose a drug.');
      return res.redirect('/relationships/company-drug');
    }
    const drug = await Drug.findById(drugId);
    if (!drug) return next({ status: 404, message: 'Drug not found' });

    let company = null;
    if (companyId) {
      company = await Company.findById(companyId);
      if (!company) return next({ status: 404, message: 'Company not found' });
    }

    const previous = drug.company;
    drug.company = company ? company._id : null;
    await drug.save();
    await logAudit('Drug', drug._id, 'ASSIGN_COMPANY', { from: previous, to: drug.company });

    setFlash(res, 'success', company ? `${drug.name} now belongs to ${company.name}.` : `${drug.name} no longer has a company.`);
    res.redirect('/relationships/company-drug');
  } catch (err) { next(err); }
};
