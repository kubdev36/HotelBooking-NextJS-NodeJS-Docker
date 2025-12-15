// controllers/roomController.js
const asyncHandler = require('express-async-handler');
const roomModel = require('../models/roomModel');

// @desc    Tìm kiếm phòng trống
// @route   GET /api/rooms/search?checkIn=...&checkOut=...&type=...
// @access  Public
const searchAvailableRooms = asyncHandler(async (req, res) => {
    const { checkIn, checkOut, type } = req.query;

    if (!checkIn || !checkOut) {
        res.status(400);
        throw new Error('Vui lòng cung cấp ngày nhận và ngày trả phòng');
    }

    // Truy vấn qua Model
    const rooms = await roomModel.searchAvailableRooms(checkIn, checkOut, type);

    res.json(rooms);
});

// @desc    Lấy tất cả loại phòng
// @route   GET /api/rooms
// @access  Public
const getAllRooms = asyncHandler(async (req, res) => {
    const rooms = await roomModel.findAllRooms();
    res.json(rooms);
});

// @desc    Lấy chi tiết phòng theo ID
// @route   GET /api/rooms/:id
// @access  Public
const getRoom = asyncHandler(async (req, res) => {
    const { id } = req.params;
    const room = await roomModel.getRoomById(id);

    if (!room) {
        res.status(404);
        throw new Error('Phòng không tồn tại');
    }

    res.json(room);
});

// @desc    Tạo phòng mới (Admin)
// @route   POST /api/rooms
// @access  Private/Admin
const createRoom = asyncHandler(async (req, res) => {
    const room = await roomModel.createRoom(req.body);
    res.status(201).json(room);
});

// @desc    Cập nhật thông tin phòng (Admin)
// @route   PUT /api/rooms/:id
// @access  Private/Admin
const updateRoom = asyncHandler(async (req, res) => {
    const { id } = req.params;
    const room = await roomModel.getRoomById(id);

    if (!room) {
        res.status(404);
        throw new Error('Phòng không tồn tại');
    }

    const updatedRoom = await roomModel.updateRoom(id, req.body);
    res.json(updatedRoom);
});

// @desc    Xóa phòng (Admin)
// @route   DELETE /api/rooms/:id
// @access  Private/Admin
const deleteRoom = asyncHandler(async (req, res) => {
    const { id } = req.params;
    const room = await roomModel.getRoomById(id);

    if (!room) {
        res.status(404);
        throw new Error('Phòng không tồn tại');
    }

    await roomModel.deleteRoom(id);
    res.json({ message: 'Đã xóa phòng thành công' });
});

module.exports = { searchAvailableRooms, getAllRooms, getRoom, createRoom, updateRoom, deleteRoom }; 