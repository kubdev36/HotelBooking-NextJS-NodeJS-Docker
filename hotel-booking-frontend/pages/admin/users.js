// pages/admin/users.js
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useAuth } from '../../context/AuthContext';
import { useRouter } from 'next/router';

const API_USERS_URL = `${process.env.NEXT_PUBLIC_API_BASE_URL}/users`;

const AdminUsersPage = () => {
    const { user, isAuthenticated, isLoading, authHeaders, logout } = useAuth();
    const router = useRouter();
    const [users, setUsers] = useState([]);
    const [error, setError] = useState(null);
    const [isFetching, setIsFetching] = useState(true);

    // Admin check
    useEffect(() => {
        if (isLoading) return;
        if (!isAuthenticated || user?.role !== 'admin') {
            alert("Bạn không có quyền truy cập trang quản trị!");
            router.push('/');
        }
    }, [user, isAuthenticated, isLoading, router]);

    // Fetch users
    useEffect(() => {
        if (user?.role !== 'admin') return;

        const fetchUsers = async () => {
            setIsFetching(true);
            setError(null);
            try {
                const res = await fetch(API_USERS_URL, { headers: authHeaders() });
                if (res.status === 401 || res.status === 403) {
                    logout();
                    return;
                }
                const data = await res.json();
                if (res.ok) {
                    setUsers(data);
                } else {
                    throw new Error(data.message || 'Không thể tải danh sách người dùng.');
                }
            } catch (err) {
                setError(err.message === 'Failed to fetch' ? 'Không thể kết nối đến máy chủ.' : err.message);
            } finally {
                setIsFetching(false);
            }
        };

        fetchUsers();
    }, [user, authHeaders, logout]);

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
                <Link href="/admin/rooms" className="text-blue-600 hover:underline">Quản lý Phòng</Link>
                <Link href="/admin/users" className="font-bold text-blue-800">Quản lý Người dùng</Link>
            </div>

            <h2 className="text-2xl mt-8 mb-4">Danh Sách Người Dùng</h2>
            {isFetching ? <p>Đang tải...</p> : error ? <p className="text-red-500">{error}</p> : (
                <table className="min-w-full bg-white border border-gray-200 shadow-sm">
                    <thead className="bg-gray-100">
                        <tr>
                            <th className="py-3 px-4 border-b text-left font-semibold text-gray-700">ID</th>
                            <th className="py-3 px-4 border-b text-left font-semibold text-gray-700">Tên người dùng</th>
                            <th className="py-3 px-4 border-b text-left font-semibold text-gray-700">Email</th>
                            <th className="py-3 px-4 border-b text-left font-semibold text-gray-700">Vai trò</th>
                        </tr>
                    </thead>
                    <tbody>
                        {users.map(u => (
                            <tr key={u.user_id} className="border-t hover:bg-gray-50 transition-colors">
                                <td className="py-3 px-4 border-b">{u.user_id}</td>
                                <td className="py-3 px-4 border-b">{u.username}</td>
                                <td className="py-3 px-4 border-b">{u.email}</td>
                                <td className="py-3 px-4 border-b uppercase font-medium">{u.role}</td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            )}
        </div>
    );
};

export default AdminUsersPage;