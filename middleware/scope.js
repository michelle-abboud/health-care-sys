const Patient = require('../models/Patient');

const forbidden = (message = 'You can only access your own records.') => ({ status: 403, message });

exports.doctorWriteScope = (req, res, next) => {
  if (req.user.role === 'admin') return next();
  if (req.user.doctor && String(req.user.doctor) === req.params.id) {
    delete req.body.supervisor;
    return next();
  }
  next(forbidden());
};


async function doctorCaresFor(user, patientId) {
  return Boolean(user.doctor && (await Patient.exists({ _id: patientId, doctors: user.doctor })));
}

const isOwnPatient = (user, patientId) => Boolean(user.patient && String(user.patient) === patientId);

exports.patientReadScope = async (req, res, next) => {
  try {
    const { role } = req.user;
    if (role === 'admin') return next();
    if (role === 'patient' && isOwnPatient(req.user, req.params.id)) return next();
    if (role === 'doctor' && (await doctorCaresFor(req.user, req.params.id))) return next();
    next(forbidden('You can only open records of your own patients.'));
  } catch (err) { next(err); }
};

exports.patientWriteScope = exports.patientReadScope;

exports.patientListScope = (req, res, next) => {
  if (req.user.role === 'patient') {
    return req.user.patient ? res.redirect(`/patients/${req.user.patient}`) : res.redirect('/my-care');
  }
  next();
};
