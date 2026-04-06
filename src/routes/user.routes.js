// All routes here require authentication AND admin role.

const router = require('express').Router();
const { body } = require('express-validator');
const authenticate = require('../middleware/auth');
const requireRole = require('../middleware/rbac');
const {listUsers, getUser, updateUser, deleteUser} = require('../controllers/user.controller');

router.use(authenticate, requireRole('admin'));

router.get('/', listUsers);
router.get('/:id', getUser);

router.patch(
  '/:id',
  [
    body('role').optional().isIn(['viewer', 'analyst', 'admin']).withMessage('Invalid role.'),
    body('status').optional().isIn(['active', 'inactive']).withMessage('Invalid status.'),
  ],
  updateUser
);

router.delete('/:id', deleteUser);

module.exports = router;