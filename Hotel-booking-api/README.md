 -- Đăng kí--
 {
    "username": "user_test_01",
    "email": "user01@example.com",
    "password": "password123"
}

-- Đăng Nhập--
{
    "email": "user01@example.com",
    "password": "password123"
}

-- Đặt Phòng-- Phải có user token
{
    "room_id": 1,
    "check_in_date": "2023-12-01",
    "check_out_date": "2023-12-05"
}

-- Tạo Phòng-- Phải có admin token
{
    "room_type": "Deluxe Suite",
    "price_per_night": 1500000,
    "description": "Phòng hạng sang view biển, có bồn tắm",
    "capacity": 2
}

-- Cập nhật phòng-- Phải có admin token
{
    "price_per_night": 2000000,
    "description": "Đã nâng cấp nội thất mới"
}

--Tài khoản admin--
{
    "email": "kub336655@gmail.com",
    "password": "Khoa03062005"
}

--Tài khoản user--
{
    "email": "kub123@gmail.com",
    "password": "kub123"
}