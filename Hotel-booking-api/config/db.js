// config/db.js
const mysql = require('mysql2/promise');
require('dotenv').config();

const db = mysql.createPool({
    host: process.env.DB_HOST,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_DATABASE,
    port: process.env.DB_PORT || 3306, // Thêm dòng này để nhận port từ .env
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0
});

async function connectDB() {
    try {
        await db.getConnection();
        console.log('✅ Kết nối MySQL thành công!');
    } catch (error) {
        console.error('❌ Kết nối MySQL thất bại:', error.message);
        process.exit(1); 
    }
}

module.exports = { db, connectDB };