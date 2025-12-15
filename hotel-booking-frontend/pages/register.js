// pages/register.js
import { useState } from 'react';
import { useRouter } from 'next/router';

const API_REGISTER_URL = `${process.env.NEXT_PUBLIC_API_BASE_URL}/auth/register`;

const RegisterPage = () => {
    const [username, setUsername] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState(null);
    const [success, setSuccess] = useState(null);
    const [isLoading, setIsLoading] = useState(false);
    const router = useRouter();

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError(null); setSuccess(null); setIsLoading(true);

        try {
            const res = await fetch(API_REGISTER_URL, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ username, email, password }),
            });

            let data;
            try {
                data = await res.json();
            } catch (e) {
                throw new Error('Máy chủ trả về dữ liệu không hợp lệ (có thể sai URL hoặc Server lỗi).');
            }

            if (res.ok) {
                setSuccess('Đăng ký thành công! Đang chuyển hướng đến trang Đăng nhập...');
                setTimeout(() => {
                    router.push('/login');
                }, 2000);
            } else {
                const errorMessage = data.message || (data.errors && data.errors[0]?.msg) || 'Đăng ký thất bại';
                setError(errorMessage);
            }
        } catch (err) {
            if (err.name === 'TypeError' || err.message === 'Failed to fetch') {
                setError('Không thể kết nối đến máy chủ. Vui lòng kiểm tra Backend.');
            } else {
                setError(err.message || 'Đã xảy ra lỗi.');
            }
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="flex justify-center items-center min-h-screen bg-gray-100">
            <div className="w-full max-w-md p-8 space-y-6 bg-white rounded shadow-lg">
                <h2 className="text-2xl font-bold text-center">Đăng Ký Tài Khoản</h2>
                
                <form onSubmit={handleSubmit} className="space-y-4">
                    {error && <div className="p-3 text-sm text-red-700 bg-red-100 rounded">{error}</div>}
                    {success && <div className="p-3 text-sm text-green-700 bg-green-100 rounded">{success}</div>}

                    <div>
                        <label className="block text-sm font-medium text-gray-700">Tên người dùng</label>
                        <input type="text" value={username} onChange={(e) => setUsername(e.target.value)} required className="w-full px-3 py-2 mt-1 border rounded-md" />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700">Email</label>
                        <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required className="w-full px-3 py-2 mt-1 border rounded-md" />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700">Mật khẩu</label>
                        <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} required className="w-full px-3 py-2 mt-1 border rounded-md" />
                    </div>
                    <button type="submit" disabled={isLoading} className="w-full py-2 text-white bg-green-600 rounded-md hover:bg-green-700 disabled:bg-green-400">
                        {isLoading ? 'Đang đăng ký...' : 'Đăng Ký'}
                    </button>
                </form>
            </div>
        </div>
    );
};

export default RegisterPage;