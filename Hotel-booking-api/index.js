// index.js
const express = require('express');
const dotenv = require('dotenv');
const helmet = require('helmet');
const cors = require('cors');
const { connectDB } = require('./config/db');

// Routes
const authRoutes = require('./routes/authRoutes');
const roomRoutes = require('./routes/roomRoutes');
const bookingRoutes = require('./routes/bookingRoutes');
const userRoutes = require('./routes/userRoutes'); 


// Cấu hình dotenv
dotenv.config();

// Kết nối DB
connectDB();

const app = express();

// Middleware Bảo mật
app.use(helmet());
app.use(cors()); 

// Middleware để đọc JSON body
app.use(express.json()); 

// Định tuyến API
app.get('/', (req, res) => {
    res.send('API Đặt Phòng Khách Sạn đang hoạt động...');
});

app.use('/api/auth', authRoutes);
app.use('/api/rooms', roomRoutes);
app.use('/api/bookings', bookingRoutes);
app.use('/api/users', userRoutes);

// Xử lý lỗi cuối cùng
app.use((err, req, res, next) => {
    const statusCode = res.statusCode === 200 ? 500 : res.statusCode;
    res.status(statusCode);
    res.json({
        message: err.message,
        stack: process.env.NODE_ENV === 'production' ? null : err.stack,
    });
});


const PORT = process.env.PORT || 5000;

app.listen(
    PORT,
    '0.0.0.0',
    console.log(`Server chạy ở chế độ ${process.env.NODE_ENV} trên cổng ${PORT}`)
);