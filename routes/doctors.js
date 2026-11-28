const crudRoutes = require('./crudRoutes');
const ctrl = require('../controllers/doctorController');
const scope = require('../middleware/scope');

module.exports = crudRoutes('doctors', ctrl, ctrl.beforeSave, { write: scope.doctorWriteScope });
