// controllers/authController.js
const asyncHandler = require('express-async-handler');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const userModel = require('../models/userModel');

// Hàm tạo JWT token
const generateToken = (id, role) => {
    return jwt.sign({ id, role }, process.env.JWT_SECRET, {
        expiresIn: process.env.JWT_EXPIRE,
    });
};

// @desc    Đăng ký người dùng mới
// @route   POST /api/auth/register
// @access  Public
const registerUser = asyncHandler(async (req, res) => {
    const { username, email, password } = req.body;

    // 1. Kiểm tra tồn tại qua Model
    const existingUser = await userModel.findUserByEmail(email);
    if (existingUser) {
        res.status(400);
        throw new Error('Email đã được sử dụng');
    }

    // 2. Mã hóa mật khẩu
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    // 3. Tạo người dùng qua Model
    const newUser = await userModel.createUser(username, email, hashedPassword);

    res.status(201).json({
        ...newUser,
        token: generateToken(newUser.user_id, newUser.role),
    });
});

// @desc    Đăng nhập người dùng
// @route   POST /api/auth/login
// @access  Public
const loginUser = asyncHandler(async (req, res) => {
    const { email, password } = req.body;

    // 1. Tìm người dùng qua Model
    const user = await userModel.findUserByEmail(email);

    if (user && (await bcrypt.compare(password, user.password))) {
        res.json({
            user_id: user.user_id,
            username: user.username,
            email: user.email,
            role: user.role,
            token: generateToken(user.user_id, user.role),
        });
    } else {
        res.status(401);
        throw new Error('Email hoặc mật khẩu không hợp lệ');
    }
});

module.exports = { registerUser, loginUser };