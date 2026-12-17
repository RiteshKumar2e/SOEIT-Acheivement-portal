const express = require('express');
const router = express.Router();
const { validateBody } = require('../../utils/security');
const { createEvent, getEvents, deleteEvent, updateEvent } = require('./event.controller');
const { protect, authorize } = require('../../middleware/auth');
const { cacheMiddleware } = require('../../utils/cache');

router.use(protect);

router.get('/', cacheMiddleware(180), getEvents);
const checkEvent = validateBody({ links: ['registrationLink'], limits: { title: 200, description: 5000, category: 60, venue: 200 } });

router.post('/', authorize('admin', 'faculty'), checkEvent, createEvent);
router.put('/:id', authorize('admin', 'faculty'), checkEvent, updateEvent);
router.delete('/:id', authorize('admin', 'faculty'), deleteEvent);

module.exports = router;
