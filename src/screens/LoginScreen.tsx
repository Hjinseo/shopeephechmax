import React, { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { motion } from 'motion/react';
import { ShoppingBag, Mail, Lock as LockIcon, Eye, EyeOff } from 'lucide-react';
import { useUser } from '../context/UserContext';

export default function LoginScreen() {
  const navigate = useNavigate();
  const location = useLocation();
  const { login, loginWithEmail, loginWithGoogle, register } = useUser();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [showPassword, setShowPassword] = useState(false);

  const from = location.state?.from || '/home';

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.includes('@')) {
      setErrorMessage('Vui lòng nhập email hợp lệ.');
      return;
    }
    if (password.length < 6) {
      setErrorMessage('Mật khẩu phải có ít nhất 6 ký tự.');
      return;
    }

    setLoading(true);
    try {
      await loginWithEmail(email, password);
      navigate(from, { replace: true });
    } catch (error: any) {
      console.error('Login Error:', error);
      let msg = 'Đăng nhập thất bại. ';
      
      if (error.code === 'auth/user-not-found' || error.code === 'auth/wrong-password' || error.code === 'auth/invalid-credential') {
        msg += 'Email hoặc mật khẩu không chính xác.';
      } else if (error.code === 'auth/user-locked') {
        msg += 'Tài khoản của bạn đã bị khóa. Vui lòng liên hệ quản trị viên.';
      } else if (error.code === 'auth/too-many-requests') {
        msg += 'Tài khoản đã bị tạm khóa do nhập sai nhiều lần. Vui lòng thử lại sau.';
      } else if (error.code === 'auth/operation-not-allowed') {
        msg += 'Đăng nhập bằng Email/Mật khẩu chưa được bật trong Firebase Console.';
      } else {
        msg += error.message || 'Lỗi không xác định';
      }
      
      setErrorMessage(msg);
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleLogin = async () => {
    try {
      await loginWithGoogle();
      navigate(from, { replace: true });
    } catch (error: any) {
      console.error('Login failed:', error);
      setErrorMessage('Đăng nhập bằng Google thất bại. Vui lòng thử lại.');
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="min-h-screen bg-white flex flex-col lg:flex-row"
    >
      {/* Left Side: Image/Branding */}
      <div className="hidden lg:flex lg:w-1/2 bg-gradient-to-br from-[#FF5722] to-[#FF8A65] p-20 flex-col justify-between relative overflow-hidden">
        <div className="absolute top-0 right-0 w-96 h-96 bg-white/10 rounded-full -mr-32 -mt-32 blur-3xl" />
        <div className="absolute bottom-0 left-0 w-64 h-64 bg-white/10 rounded-full -ml-24 -mb-24 blur-3xl" />
        
        <div className="relative z-10">
          <div className="flex items-center gap-3 mb-12">
            <div className="w-12 h-12 bg-white rounded-2xl flex items-center justify-center shadow-xl">
              <ShoppingBag className="text-[#FF5722]" size={28} />
            </div>
            <span className="text-2xl font-black text-white tracking-tighter">ShopeeFake</span>
          </div>
          
          <h2 className="text-6xl font-black text-white leading-tight mb-8">
            Món ngon <br />
            <span className="text-orange-200">đang đợi bạn</span>
          </h2>
          <p className="text-white/80 text-xl font-medium max-w-md">
            Đăng nhập ngay để khám phá hàng ngàn ưu đãi hấp dẫn từ các nhà hàng yêu thích của bạn.
          </p>
        </div>

        <div className="relative z-10 flex items-center gap-6">
          <div className="flex -space-x-4">
            {[1, 2, 3, 4].map(i => (
              <img 
                key={i}
                src={`https://picsum.photos/seed/user${i}/100/100`} 
                className="w-12 h-12 rounded-full border-4 border-white shadow-lg"
                alt="User"
                referrerPolicy="no-referrer"
              />
            ))}
          </div>
          <p className="text-white font-bold text-sm">Hơn 1 triệu người dùng đã tin tưởng</p>
        </div>
      </div>

      {/* Right Side: Login Form */}
      <div className="flex-1 flex flex-col justify-center px-8 lg:px-24 py-12">
        <div className="max-w-md w-full mx-auto">
          <div className="lg:hidden flex items-center gap-3 mb-12">
            <div className="w-10 h-10 bg-[#FF5722] rounded-xl flex items-center justify-center shadow-lg shadow-orange-200">
              <ShoppingBag className="text-white" size={24} />
            </div>
            <span className="text-xl font-black text-gray-900 tracking-tighter">ShopeeFake</span>
          </div>

          <h1 className="text-4xl font-black text-gray-900 mb-3 tracking-tight">Chào mừng trở lại!</h1>
          <p className="text-gray-400 font-bold mb-6">Vui lòng nhập thông tin để tiếp tục</p>
          
          <form onSubmit={handleLogin} className="space-y-6">
            <div>
              <label className="block text-xs font-black text-gray-400 uppercase tracking-widest mb-3">Email</label>
              <div className="relative">
                <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                <input
                  type="email"
                  placeholder="example@gmail.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full bg-gray-50 border border-gray-100 rounded-2xl py-4 pl-12 pr-4 font-bold focus:ring-2 focus:ring-[#FF5722] transition-all outline-none"
                  required
                />
              </div>
            </div>
            <div>
              <div className="flex justify-between items-center mb-3">
                <label className="block text-xs font-black text-gray-400 uppercase tracking-widest">Mật khẩu</label>
              </div>
              <div className="relative">
                <LockIcon className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                <input
                  type={showPassword ? "text" : "password"}
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full bg-gray-50 border border-gray-100 rounded-2xl py-4 pl-12 pr-12 font-bold focus:ring-2 focus:ring-[#FF5722] transition-all outline-none"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 transition-colors"
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-[#FF5722] text-white font-black py-5 rounded-2xl mt-4 shadow-xl shadow-orange-100 hover:bg-[#E64A19] transition-all active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
            >
              {loading ? (
                <div className="w-6 h-6 border-2 border-white border-t-transparent rounded-full animate-spin" />
              ) : (
                'Đăng nhập ngay'
              )}
            </button>
          </form>

          <div className="relative my-10">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-gray-100"></div>
            </div>
            <div className="relative flex justify-center text-xs uppercase tracking-widest font-black">
              <span className="bg-white px-4 text-gray-400">Hoặc đăng nhập bằng</span>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <button 
              onClick={handleGoogleLogin}
              className="flex items-center justify-center gap-3 border-2 border-gray-50 py-4 rounded-2xl font-bold text-gray-600 hover:bg-gray-50 transition-all"
            >
              <img src="https://www.google.com/favicon.ico" className="w-5 h-5" alt="Google" />
              Google
            </button>
            <button className="flex items-center justify-center gap-3 border-2 border-gray-50 py-4 rounded-2xl font-bold text-gray-600 hover:bg-gray-50 transition-all">
              <img src="https://www.facebook.com/favicon.ico" className="w-5 h-5" alt="Facebook" />
              Facebook
            </button>
          </div>

          <p className="mt-12 text-center text-gray-400 font-bold">
            Chưa có tài khoản?{' '}
            <button 
              onClick={() => navigate('/register', { state: { from } })}
              className="text-[#FF5722] font-black hover:underline"
            >
              Đăng ký ngay
            </button>
          </p>
        </div>
      </div>

      {/* Error Modal */}
      {errorMessage && (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center p-4 z-[100] backdrop-blur-sm">
          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="bg-white rounded-[32px] w-full max-w-sm overflow-hidden shadow-2xl"
          >
            <div className="p-8 text-center">
              <div className="w-20 h-20 bg-red-50 rounded-full flex items-center justify-center mx-auto mb-6">
                <LockIcon className="text-red-500" size={36} />
              </div>
              <h3 className="text-2xl font-black text-gray-900 mb-2">Đăng nhập thất bại</h3>
              <p className="text-gray-500 font-bold leading-relaxed mb-8">
                {errorMessage}
              </p>
              <button
                onClick={() => setErrorMessage(null)}
                className="w-full bg-gray-900 text-white font-black py-4 rounded-2xl hover:bg-gray-800 transition-all active:scale-95 shadow-xl shadow-gray-200"
              >
                Thử lại ngay
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </motion.div>
  );
}
