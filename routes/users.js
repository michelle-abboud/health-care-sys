const router = require('express').Router();
const users = require('../controllers/userController');
const { authenticate, authorize } = require('../middleware/auth');

// Admin only
router.use(authenticate, authorize('admin'));

router.get('/', users.list);
router.post('/', users.create);
router.put('/:id/role', users.updateRole);
router.put('/:id/active', users.toggleActive);

module.exports = router;
