const router = require('express').Router();
const authenticate = require('../middleware/auth');
const requireRole = require('../middleware/rbac');
const {getSummary, getByCategory, getMonthlyTrends, getRecent} = require('../controllers/dashboard.controller');

router.use(authenticate, requireRole('viewer', 'analyst', 'admin'));

router.get('/summary', getSummary);
router.get('/by-category', getByCategory);
router.get('/monthly-trends', getMonthlyTrends);
router.get('/recent', getRecent);

module.exports = router;
