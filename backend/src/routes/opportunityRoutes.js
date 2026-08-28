const express = require('express');
const { requireAuth, requireRole } = require('../middleware/auth');
const ctrl = require('../controllers/opportunityController');
const router = express.Router();

router.use(requireAuth);
router.get('/', ctrl.listOpportunities);
router.get('/:id', ctrl.getOpportunity);
router.post('/', requireRole('admin', 'officer'), ctrl.createOpportunity);
router.put('/:id', requireRole('admin', 'officer'), ctrl.updateOpportunity);
router.delete('/:id', requireRole('admin', 'officer'), ctrl.deleteOpportunity);

module.exports = router;
