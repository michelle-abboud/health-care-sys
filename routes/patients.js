const crudRoutes = require('./crudRoutes');
const ctrl = require('../controllers/patientController');
const scope = require('../middleware/scope');

module.exports = crudRoutes('patients', ctrl, ctrl.beforeSave, {
  list: scope.patientListScope,
  read: scope.patientReadScope,
  write: scope.patientWriteScope,
});
