const express = require('express');
const router = express.Router();
const { validateBody } = require('../../utils/security');
const {
    addInternship,
    getMyInternships,
    updateInternship,
    deleteInternship,
    getAllInternships
} = require('./internship.controller');
const { protect, authorize } = require('../../middleware/auth');

router.use(protect);

// Student Routes
const checkInternship = validateBody({ links: ['certificateUrl'], limits: { companyName: 200, role: 200, description: 5000, location: 200, status: 40, internshipType: 40 } });

router.post('/', authorize('student'), checkInternship, addInternship);
router.get('/my', authorize('student'), getMyInternships);
router.put('/:id', authorize('student'), checkInternship, updateInternship);
router.delete('/:id', authorize('student'), deleteInternship);

// Admin / Faculty Routes
router.get('/', authorize('admin', 'faculty'), getAllInternships);

module.exports = router;
