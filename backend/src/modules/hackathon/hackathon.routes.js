const express = require('express');
const router = express.Router();
const { validateBody } = require('../../utils/security');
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
router.post('/activity', protect, validateBody({ limits: { hackathonTitle: 300, actionType: 40 } }), logActivity);

// Faculty/Admin routes
router.post('/', protect, authorize('admin', 'faculty'),
    validateBody({ links: ['link', 'img_url'], limits: { title: 200, type: 60, prize: 100, students_count: 40, deadline_date: 60, badge: 60 } }),
    createHackathon);
router.delete('/:id', protect, authorize('admin', 'faculty'), deleteHackathon);
router.get('/applied', protect, authorize('admin', 'faculty'), getAppliedHackathons);
router.delete('/activity/:id', protect, authorize('admin', 'faculty'), require('./hackathon.controller').deleteActivity);

module.exports = router;
