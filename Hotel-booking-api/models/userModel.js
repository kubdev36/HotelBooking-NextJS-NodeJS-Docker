// models/userModel.js
const { db } = require('../config/db');

const findUserByEmail = async (email) => {
    const [rows] = await db.query('SELECT * FROM Users WHERE email = ?', [email]);
    return rows[0];
};

const createUser = async (username, email, hashedPassword) => {
    const [result] = await db.query(
        'INSERT INTO Users (username, email, password, role) VALUES (?, ?, ?, ?)',
        [username, email, hashedPassword, 'user']
    );
    return { user_id: result.insertId, username, email, role: 'user' };
};

const findAllUsers = async () => {
    const [rows] = await db.query('SELECT user_id, username, email, role, created_at FROM Users');
    return rows;
};

module.exports = { findUserByEmail, createUser, findAllUsers };