const express = require('express');
const { requireAuth } = require('../middleware/auth');
const ctrl = require('../controllers/matchingController');
const router = express.Router();

router.use(requireAuth);
router.get('/opportunity/:opportunityId', ctrl.matchForOpportunity);
router.get('/:internId', ctrl.matchForIntern);

module.exports = router;
