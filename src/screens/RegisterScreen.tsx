import React, { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { motion } from 'motion/react';
import { ArrowLeft, User, Phone, Lock as LockIcon, Mail, ShoppingBag } from 'lucide-react';
import { useUser } from '../context/UserContext';

export default function RegisterScreen() {
  const navigate = useNavigate();
  const location = useLocation();
  const { register } = useUser();
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [formData, setFormData] = useState({
    fullName: '',
    phone: '',
    email: '',
    password: '',
    confirmPassword: ''
  });

  const from = location.state?.from || '/home';

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    if (formData.password !== formData.confirmPassword) {
      setErrorMessage('Mật khẩu xác nhận không khớp!');
      return;
    }

    setLoading(true);
    try {
      await register(formData.fullName, formData.email, formData.phone, formData.password);
      navigate(from, { replace: true });
    } catch (error: any) {
      console.error('Registration Error:', error);
      if (error.code === 'auth/email-already-in-use') {
        setErrorMessage('Email này đã được sử dụng. Nếu bạn đã có tài khoản, vui lòng đăng nhập.');
      } else if (error.code === 'auth/weak-password') {
        setErrorMessage('Mật khẩu quá yếu. Vui lòng sử dụng ít nhất 6 ký tự.');
      } else {
        setErrorMessage('Đăng ký thất bại: ' + (error.message || 'Lỗi không xác định'));
      }
    } finally {
      setLoading(false);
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
            Bắt đầu <br />
            <span className="text-orange-200">hành trình mới</span>
          </h2>
          <p className="text-white/80 text-xl font-medium max-w-md">
            Tạo tài khoản ngay để nhận hàng ngàn voucher giảm giá và trải nghiệm dịch vụ giao hàng nhanh chóng.
          </p>
        </div>

        <div className="relative z-10 flex items-center gap-6">
          <div className="flex -space-x-4">
            {[5, 6, 7, 8].map(i => (
              <img 
                key={i}
                src={`https://picsum.photos/seed/user${i}/100/100`} 
                className="w-12 h-12 rounded-full border-4 border-white shadow-lg"
                alt="User"
                referrerPolicy="no-referrer"
              />
            ))}
          </div>
          <p className="text-white font-bold text-sm">Gia nhập cộng đồng sành ăn lớn nhất</p>
        </div>
      </div>

      {/* Right Side: Register Form */}
      <div className="flex-1 flex flex-col justify-center px-8 lg:px-24 py-12">
        <div className="max-w-md w-full mx-auto">
          <div className="lg:hidden flex items-center gap-3 mb-12">
            <div className="w-10 h-10 bg-[#FF5722] rounded-xl flex items-center justify-center shadow-lg shadow-orange-200">
              <ShoppingBag className="text-white" size={24} />
            </div>
            <span className="text-xl font-black text-gray-900 tracking-tighter">ShopeeFake</span>
          </div>

          <button 
            onClick={() => navigate('/login', { state: { from } })}
            className="inline-flex items-center gap-2 text-gray-400 font-bold mb-8 hover:text-[#FF5722] transition-colors"
          >
            <ArrowLeft size={18} /> Quay lại đăng nhập
          </button>

          <h1 className="text-4xl font-black text-gray-900 mb-3 tracking-tight">Tạo tài khoản</h1>
          <p className="text-gray-400 font-bold mb-12">Tham gia cùng chúng tôi để nhận nhiều ưu đãi</p>

          <form onSubmit={handleRegister} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-xs font-black text-gray-400 uppercase tracking-widest mb-3">Họ và tên</label>
                <div className="relative">
                  <User className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                  <input
                    type="text"
                    name="fullName"
                    value={formData.fullName}
                    onChange={handleChange}
                    placeholder="Nguyễn Văn A"
                    className="w-full bg-gray-50 border border-gray-100 rounded-2xl py-4 pl-12 pr-4 font-bold focus:ring-2 focus:ring-[#FF5722] transition-all outline-none"
                    required
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-black text-gray-400 uppercase tracking-widest mb-3">Số điện thoại</label>
                <div className="relative">
                  <Phone className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                  <input
                    type="tel"
                    name="phone"
                    value={formData.phone}
                    onChange={handleChange}
                    placeholder="09xx xxx xxx"
                    className="w-full bg-gray-50 border border-gray-100 rounded-2xl py-4 pl-12 pr-4 font-bold focus:ring-2 focus:ring-[#FF5722] transition-all outline-none"
                    required
                  />
                </div>
              </div>
            </div>

            <div>
              <label className="block text-xs font-black text-gray-400 uppercase tracking-widest mb-3">Email (Tùy chọn)</label>
              <div className="relative">
                <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                <input
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  placeholder="example@gmail.com"
                  className="w-full bg-gray-50 border border-gray-100 rounded-2xl py-4 pl-12 pr-4 font-bold focus:ring-2 focus:ring-[#FF5722] transition-all outline-none"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-black text-gray-400 uppercase tracking-widest mb-3">Mật khẩu</label>
              <div className="relative">
                <LockIcon className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                <input
                  type="password"
                  name="password"
                  value={formData.password}
                  onChange={handleChange}
                  placeholder="••••••••"
                  className="w-full bg-gray-50 border border-gray-100 rounded-2xl py-4 pl-12 pr-4 font-bold focus:ring-2 focus:ring-[#FF5722] transition-all outline-none"
                  required
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-black text-gray-400 uppercase tracking-widest mb-3">Xác nhận mật khẩu</label>
              <div className="relative">
                <LockIcon className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                <input
                  type="password"
                  name="confirmPassword"
                  value={formData.confirmPassword}
                  onChange={handleChange}
                  placeholder="••••••••"
                  className="w-full bg-gray-50 border border-gray-100 rounded-2xl py-4 pl-12 pr-4 font-bold focus:ring-2 focus:ring-[#FF5722] transition-all outline-none"
                  required
                />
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
                'Đăng ký ngay'
              )}
            </button>
          </form>

          <p className="mt-12 text-center text-gray-400 font-bold">
            Đã có tài khoản?{' '}
            <button 
              onClick={() => navigate('/login', { state: { from } })}
              className="text-[#FF5722] font-black hover:underline"
            >
              Đăng nhập ngay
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
              <h3 className="text-2xl font-black text-gray-900 mb-2">Đã có lỗi xảy ra</h3>
              <p className="text-gray-500 font-bold leading-relaxed mb-8">
                {errorMessage}
              </p>
              <button
                onClick={() => setErrorMessage(null)}
                className="w-full bg-gray-900 text-white font-black py-4 rounded-2xl hover:bg-gray-800 transition-all active:scale-95 shadow-xl shadow-gray-200"
              >
                Đã hiểu
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </motion.div>
  );
}
