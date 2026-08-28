const express = require('express');
const { requireAuth, requireRole } = require('../middleware/auth');
const ctrl = require('../controllers/internController');
const router = express.Router();

router.use(requireAuth);
router.get('/', ctrl.listInterns);
router.get('/:id', ctrl.getIntern);
router.post('/', requireRole('admin', 'officer'), ctrl.createIntern);
router.put('/:id', requireRole('admin', 'officer'), ctrl.updateIntern);
router.delete('/:id', requireRole('admin', 'officer'), ctrl.deleteIntern);

module.exports = router;
