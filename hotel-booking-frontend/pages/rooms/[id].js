// pages/rooms/[id].js
import { useRouter } from 'next/router';
import { useEffect, useState } from 'react';
import { useAuth } from '../../context/AuthContext'; 

const API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL;

const RoomDetailPage = () => {
    const router = useRouter();
    const { id: roomId, checkIn, checkOut } = router.query; 
    
    const { isAuthenticated, authHeaders } = useAuth();
    
    const [room, setRoom] = useState(null);
    const [bookingSuccess, setBookingSuccess] = useState(null);
    const [bookingError, setBookingError] = useState(null);
    const [isLoading, setIsLoading] = useState(true);
    const [isBooking, setIsBooking] = useState(false);
    
    // Fetch chi tiết phòng (Giả định có GET /api/rooms/:id)
    useEffect(() => {
        if (!roomId) return;
        // Bỏ qua checkIn/checkOut ở đây vì thông tin đó đã có từ query params
        // Ta chỉ cần fetch chi tiết phòng
        
        const fetchRoomDetails = async () => {
            try {
                const url = `${API_BASE_URL}/rooms/${roomId}`;
                console.log("Fetching URL:", url); // Debug: Kiểm tra URL trong Console (F12)
                const res = await fetch(url); 
                
                // Đọc response dưới dạng text trước để debug nếu không phải JSON
                const responseText = await res.text();
                let data;
                try { 
                    data = JSON.parse(responseText); 
                } catch (e) { 
                    console.warn("⚠️ Server trả về HTML hoặc Text (không phải JSON):", responseText); 
                }

                if (!res.ok) {
                    // Hiển thị message từ Backend nếu có, ngược lại hiển thị lỗi mặc định
                    throw new Error(data?.message || `Lỗi ${res.status}: Không tìm thấy phòng (ID: ${roomId})`);
                }
                
                if (!data) throw new Error('Dữ liệu trả về từ server rỗng hoặc không hợp lệ.');
                
                setRoom(data);
            } catch (err) {
                console.error(err);
                setBookingError(err.message === 'Failed to fetch' ? 'Không thể kết nối đến máy chủ.' : err.message);
            } finally {
                setIsLoading(false);
            }
        };

        fetchRoomDetails();
    }, [roomId]);

    const handleCreateBooking = async () => {
        setBookingError(null); setBookingSuccess(null);
        
        if (!isAuthenticated) {
            router.push(`/login?redirect=${router.asPath}`); // Yêu cầu đăng nhập
            return;
        }

        if (!checkIn || !checkOut) {
             setBookingError('Lỗi: Thiếu ngày nhận/trả phòng.');
             return;
        }

        setIsBooking(true);
        
        try {
            // Gọi API POST /api/bookings (Private)
            const res = await fetch(`${API_BASE_URL}/bookings`, {
                method: 'POST',
                headers: authHeaders(), 
                body: JSON.stringify({
                    room_id: parseInt(roomId),
                    check_in_date: checkIn,
                    check_out_date: checkOut,
                }),
            });

            let data;
            try { data = await res.json(); } catch (e) { throw new Error('Phản hồi không hợp lệ từ server.'); }

            if (res.ok) {
                setBookingSuccess(`Đặt phòng thành công! Mã đơn: ${data.booking_id}. Đang chuyển đến lịch sử đặt phòng...`);
                setTimeout(() => {
                    router.push('/profile');
                }, 2000);
            } else {
                setBookingError(data.message || 'Đặt phòng thất bại. Phòng có thể đã bị đặt.');
            }

        } catch (err) {
            setBookingError(err.message === 'Failed to fetch' ? 'Không thể kết nối đến máy chủ.' : err.message);
        } finally {
            setIsBooking(false);
        }
    };

    if (isLoading) return <div className="text-center mt-20">Đang tải...</div>;

    // Tính toán số đêm và tổng giá
    const diffTime = Math.abs(new Date(checkOut) - new Date(checkIn));
    const diffDays = isNaN(diffTime) ? 0 : Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    const estimatedTotal = (room?.price_per_night || 0) * diffDays;

    return (
        <div className="max-w-3xl mx-auto p-6 mt-10 bg-white shadow-xl rounded-lg">
            <h1 className="text-3xl font-bold mb-4">{room?.room_type || 'Phòng'}</h1>
            
            <div className="mb-6">
                <p className="text-gray-700 mb-2">{room?.description}</p>
                <p className="text-gray-600">Sức chứa: <strong>{room?.capacity} người</strong></p>
                <p className="text-2xl font-bold text-green-600 mt-2">
                    {room?.price_per_night ? new Intl.NumberFormat('vi-VN').format(room.price_per_night) : 0} VND / đêm
                </p>
            </div>

            <div className="bg-gray-50 p-4 rounded-lg border border-gray-200">
                <h3 className="font-bold text-lg mb-2 text-indigo-700">Thông tin đặt phòng</h3>
                <div className="grid grid-cols-2 gap-4 mb-4">
                    <div><span className="text-gray-500 block">Nhận phòng:</span> <span className="font-medium">{checkIn || '---'}</span></div>
                    <div><span className="text-gray-500 block">Trả phòng:</span> <span className="font-medium">{checkOut || '---'}</span></div>
                </div>
                <div className="border-t pt-3 flex justify-between items-center">
                    <span className="font-bold text-gray-700">Tổng cộng ({diffDays} đêm):</span>
                    <span className="text-xl font-bold text-indigo-600">{new Intl.NumberFormat('vi-VN').format(estimatedTotal)} VND</span>
                </div>
            </div>
            
            {bookingError && <div className="mt-6 p-3 text-sm text-red-700 bg-red-100 rounded">{bookingError}</div>}
            {bookingSuccess && <div className="mt-6 p-3 text-sm text-green-700 bg-green-100 rounded">{bookingSuccess}</div>}

            <button
                onClick={handleCreateBooking}
                disabled={isBooking || bookingSuccess || !room || diffDays <= 0}
                className="mt-8 w-full py-3 text-white bg-indigo-600 rounded-md hover:bg-indigo-700 disabled:bg-gray-400"
            >
                {isBooking ? 'Đang tạo đơn...' : (bookingSuccess ? 'Đã đặt xong' : (isAuthenticated ? 'Xác nhận Đặt phòng' : 'Đăng nhập để đặt phòng'))}
            </button>
        </div>
    );
};

export default RoomDetailPage;