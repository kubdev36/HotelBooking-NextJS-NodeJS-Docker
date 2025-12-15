// pages/index.js
import { useState } from 'react';
import Link from 'next/link';
import { useAuth } from '../context/AuthContext';

const API_SEARCH_URL = `${process.env.NEXT_PUBLIC_API_BASE_URL}/rooms/search`;

const RoomCard = ({ room, checkIn, checkOut }) => (
    <div className="border p-4 rounded-lg shadow-md bg-white hover:shadow-lg transition-shadow">
        <h3 className="text-xl font-bold text-indigo-700">{room.room_type} (Max: {room.capacity})</h3>
        <p className="text-gray-600 my-2">{room.description ? room.description.substring(0, 100) + '...' : 'Mô tả đang cập nhật'}</p>
        <p className="text-2xl font-extrabold text-green-600">
            {new Intl.NumberFormat('vi-VN').format(room.price_per_night)} VND / đêm
        </p>
        <Link 
            href={`/rooms/${room.room_id}?checkIn=${checkIn}&checkOut=${checkOut}`}
            className="mt-3 block text-center py-2 bg-indigo-500 text-white rounded-md hover:bg-indigo-600"
        >
            Xem & Đặt phòng
        </Link>
    </div>
);

const HomePage = () => {
    const { user, isAuthenticated, logout } = useAuth();
    const [checkIn, setCheckIn] = useState('');
    const [checkOut, setCheckOut] = useState('');
    const [roomType, setRoomType] = useState('');
    const [availableRooms, setAvailableRooms] = useState([]);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState(null);

    const handleSearch = async (e) => {
        e.preventDefault();
        setError(null); setAvailableRooms([]); setIsLoading(true);

        if (!checkIn || !checkOut) {
            setError("Vui lòng chọn đầy đủ ngày nhận và ngày trả phòng.");
            setIsLoading(false);
            return;
        }

        try {
            const params = new URLSearchParams({ checkIn, checkOut });
            if (roomType) params.append('type', roomType);

            const res = await fetch(`${API_SEARCH_URL}?${params.toString()}`);
            
            let data;
            try {
                data = await res.json();
            } catch (e) {
                throw new Error('Dữ liệu từ máy chủ không hợp lệ.');
            }
            
            if (res.ok) {
                setAvailableRooms(data);
            } else {
                setError(data.message || 'Lỗi tìm kiếm phòng.');
            }
        } catch (err) {
            if (err.name === 'TypeError' || err.message === 'Failed to fetch') {
                setError('Không thể kết nối đến máy chủ.');
            } else {
                setError(err.message || 'Lỗi không xác định.');
            }
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="container mx-auto p-6">
            <div className="flex justify-between items-center mb-8">
                <h1 className="text-3xl font-bold text-indigo-600">Hotel Booking</h1>
                <div className="flex items-center gap-4">
                    {isAuthenticated ? (
                        <>
                            <span className="hidden md:inline">Xin chào, <b>{user?.username}</b></span>
                            {user?.role !== 'admin' && <Link href="/profile" className="text-blue-600 hover:underline">Lịch sử đặt phòng</Link>}
                            {user?.role === 'admin' && (<>
                                <Link href="/admin/rooms" className="text-red-600 hover:underline">QL Phòng</Link>
                                <Link href="/admin/users" className="text-red-600 hover:underline">QL Người dùng</Link>
                            </>)}
                            <button onClick={logout} className="px-3 py-1 bg-red-500 text-white rounded hover:bg-red-600 transition-colors">Đăng xuất</button>
                        </>
                    ) : (
                        <>
                            <Link href="/login" className="text-indigo-600 hover:underline font-medium">Đăng nhập</Link>
                            <Link href="/register" className="px-4 py-2 bg-indigo-600 text-white rounded hover:bg-indigo-700 transition-colors">Đăng ký</Link>
                        </>
                    )}
                </div>
            </div>

            <form onSubmit={handleSearch} className="grid grid-cols-1 md:grid-cols-4 gap-4 p-6 bg-white rounded-lg shadow-xl mb-10">
                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Ngày nhận phòng</label>
                    <input type="date" value={checkIn} onChange={(e) => setCheckIn(e.target.value)} required className="w-full px-3 py-2 border rounded-md" />
                </div>
                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Ngày trả phòng</label>
                    <input type="date" value={checkOut} onChange={(e) => setCheckOut(e.target.value)} required className="w-full px-3 py-2 border rounded-md" />
                </div>
                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Loại phòng (Tùy chọn)</label>
                    <select value={roomType} onChange={(e) => setRoomType(e.target.value)} className="w-full px-3 py-2 border rounded-md bg-white">
                        <option value="">Tất cả loại phòng</option>
                        <option value="Standard">Standard</option>
                        <option value="Deluxe">Deluxe</option>
                        <option value="Suite">Suite</option>
                    </select>
                </div>
                <div className="flex items-end">
                    <button type="submit" disabled={isLoading} className="w-full py-2 bg-indigo-600 text-white font-bold rounded-md hover:bg-indigo-700 disabled:bg-indigo-400">
                        {isLoading ? 'Đang tìm...' : 'Tìm Kiếm'}
                    </button>
                </div>
            </form>

            {error && <div className="text-center text-red-500 mb-4">{error}</div>}
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {isLoading ? (
                    <p className="md:col-span-3 text-center">Đang tìm kiếm phòng...</p>
                ) : availableRooms.length > 0 ? (
                    availableRooms.map(room => <RoomCard key={room.room_id} room={room} checkIn={checkIn} checkOut={checkOut} />)
                ) : (
                    !error && <p className="md:col-span-3 text-center text-gray-500">Hãy tìm kiếm để xem phòng trống.</p>
                )}
            </div>
        </div>
    );
};

export default HomePage;