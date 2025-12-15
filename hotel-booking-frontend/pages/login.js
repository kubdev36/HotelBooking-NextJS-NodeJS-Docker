// pages/login.js
import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { useRouter } from 'next/router';

const LoginPage = () => {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState(null);
    const { login, isLoading: authLoading, isAuthenticated } = useAuth();
    const [isLoading, setIsLoading] = useState(false);
    const router = useRouter();

    // Nếu đã đăng nhập, chuyển hướng khỏi trang login
    useEffect(() => {
        if (!authLoading && isAuthenticated) {
            router.push('/'); 
        }
    }, [authLoading, isAuthenticated, router]);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError(null);
        setIsLoading(true);
        try {
            await login(email, password); 
            // Logic chuyển hướng về trang chủ hoặc trang profile đã nằm trong AuthContext
        } catch (err) {
            setError(err.message || 'Đã xảy ra lỗi không xác định.');
        } finally {
            setIsLoading(false);
        }
    };

    if (!authLoading && isAuthenticated) return null; // Tránh flash nội dung khi đang redirect

    return (
        <div className="flex justify-center items-center min-h-screen bg-gray-100">
            <div className="w-full max-w-md p-8 space-y-6 bg-white rounded shadow-lg">
                <h2 className="text-2xl font-bold text-center">Đăng Nhập</h2>
                <form onSubmit={handleSubmit} className="space-y-4">
                    {error && (<div className="p-3 text-sm text-red-700 bg-red-100 rounded">{error}</div>)}
                    <div>
                        <label className="block text-sm font-medium text-gray-700">Email</label>
                        <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required className="w-full px-3 py-2 mt-1 border rounded-md" />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700">Mật khẩu</label>
                        <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} required className="w-full px-3 py-2 mt-1 border rounded-md" />
                    </div>
                    <button type="submit" disabled={isLoading} className="w-full py-2 text-white bg-indigo-600 rounded-md hover:bg-indigo-700 disabled:bg-indigo-400">
                        {isLoading ? 'Đang tải...' : 'Đăng nhập'}
                    </button>
                </form>
                <p className="text-sm text-center text-gray-600">
                    Chưa có tài khoản? <a href="/register" className="text-indigo-600 hover:underline">Đăng ký</a>
                </p>
            </div>
        </div>
    );
};

export default LoginPage;