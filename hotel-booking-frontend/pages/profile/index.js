// pages/profile/index.js
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useAuth } from '../../context/AuthContext';
import { useRouter } from 'next/router';

const API_PROFILE_URL = `${process.env.NEXT_PUBLIC_API_BASE_URL}/users/profile`;
const API_BOOKINGS_URL = `${process.env.NEXT_PUBLIC_API_BASE_URL}/bookings`;

const ProfilePage = () => {
    const { user, isAuthenticated, isLoading, authHeaders, logout } = useAuth();
    const [profileData, setProfileData] = useState(null);
    const [bookings, setBookings] = useState([]);
    const [fetchError, setFetchError] = useState(null);
    const [isCancelling, setIsCancelling] = useState(false);
    const [isFetchingData, setIsFetchingData] = useState(true);
    const router = useRouter();

    useEffect(() => {
        if (isLoading || !isAuthenticated) {
            if (!isLoading && !isAuthenticated) router.push('/login');
            return;
        }

        const fetchProtectedData = async () => {
            try {
                // 1. Fetch Profile
                const profileRes = await fetch(API_PROFILE_URL, { headers: authHeaders() });
                if (profileRes.status === 401) return logout();
                if (profileRes.ok) setProfileData(await profileRes.json());

                // 2. Fetch Bookings
                // Thử gọi theo user_id (chuẩn RESTful hơn /my)
                let bookingsUrl = `${API_BOOKINGS_URL}?user_id=${user.user_id}`;
                
                // Nếu bạn chắc chắn Backend dùng endpoint /my, hãy bỏ comment dòng dưới:
                // bookingsUrl = `${API_BOOKINGS_URL}/my`;

                const bookingsRes = await fetch(bookingsUrl, { headers: authHeaders() });
                if (bookingsRes.ok) setBookings(await bookingsRes.json());

            } catch (err) {
                console.error(err);
                setFetchError(err.message === 'Failed to fetch' ? 'Không thể kết nối đến máy chủ.' : 'Lỗi tải dữ liệu.');
            } finally {
                setIsFetchingData(false);
            }
        };

        fetchProtectedData();
    }, [isAuthenticated, isLoading, router, logout, authHeaders]); 

    const handleCancelBooking = async (bookingId) => {
        if (!window.confirm("Bạn có chắc chắn muốn hủy đơn đặt phòng này?")) return;
        setIsCancelling(true); setFetchError(null);

        try {
            const res = await fetch(`${API_BOOKINGS_URL}/${bookingId}/cancel`, {
                method: 'PUT',
                headers: authHeaders(),
            });

            const data = await res.json();

            if (res.ok) {
                setBookings(prev => prev.map(b => 
                    b.booking_id === bookingId ? { ...b, status: 'cancelled' } : b
                ));
                alert('Hủy đơn đặt phòng thành công!');
            } else {
                setFetchError(data.message || 'Hủy đơn đặt phòng thất bại.');
            }

        } catch (err) {
            setFetchError(err.message === 'Failed to fetch' ? 'Không thể kết nối đến máy chủ.' : err.message);
        } finally {
            setIsCancelling(false);
        }
    };

    if (isLoading || !isAuthenticated) return <div className="text-center mt-20">Đang tải...</div>;
    
    return (
        <div className="max-w-4xl mx-auto p-6 mt-10">
            <div className="flex justify-between items-center mb-6">
                <h1 className="text-3xl font-bold">Trang Cá Nhân</h1>
                <Link href="/" className="text-indigo-600 hover:underline">← Quay lại Trang chủ</Link>
            </div>
            {profileData && (
                <div className="bg-white p-6 rounded-lg shadow-md border border-gray-100">
                    <p className="text-lg mb-2"><strong>Tên người dùng:</strong> {profileData.username}</p>
                    <p className="text-lg mb-2"><strong>Email:</strong> {profileData.email}</p>
                    <p className="text-lg"><strong>Vai trò:</strong> <span className="uppercase text-indigo-600 font-bold">{user?.role}</span></p>
                </div>
            )}

            {user?.role !== 'admin' && (
                <>
                    <h2 className="text-2xl font-bold mt-10 mb-4">Lịch Sử Đặt Phòng</h2>
                    {fetchError && <div className="text-red-500 mb-4">{fetchError}</div>}
                    
                    <div className="space-y-4">
                        {isFetchingData ? <p className="text-gray-500">Đang tải lịch sử...</p> : bookings.length === 0 && !fetchError && <p className="text-gray-500">Bạn chưa có đơn đặt phòng nào.</p>}
                        {bookings.map((booking) => (
                            <div key={booking.booking_id} className="p-4 border rounded-lg shadow-sm flex justify-between items-center">
                                <div>
                                    <p className="font-bold text-lg">Mã đơn: #{booking.booking_id}</p>
                                    <p className="text-gray-600">Phòng ID: {booking.room_id}</p>
                                    <p className="text-sm text-gray-500">
                                        {new Date(booking.check_in_date).toLocaleDateString('vi-VN')} - {new Date(booking.check_out_date).toLocaleDateString('vi-VN')}
                                    </p>
                                    <p className="font-bold text-indigo-600 mt-1">{new Intl.NumberFormat('vi-VN').format(booking.total_price)} VND</p>
                                    <p className={`text-sm font-medium ${booking.status === 'confirmed' ? 'text-green-600' : 'text-red-500'}`}>
                                        {booking.status === 'confirmed' ? 'Đã xác nhận' : 'Đã hủy'}
                                    </p>
                                </div>
                                {booking.status === 'confirmed' && (
                                    <button 
                                        onClick={() => handleCancelBooking(booking.booking_id)}
                                        disabled={isCancelling}
                                        className="ml-4 px-3 py-1 text-sm text-white bg-red-500 rounded hover:bg-red-600 disabled:bg-gray-400"
                                    >
                                        {isCancelling ? 'Đang hủy...' : 'Hủy Đơn'}
                                    </button>
                                )}
                            </div>
                        ))}
                    </div>
                </>
            )}
            
            <button onClick={logout} className="mt-8 py-2 px-4 bg-red-600 text-white rounded">Đăng Xuất</button>
        </div>
    );
};

export default ProfilePage;