// context/AuthContext.js
import { createContext, useContext, useState, useEffect, useCallback, useMemo } from 'react';
import { useRouter } from 'next/router';

const API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL;

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null); 
    const [token, setToken] = useState(null);
    const [isLoading, setIsLoading] = useState(true);
    const router = useRouter();

    useEffect(() => {
        const storedToken = localStorage.getItem('token');
        const storedUser = localStorage.getItem('user');
        
        if (storedToken && storedUser) {
            try {
                const parsedUser = JSON.parse(storedUser);
                setToken(storedToken);
                setUser(parsedUser); 
            } catch (e) {
                localStorage.removeItem('token');
                localStorage.removeItem('user');
            }
        }
        setIsLoading(false);
    }, []);

    const login = useCallback(async (email, password) => {
        try {
            const res = await fetch(`${API_BASE_URL}/auth/login`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email, password }),
            });

            let data;
            try {
                data = await res.json();
            } catch (e) {
                throw new Error('Máy chủ trả về dữ liệu không hợp lệ (có thể do sai URL API).');
            }
            
            if (res.ok) {
                const userData = {
                    user_id: data.user_id,
                    username: data.username,
                    email: data.email,
                    role: data.role // Lấy role để kiểm tra quyền Admin
                };

                localStorage.setItem('token', data.token);
                localStorage.setItem('user', JSON.stringify(userData)); 
                
                setToken(data.token);
                setUser(userData);
                return data;
            } else {
                throw new Error(data.message || 'Đăng nhập thất bại. Vui lòng kiểm tra lại email và mật khẩu.');
            }
        } catch (error) {
            if (error.message === 'Failed to fetch' || error.name === 'TypeError') {
                throw new Error('Không thể kết nối đến máy chủ. Vui lòng kiểm tra xem Backend đã chạy chưa.');
            }
            throw error;
        }
    }, []);
    
    const logout = useCallback(() => {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        setToken(null);
        setUser(null);
        router.push('/login');
    }, [router]);
    
    // Hàm tiện ích để gửi token trong các API call Private
    const authHeaders = useCallback((isJson = true) => {
        const headers = {};
        if (isJson) headers['Content-Type'] = 'application/json';
        if (token) headers['Authorization'] = `Bearer ${token}`;
        return headers;
    }, [token]);

    const value = useMemo(() => ({ user, token, isAuthenticated: !!user, isLoading, login, logout, authHeaders }), [user, token, isLoading, login, logout, authHeaders]);

    return (
        <AuthContext.Provider value={value}>
            {children}
        </AuthContext.Provider>
    );
};

export const useAuth = () => useContext(AuthContext);