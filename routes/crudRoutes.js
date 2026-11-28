const express = require('express');
const { authenticate, can } = require('../middleware/auth');


module.exports = function crudRoutes(entity, ctrl, beforeSave = [], scope = {}) {
  const router = express.Router();
  const none = (req, res, next) => next();
  const { list = none, read = none, write = none } = scope;
  router.use(authenticate);

  router.get('/', can(entity, 'read'), list, ctrl.getAll);
  router.get('/new', can(entity, 'create'), ctrl.newForm);          // must come before '/:id'
  router.post('/', can(entity, 'create'), ...beforeSave, ctrl.create);
  router.get('/:id', can(entity, 'read'), read, ctrl.getOne);
  router.get('/:id/edit', can(entity, 'write'), write, ctrl.editForm);
  router.put('/:id', can(entity, 'write'), write, ...beforeSave, ctrl.update);
  router.get('/:id/delete', can(entity, 'delete'), ctrl.deleteForm);
  router.delete('/:id', can(entity, 'delete'), ctrl.remove);

  return router;
};
