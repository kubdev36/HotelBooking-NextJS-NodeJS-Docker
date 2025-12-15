// pages/admin/rooms.js
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useAuth } from '../../context/AuthContext';
import { useRouter } from 'next/router';

const API_ROOMS_URL = `${process.env.NEXT_PUBLIC_API_BASE_URL}/rooms`;

const AdminRoomsPage = () => {
    const { user, isAuthenticated, isLoading, authHeaders, logout } = useAuth();
    const router = useRouter();
    const [rooms, setRooms] = useState([]);
    const [error, setError] = useState(null);
    const [isFetching, setIsFetching] = useState(true);
    const [newRoom, setNewRoom] = useState({
        room_type: '',
        price_per_night: '',
        capacity: '',
        description: ''
    });
    const [isCreating, setIsCreating] = useState(false);
    const [editingRoom, setEditingRoom] = useState(null); // State for the room being edited
    const [isUpdating, setIsUpdating] = useState(false);

    // Kiểm tra quyền Admin
    useEffect(() => {
        if (isLoading) return;
        if (!isAuthenticated || user?.role !== 'admin') {
            alert("Bạn không có quyền truy cập trang quản trị!");
            router.push('/');
        }
    }, [user, isAuthenticated, isLoading, router]);
    
    // Fetch tất cả phòng (GET /api/rooms)
    const fetchRooms = async () => {
        setIsFetching(true);
        setError(null);
        try {
            const res = await fetch(API_ROOMS_URL); // API GET /api/rooms là Public
            
            let data;
            try { data = await res.json(); } catch (e) { throw new Error('Dữ liệu không hợp lệ.'); }

            if (res.ok) {
                setRooms(data);
            } else {
                setError(data.message || 'Không thể tải danh sách phòng.');
            }
        } catch (err) {
            console.error(err);
            setError(err.message === 'Failed to fetch' ? 'Không thể kết nối Backend.' : err.message);
        } finally {
            setIsFetching(false);
        }
    };

    useEffect(() => {
        if (user?.role === 'admin') {
            fetchRooms();
        }
    }, [user]);
    
    const handleNewRoomChange = (e) => {
        const { name, value } = e.target;
        setNewRoom(prev => ({ ...prev, [name]: value }));
    };

    const handleCreateRoom = async (e) => {
        e.preventDefault();
        setIsCreating(true);
        setError(null);
        try {
            const res = await fetch(API_ROOMS_URL, {
                method: 'POST',
                headers: authHeaders(),
                body: JSON.stringify({
                    ...newRoom,
                    price_per_night: parseFloat(newRoom.price_per_night),
                    capacity: parseInt(newRoom.capacity, 10)
                })
            });
            const data = await res.json();
            if (res.ok) {
                alert('Tạo phòng mới thành công!');
                setNewRoom({ room_type: '', price_per_night: '', capacity: '', description: '' });
                fetchRooms(); // Tải lại danh sách phòng
            } else {
                throw new Error(data.message || 'Tạo phòng thất bại.');
            }
        } catch (err) {
            setError(err.message);
        } finally {
            setIsCreating(false);
        }
    };

    const handleEditClick = (room) => {
        setEditingRoom({ ...room });
    };

    const handleCancelEdit = () => {
        setEditingRoom(null);
    };

    const handleUpdateChange = (e) => {
        const { name, value } = e.target;
        setEditingRoom(prev => ({ ...prev, [name]: value }));
    };

    const handleUpdateRoom = async (e) => {
        e.preventDefault();
        if (!editingRoom) return;

        setIsUpdating(true);
        setError(null);
        try {
            const res = await fetch(`${API_ROOMS_URL}/${editingRoom.room_id}`, {
                method: 'PUT',
                headers: authHeaders(),
                body: JSON.stringify({
                    ...editingRoom,
                    price_per_night: parseFloat(editingRoom.price_per_night),
                    capacity: parseInt(editingRoom.capacity, 10)
                })
            });

            if (!res.ok) {
                const errorData = await res.json().catch(() => ({ message: 'Cập nhật phòng thất bại.' }));
                throw new Error(errorData.message);
            }

            const updatedRoom = await res.json();
            alert('Cập nhật phòng thành công!');
            setRooms(prev => prev.map(r => r.room_id === updatedRoom.room_id ? updatedRoom : r));
            setEditingRoom(null); // Exit editing mode
        } catch (err) {
            setError(err.message);
        } finally {
            setIsUpdating(false);
        }
    };

    // Chức năng Xóa phòng (DELETE /api/rooms/:id)
    const handleDelete = async (roomId) => {
        if (!window.confirm(`Bạn có chắc muốn xóa phòng ID ${roomId} không?`)) return;

        try {
            const res = await fetch(`${API_ROOMS_URL}/${roomId}`, {
                method: 'DELETE',
                headers: authHeaders(), // Cần Token & Admin Role
            });

            if (res.ok) {
                setRooms(prev => prev.filter(r => r.room_id !== roomId));
                alert(`Xóa phòng ID ${roomId} thành công.`);
            } else {
                let data;
                try { data = await res.json(); } catch (e) { data = { message: 'Lỗi server' }; }
                setError(data.message || 'Xóa phòng thất bại.');
            }
        } catch (err) {
            alert('Lỗi kết nối khi xóa phòng.');
        }
    };
    
    if (isLoading || !isAuthenticated || user?.role !== 'admin') {
        return <div className="text-center mt-20">Đang kiểm tra quyền...</div>;
    }

    return (
        <div className="container mx-auto p-6">
            <div className="flex justify-between items-center mb-6">
                <h1 className="text-3xl font-bold text-red-600">Quản Trị Viên</h1>
                <div>
                    <Link href="/" className="text-indigo-600 hover:underline mr-4">← Về trang chủ</Link>
                    <button onClick={logout} className="px-4 py-2 bg-red-500 text-white rounded hover:bg-red-600">Đăng xuất</button>
                </div>
            </div>
            <div className="flex gap-4 mb-6 border-b pb-2">
                <Link href="/admin/rooms" className="font-bold text-blue-800">Quản lý Phòng</Link>
                <Link href="/admin/users" className="text-blue-600 hover:underline">Quản lý Người dùng</Link>
            </div>

            <div className="bg-white p-6 rounded-lg shadow-md mb-8">
                <h2 className="text-2xl font-bold mb-4">Thêm phòng mới</h2>
                <form onSubmit={handleCreateRoom} className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <input name="room_type" value={newRoom.room_type} onChange={handleNewRoomChange} placeholder="Loại phòng (VD: Deluxe)" required className="px-3 py-2 border rounded-md" />
                    <input name="price_per_night" type="number" value={newRoom.price_per_night} onChange={handleNewRoomChange} placeholder="Giá / đêm" required className="px-3 py-2 border rounded-md" />
                    <input name="capacity" type="number" value={newRoom.capacity} onChange={handleNewRoomChange} placeholder="Sức chứa" required className="px-3 py-2 border rounded-md" />
                    <textarea name="description" value={newRoom.description} onChange={handleNewRoomChange} placeholder="Mô tả phòng" className="md:col-span-2 px-3 py-2 border rounded-md"></textarea>
                    <div className="md:col-span-2">
                        <button type="submit" disabled={isCreating} className="w-full md:w-auto px-6 py-2 bg-green-600 text-white rounded-md hover:bg-green-700 disabled:bg-gray-400">
                            {isCreating ? 'Đang tạo...' : 'Tạo phòng'}
                        </button>
                    </div>
                </form>
            </div>
            
            <h2 className="text-2xl mt-8 mb-4">Danh Sách Phòng</h2>
            {isFetching ? <p>Đang tải...</p> : error ? <p className="text-red-500">{error}</p> : (
                <table className="min-w-full bg-white border border-gray-200 shadow-sm">
                    <thead className="bg-gray-100">
                        <tr>
                            <th className="py-3 px-4 border-b text-left font-semibold text-gray-700">Loại Phòng</th>
                            <th className="py-3 px-4 border-b text-left font-semibold text-gray-700">Giá/Đêm</th>
                            <th className="py-3 px-4 border-b text-left font-semibold text-gray-700">Sức chứa</th>
                            <th className="py-3 px-4 border-b text-left font-semibold text-gray-700">Hành động</th>
                        </tr>
                    </thead>
                    <tbody>
                        {rooms.map(room => (
                            editingRoom?.room_id === room.room_id ? (
                                // Editing Row
                                <tr key={room.room_id} className="bg-yellow-50">
                                    <td className="py-2 px-4 border-b"><input name="room_type" value={editingRoom.room_type} onChange={handleUpdateChange} className="w-full px-2 py-1 border rounded" /></td>
                                    <td className="py-2 px-4 border-b"><input name="price_per_night" type="number" value={editingRoom.price_per_night} onChange={handleUpdateChange} className="w-full px-2 py-1 border rounded" /></td>
                                    <td className="py-2 px-4 border-b"><input name="capacity" type="number" value={editingRoom.capacity} onChange={handleUpdateChange} className="w-full px-2 py-1 border rounded" /></td>
                                    <td className="py-2 px-4 border-b">
                                        <button onClick={handleUpdateRoom} disabled={isUpdating} className="text-green-600 hover:text-green-800 mr-3 font-medium">
                                            {isUpdating ? 'Lưu...' : 'Lưu'}
                                        </button>
                                        <button onClick={handleCancelEdit} className="text-gray-600 hover:text-gray-800 font-medium">Hủy</button>
                                    </td>
                                </tr>
                            ) : (
                                // Display Row
                                <tr key={room.room_id} className="border-t hover:bg-gray-50 transition-colors">
                                    <td className="py-3 px-4 border-b">{room.room_type}</td>
                                    <td className="py-3 px-4 border-b font-medium text-green-600">{new Intl.NumberFormat('vi-VN').format(room.price_per_night)} VNĐ</td>
                                    <td className="py-3 px-4 border-b">{room.capacity}</td>
                                    <td className="py-3 px-4 border-b">
                                        <button onClick={() => handleEditClick(room)} className="text-blue-500 hover:text-blue-700 mr-3 font-medium">Sửa</button>
                                        <button onClick={() => handleDelete(room.room_id)} className="text-red-500 hover:text-red-700 font-medium">Xóa</button>
                                    </td>
                                </tr>
                            )
                        ))}
                    </tbody>
                </table>
            )}
        </div>
    );
};

export default AdminRoomsPage;