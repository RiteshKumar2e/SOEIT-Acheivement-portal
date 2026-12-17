const express = require('express');
const router = express.Router();
const { validateBody } = require('../../utils/security');
const {
    createPosting,
    getPostings,
    updatePosting,
    deletePosting
} = require('./internship-posting.controller');
const { protect, authorize } = require('../../middleware/auth');

// ✅ Public - all students can browse faculty-posted opportunities
router.get('/', getPostings);

// 🔒 Protected - only faculty & admin can manage postings
const checkPosting = validateBody({ links: ['applyLink'], limits: { companyName: 200, role: 200, location: 200, stipend: 100, description: 5000, requirements: 5000 } });

router.post('/', protect, authorize('admin', 'faculty'), checkPosting, createPosting);
router.put('/:id', protect, authorize('admin', 'faculty'), checkPosting, updatePosting);
router.delete('/:id', protect, authorize('admin', 'faculty'), deletePosting);

module.exports = router;
