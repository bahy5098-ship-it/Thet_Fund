const express = require('express');
const { requireAuth, requireRole } = require('../middleware/auth');
const ctrl = require('../controllers/placementController');
const router = express.Router();

router.use(requireAuth);
router.get('/', ctrl.listPlacements);
router.post('/', requireRole('admin', 'officer'), ctrl.createPlacement);
router.put('/:id', requireRole('admin', 'officer'), ctrl.updatePlacement);

module.exports = router;
