// routes/authRoutes.js
/**
 * @swagger
 * tags:
 * name: Auth
 * description: API để quản lý Xác thực người dùng
 */

/**
 * @swagger
 * /auth/login:
 * post:
 * summary: Đăng nhập người dùng và nhận JWT Token
 * tags: [Auth]
 * requestBody:
 * required: true
 * content:
 * application/json:
 * schema:
 * type: object
 * properties:
 * email:
 * type: string
 * example: henry@user.com
 * password:
 * type: string
 * example: password123
 * responses:
 * 200:
 * description: Đăng nhập thành công, trả về Token
 * content:
 * application/json:
 * schema:
 * type: object
 * properties:
 * token:
 * type: string
 * example: eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
 * 401:
 * description: Sai email hoặc mật khẩu
 */

const express = require('express');
const { body } = require('express-validator');
const { registerUser, loginUser } = require('../controllers/authController');
const { validate } = require('../middleware/validationMiddleware');
const router = express.Router();

router.post(
    '/register',
    [
        body('username').trim().notEmpty().withMessage('Tên người dùng không được để trống'),
        body('email').isEmail().withMessage('Email không hợp lệ'),
        body('password').isLength({ min: 6 }).withMessage('Mật khẩu phải có ít nhất 6 ký tự'),
        validate 
    ],
    registerUser
);

router.post(
    '/login',
    [
        body('email').isEmail().withMessage('Email không hợp lệ'),
        body('password').notEmpty().withMessage('Mật khẩu không được để trống'),
        validate
    ],
    loginUser
);

module.exports = router;