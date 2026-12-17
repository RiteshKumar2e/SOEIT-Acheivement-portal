const express = require('express');
const router = express.Router();
const { validateBody } = require('../../utils/security');
const { createNotice, getNotices, deleteNotice } = require('./notice.controller');
const { protect, authorize } = require('../../middleware/auth');
const { cacheMiddleware } = require('../../utils/cache');

router.use(protect);

router.get('/', cacheMiddleware(120), getNotices);
router.post('/', authorize('admin', 'faculty'), validateBody({ limits: { title: 200, content: 10000, priority: 20, targetSemester: 10, targetBranch: 60 } }), createNotice);
router.delete('/:id', authorize('admin', 'faculty'), deleteNotice);

module.exports = router;
