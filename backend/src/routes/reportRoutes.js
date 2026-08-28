const express = require('express');
const { requireAuth } = require('../middleware/auth');
const ctrl = require('../controllers/reportController');
const router = express.Router();

router.use(requireAuth);
router.get('/internships', ctrl.internshipReport);
router.get('/institutions', ctrl.institutionReport);
router.get('/skills', ctrl.skillsReport);
router.get('/placements', ctrl.placementReport);

module.exports = router;
