// models/roomModel.js
const { db } = require('../config/db');

const searchAvailableRooms = async (checkIn, checkOut, type) => {
    // Câu lệnh SQL kiểm tra phòng trống
    const sql = `
        SELECT r.*
        FROM Rooms r
        WHERE r.room_type LIKE ?
        AND r.room_id NOT IN (
            SELECT b.room_id
            FROM Bookings b
            WHERE b.status = 'confirmed' 
            AND (
                (b.check_in_date <= ? AND b.check_out_date > ?) OR
                (b.check_in_date < ? AND b.check_out_date >= ?)
            )
        )
    `;

    const roomTypePattern = type ? `%${type}%` : '%%';
    const params = [roomTypePattern, checkOut, checkIn, checkOut, checkIn];

    const [rooms] = await db.query(sql, params);
    return rooms;
};

const getRoomById = async (roomId) => {
    const [rows] = await db.query('SELECT * FROM Rooms WHERE room_id = ?', [roomId]);
    return rows[0];
};

const findAllRooms = async () => {
    const [rows] = await db.query('SELECT * FROM Rooms');
    return rows;
};

const createRoom = async (roomData) => {
    const { room_type, price_per_night, description, capacity } = roomData;
    const [result] = await db.query(
        'INSERT INTO Rooms (room_type, price_per_night, description, capacity) VALUES (?, ?, ?, ?)',
        [room_type, price_per_night, description, capacity]
    );
    return { room_id: result.insertId, ...roomData };
};

const updateRoom = async (roomId, roomData) => {
    const { room_type, price_per_night, description, capacity } = roomData;
    await db.query(
        'UPDATE Rooms SET room_type = ?, price_per_night = ?, description = ?, capacity = ? WHERE room_id = ?',
        [room_type, price_per_night, description, capacity, roomId]
    );
    return { room_id: roomId, ...roomData };
};

const deleteRoom = async (roomId) => {
    await db.query('DELETE FROM Rooms WHERE room_id = ?', [roomId]);
};

module.exports = { searchAvailableRooms, getRoomById, findAllRooms, createRoom, updateRoom, deleteRoom };