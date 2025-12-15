// routes/roomRoutes.js
const express = require('express');
const { query, body } = require('express-validator');
const { searchAvailableRooms, getAllRooms, getRoom, createRoom, updateRoom, deleteRoom } = require('../controllers/roomController');
const { validate } = require('../middleware/validationMiddleware');
const { protect } = require('../middleware/authMiddleware');
const authorize = require('../middleware/roleMiddleware');

const router = express.Router();

router.get(
    '/search', 
    [
        query('checkIn').isISO8601().toDate().withMessage('Ngày nhận phòng không hợp lệ (YYYY-MM-DD)'),
        query('checkOut').isISO8601().toDate().withMessage('Ngày trả phòng không hợp lệ (YYYY-MM-DD)'),
        validate
    ],
    searchAvailableRooms
);
router.get('/', getAllRooms); 
router.get('/:id', getRoom);

router.post(
    '/',
    protect,
    authorize('admin'),
    [
        body('room_type').notEmpty().withMessage('Loại phòng là bắt buộc'),
        body('price_per_night').isNumeric().withMessage('Giá phòng phải là số'),
        validate
    ],
    createRoom
);

router.put(
    '/:id',
    protect,
    authorize('admin'),
    [
        body('room_type').optional().notEmpty().withMessage('Loại phòng không được để trống'),
        body('price_per_night').optional().isNumeric().withMessage('Giá phòng phải là số'),
        validate
    ],
    updateRoom
);

router.delete(
    '/:id',
    protect,
    authorize('admin'),
    deleteRoom
);

module.exports = router;