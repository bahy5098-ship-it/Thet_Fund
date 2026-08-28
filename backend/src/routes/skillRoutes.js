const express = require('express');
const { requireAuth, requireRole } = require('../middleware/auth');
const ctrl = require('../controllers/skillController');
const router = express.Router();

router.use(requireAuth);
router.get('/', ctrl.listSkills);
router.post('/', requireRole('admin', 'officer'), ctrl.createSkill);

module.exports = router;
