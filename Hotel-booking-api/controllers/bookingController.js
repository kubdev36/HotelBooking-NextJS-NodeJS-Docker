// controllers/bookingController.js
const asyncHandler = require('express-async-handler');
const bookingModel = require('../models/bookingModel');
const roomModel = require('../models/roomModel');

// Hàm tính giá (Tách biệt khỏi Model)
const calculatePrice = (pricePerNight, checkIn, checkOut) => {
    const date1 = new Date(checkIn);
    const date2 = new Date(checkOut);
    const diffTime = Math.abs(date2 - date1);
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24)); 
    return pricePerNight * diffDays;
};

// @desc    Tạo đơn đặt phòng mới
// @route   POST /api/bookings
// @access  Private
const createBooking = asyncHandler(async (req, res) => {
    const { room_id, check_in_date, check_out_date } = req.body;
    const user_id = req.user.user_id; 

    // 1. Kiểm tra phòng và giá
    const room = await roomModel.getRoomById(room_id);
    if (!room) {
        res.status(404);
        throw new Error('Phòng không tồn tại');
    }

    // 2. Kiểm tra xung đột qua Model
    const conflict = await bookingModel.findConflictingBooking(room_id, check_in_date, check_out_date);
    if (conflict.length > 0) {
        res.status(409);
        throw new Error('Phòng đã được đặt vào khoảng thời gian này');
    }

    // 3. Tính toán tổng giá
    const totalPrice = calculatePrice(room.price_per_night, check_in_date, check_out_date);

    // 4. Lưu đơn đặt phòng qua Model
    const newBooking = await bookingModel.createNewBooking(
        user_id, room_id, check_in_date, check_out_date, totalPrice
    );

    res.status(201).json(newBooking);
});

// @desc    Hủy đơn đặt phòng
// @route   PUT /api/bookings/:id/cancel
// @access  Private (Sở hữu hoặc Admin)
const cancelBooking = asyncHandler(async (req, res) => {
    const { id } = req.params;
    const user_id = req.user.user_id;
    const user_role = req.user.role;

    // 1. Tìm booking qua Model
    const booking = await bookingModel.findBookingById(id);

    if (!booking) {
        res.status(404);
        throw new Error('Đơn đặt phòng không tồn tại');
    }

    // 2. Kiểm tra quyền và trạng thái
    if (booking.user_id !== user_id && user_role !== 'admin') {
        res.status(403);
        throw new Error('Bạn không có quyền hủy đơn đặt phòng này');
    }

    if (booking.status === 'cancelled') {
        res.status(400);
        throw new Error('Đơn đặt phòng đã bị hủy trước đó');
    }

    // 3. Cập nhật trạng thái qua Model
    await bookingModel.cancelBookingInDB(id);

    res.json({ message: `Đơn đặt phòng ${id} đã được hủy thành công`, booking_id: id });
});

// @desc    Lấy lịch sử đặt phòng của người dùng
// @route   GET /api/bookings?user_id=...
// @access  Private
const getUserBookings = asyncHandler(async (req, res) => {
    // Ưu tiên lấy user_id từ query, nếu không có thì lấy của user đang đăng nhập
    const userId = req.query.user_id || req.user.user_id;

    // Kiểm tra quyền: Chỉ Admin hoặc chính chủ mới được xem
    if (req.user.role !== 'admin' && parseInt(userId) !== req.user.user_id) {
        res.status(403);
        throw new Error('Bạn không có quyền xem lịch sử đặt phòng này');
    }

    const bookings = await bookingModel.findBookingsByUserId(userId);
    res.json(bookings);
});

module.exports = { createBooking, cancelBooking, getUserBookings };