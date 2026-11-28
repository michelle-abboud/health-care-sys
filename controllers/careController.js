
const Doctor = require('../models/Doctor');
const Patient = require('../models/Patient');

exports.show = async (req, res, next) => {
  try {
    const { role } = req.user;

    if (role === 'doctor') {
      const doctor = req.user.doctor && (await Doctor.findById(req.user.doctor).populate('patients'));
      if (!doctor) return res.render('care/my-care', { mode: 'doctor', me: null, mine: [], others: [], title: 'My patients' });
      const mineIds = doctor.patients.map((p) => p._id);

      const others = await Patient.find({ _id: { $nin: mineIds } }).select('fname lname age').sort('lname');
      return res.render('care/my-care', { mode: 'doctor', me: doctor, mine: doctor.patients, others, title: 'My patients' });
    }

    if (role === 'patient') {
      const patient = req.user.patient && (await Patient.findById(req.user.patient).populate('doctors'));
      if (!patient) return res.render('care/my-care', { mode: 'patient', me: null, mine: [], others: [], title: 'My care team' });
      const mineIds = patient.doctors.map((d) => d._id);
      const others = await Doctor.find({ _id: { $nin: mineIds } }).select('fname lname specialty').sort('lname');
      return res.render('care/my-care', { mode: 'patient', me: patient, mine: patient.doctors, others, title: 'My care team' });
    }

    res.redirect(role === 'admin' ? '/relationships/doctor-patient' : '/dashboard');
  } catch (err) { next(err); }
};
