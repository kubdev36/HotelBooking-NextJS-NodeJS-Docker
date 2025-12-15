// controllers/userController.js
const asyncHandler = require('express-async-handler');
const userModel = require('../models/userModel');

// @desc    Lấy thông tin profile của chính người dùng
// @route   GET /api/users/profile
// @access  Private
const getUserProfile = asyncHandler(async (req, res) => {
    // req.user được gắn bởi authMiddleware
    res.json(req.user);
});

// @desc    Lấy tất cả người dùng (Chỉ Admin)
// @route   GET /api/users
// @access  Private/Admin
const getAllUsers = asyncHandler(async (req, res) => {
    const users = await userModel.findAllUsers();
    res.json(users);
});

module.exports = { getUserProfile, getAllUsers };