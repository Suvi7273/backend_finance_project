const router = require('express').Router();
const { body } = require('express-validator');
const authenticate = require('../middleware/auth');
const requireRole = require('../middleware/rbac');
const {listRecords, getRecord, createRecord, updateRecord, deleteRecord} = require('../controllers/record.controller');

// All record routes require a valid token
router.use(authenticate);

// Read access: all roles
router.get('/', requireRole('viewer', 'analyst', 'admin'), listRecords);
router.get('/:id', requireRole('viewer', 'analyst', 'admin'), getRecord);

// Write access: admin only
const recordBodyValidation = [
  body('amount').isFloat({ gt: 0 }).withMessage('Amount must be a positive number.'),
  body('type').isIn(['income', 'expense']).withMessage('Type must be income or expense.'),
  body('category').trim().notEmpty().withMessage('Category is required.'),
  body('date').isDate().withMessage('Date must be a valid date (YYYY-MM-DD).'),
  body('notes').optional().isString(),
];

router.post('/', requireRole('admin'), recordBodyValidation, createRecord);

const updateBodyValidation = [
  body('amount').optional().isFloat({ gt: 0 }).withMessage('Amount must be a positive number.'),
  body('type').optional().isIn(['income', 'expense']).withMessage('Type must be income or expense.'),
  body('category').optional().trim().notEmpty().withMessage('Category cannot be empty.'),
  body('date').optional().isDate().withMessage('Date must be valid (YYYY-MM-DD).'),
  body('notes').optional().isString(),
];

router.patch('/:id',  requireRole('admin'), updateBodyValidation, updateRecord);
router.delete('/:id', requireRole('admin'), deleteRecord);

module.exports = router;
