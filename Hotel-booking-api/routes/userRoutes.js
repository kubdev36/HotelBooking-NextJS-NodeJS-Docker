// routes/userRoutes.js
const express = require('express');
const { getUserProfile, getAllUsers } = require('../controllers/userController');
const { protect } = require('../middleware/authMiddleware');
const authorize = require('../middleware/roleMiddleware');

const router = express.Router();

router.get('/profile', protect, getUserProfile);
router.get('/', protect, authorize('admin'), getAllUsers);

module.exports = router;