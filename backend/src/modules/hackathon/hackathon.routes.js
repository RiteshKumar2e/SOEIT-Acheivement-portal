const express = require('express');
const router = express.Router();
const {
    getHackathons,
    getUpcomingHackathons,
    createHackathon,
    deleteHackathon,
    logActivity,
    getAppliedHackathons
} = require('./hackathon.controller');
const { protect, authorize } = require('../../middleware/auth');
const { cacheMiddleware } = require('../../utils/cache');

// Public: open competitions only, for the landing page
router.get('/upcoming', cacheMiddleware(300), getUpcomingHackathons);

// Public/Student routes
router.get('/', protect, getHackathons);
router.post('/activity', protect, logActivity);

// Faculty/Admin routes
router.post('/', protect, authorize('admin', 'faculty'), createHackathon);
router.delete('/:id', protect, authorize('admin', 'faculty'), deleteHackathon);
router.get('/applied', protect, authorize('admin', 'faculty'), getAppliedHackathons);
router.delete('/activity/:id', protect, authorize('admin', 'faculty'), require('./hackathon.controller').deleteActivity);

module.exports = router;
