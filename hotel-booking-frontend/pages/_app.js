// pages/_app.js
import '../globals.css';
import { AuthProvider } from '../context/AuthContext';
import { useEffect } from 'react';

function MyApp({ Component, pageProps }) {
  useEffect(() => {
    if (!process.env.NEXT_PUBLIC_API_BASE_URL) {
      console.error('⚠️ CẢNH BÁO: Biến môi trường NEXT_PUBLIC_API_BASE_URL chưa được tìm thấy. Hãy kiểm tra file .env.local và khởi động lại server.');
    }
  }, []);

  return (
    <AuthProvider>
      <Component {...pageProps} />
    </AuthProvider>
  );
}

export default MyApp;