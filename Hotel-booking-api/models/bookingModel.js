// models/bookingModel.js
const { db } = require('../config/db');

const findConflictingBooking = async (roomId, checkIn, checkOut) => {
    const [rows] = await db.query(
        `SELECT booking_id FROM Bookings WHERE room_id = ? AND status = 'confirmed' AND (
            (check_in_date <= ? AND check_out_date > ?) OR
            (check_in_date < ? AND check_out_date >= ?)
        )`,
        [roomId, checkOut, checkIn, checkOut, checkIn]
    );
    return rows;
};

const createNewBooking = async (userId, roomId, checkIn, checkOut, totalPrice) => {
    const [result] = await db.query(
        'INSERT INTO Bookings (user_id, room_id, check_in_date, check_out_date, total_price, status) VALUES (?, ?, ?, ?, ?, ?)',
        [userId, roomId, checkIn, checkOut, totalPrice, 'confirmed']
    );
    return { 
        booking_id: result.insertId, 
        user_id: userId, 
        room_id: roomId, 
        check_in_date: checkIn, 
        check_out_date: checkOut, 
        total_price: totalPrice,
        status: 'confirmed'
    };
};

const findBookingById = async (bookingId) => {
    const [rows] = await db.query('SELECT * FROM Bookings WHERE booking_id = ?', [bookingId]);
    return rows[0];
};

const cancelBookingInDB = async (bookingId) => {
    await db.query('UPDATE Bookings SET status = ? WHERE booking_id = ?', ['cancelled', bookingId]);
    return true;
};

const findBookingsByUserId = async (userId) => {
    const sql = `
        SELECT b.*, r.room_type, r.price_per_night
        FROM Bookings b
        JOIN Rooms r ON b.room_id = r.room_id
        WHERE b.user_id = ?
        ORDER BY b.check_in_date DESC
    `;
    const [rows] = await db.query(sql, [userId]);
    return rows;
};

module.exports = { findConflictingBooking, createNewBooking, findBookingById, cancelBookingInDB, findBookingsByUserId };