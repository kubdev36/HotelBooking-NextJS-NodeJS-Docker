// routes/bookingRoutes.js
const express = require('express');
const { body, param } = require('express-validator');
const { createBooking, cancelBooking, getUserBookings } = require('../controllers/bookingController');
const { protect } = require('../middleware/authMiddleware');
const { validate } = require('../middleware/validationMiddleware');

const router = express.Router();

router.get('/', protect, getUserBookings);

router.post(
    '/', 
    protect,
    [
        body('room_id').isInt().withMessage('ID phòng phải là số nguyên'),
        body('check_in_date').isISO8601().toDate().withMessage('Ngày nhận phòng không hợp lệ (YYYY-MM-DD)'),
        body('check_out_date').isISO8601().toDate().withMessage('Ngày trả phòng không hợp lệ (YYYY-MM-DD)'),
        validate
    ],
    createBooking
);

router.put('/:id/cancel', 
    protect, 
    [
        param('id').isInt().withMessage('ID đặt phòng phải là số nguyên'),
        validate
    ],
    cancelBooking
);

module.exports = router;