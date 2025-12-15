// middleware/authMiddleware.js

const jwt = require('jsonwebtoken');
const asyncHandler = require('express-async-handler');
const { db } = require('../config/db');

const protect = asyncHandler(async (req, res, next) => {
    let token;

    if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
        try {
            token = req.headers.authorization.split(' ')[1];
            const decoded = jwt.verify(token, process.env.JWT_SECRET);

            const [rows] = await db.query(
                `SELECT user_id, username, email, role FROM Users WHERE user_id = ?`,
                [decoded.id]
            );

            if (rows.length === 0) {
                res.status(401);
                throw new Error('Người dùng không tồn tại');
            }

            req.user = rows[0]; 
            next();
        } catch (error) {
            console.error(error);
            res.status(401);
            throw new Error('Không được phép, token không hợp lệ hoặc đã hết hạn');
        }
    }

    if (!token) {
        res.status(401);
        throw new Error('Không được phép, không có token');
    }
});

module.exports = { protect };