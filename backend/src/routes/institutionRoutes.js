const express = require('express');
const { requireAuth, requireRole } = require('../middleware/auth');
const ctrl = require('../controllers/institutionController');
const router = express.Router();

router.use(requireAuth);
router.get('/', ctrl.listInstitutions);
router.get('/:id', ctrl.getInstitution);
router.post('/', requireRole('admin', 'officer'), ctrl.createInstitution);
router.put('/:id', requireRole('admin', 'officer', 'institution'), ctrl.updateInstitution);

module.exports = router;
