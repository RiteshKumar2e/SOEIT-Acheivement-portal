const express = require('express');
const router = express.Router();
const { validateBody } = require('../../utils/security');
const {
    addProject,
    getMyProjects,
    getAllProjects,
    updateProject,
    deleteProject
} = require('./project.controller');
const { protect, authorize } = require('../../middleware/auth');

router.use(protect);

const checkProject = validateBody({ links: ['githubLink', 'liveLink'], limits: { title: 200, description: 5000, techStack: 500, status: 40 } });

router.post('/', checkProject, addProject);
router.get('/my', getMyProjects);
router.get('/', authorize('faculty', 'admin'), getAllProjects);
router.put('/:id', checkProject, updateProject);
router.delete('/:id', deleteProject);

module.exports = router;

