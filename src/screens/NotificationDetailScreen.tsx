import React, { useEffect } from 'react';
import { useNavigate, useParams, useLocation } from 'react-router-dom';
import { motion } from 'motion/react';
import { ArrowLeft, Gift, Package, Info, Calendar, Clock, ShoppingBag } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useUser } from '../context/UserContext';

export default function NotificationDetailScreen() {
  const navigate = useNavigate();
  const { id } = useParams();
  const location = useLocation();
  const { totalItems } = useCart();
  const { profile, markNotificationAsRead } = useUser();
  
  const notification = location.state?.notification || profile.notifications?.find(n => n.id === id) || {
    id,
    title: 'Thông báo chi tiết',
    message: 'Nội dung chi tiết của thông báo sẽ được hiển thị tại đây.',
    createdAt: new Date().toISOString(),
    type: 'info',
    isRead: true
  };

  useEffect(() => {
    if (notification.id && !notification.isRead) {
      markNotificationAsRead(notification.id);
    }
  }, [notification.id, notification.isRead, markNotificationAsRead]);

  const getIcon = (type: string) => {
    switch (type) {
      case 'voucher': return Gift;
      case 'order': return Package;
      default: return Info;
    }
  };

  const Icon = getIcon(notification.type);
  const bgColor = notification.type === 'voucher' ? 'bg-orange-50 text-orange-500' : notification.type === 'order' ? 'bg-blue-50 text-blue-500' : 'bg-gray-50 text-gray-500';

  const formatTime = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' });
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('vi-VN');
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="min-h-screen bg-[#F8F9FA] py-12 px-4"
    >
      <div className="max-w-3xl mx-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center gap-4">
            <button 
              onClick={() => navigate(-1)} 
              className="p-3 bg-white hover:bg-gray-100 rounded-2xl transition-all shadow-sm text-gray-600"
            >
              <ArrowLeft size={24} />
            </button>
            <h1 className="text-2xl font-bold text-[#333333]">Chi tiết thông báo</h1>
          </div>
          <button 
            onClick={() => navigate('/cart')} 
            className="relative p-3 bg-white hover:bg-gray-100 rounded-2xl transition-all shadow-sm text-gray-600"
          >
            <ShoppingBag size={22} />
            {totalItems > 0 && (
              <span className="absolute -top-1 -right-1 bg-[#FF5722] text-white text-[10px] w-5 h-5 rounded-full flex items-center justify-center border-2 border-white font-bold">
                {totalItems}
              </span>
            )}
          </button>
        </div>

        <div className="bg-white rounded-[40px] shadow-sm border border-gray-100 overflow-hidden">
          <div className="p-10">
            <div className={`w-20 h-20 rounded-[28px] flex items-center justify-center mb-8 shadow-sm ${bgColor}`}>
              <Icon size={40} />
            </div>
            
            <h2 className="text-3xl font-bold text-[#333333] mb-6 leading-tight">{notification.title}</h2>
            
            <div className="flex items-center gap-6 text-sm text-gray-400 mb-10 pb-8 border-b border-gray-50">
              <div className="flex items-center gap-2">
                <Calendar size={16} className="text-[#FF5722]" />
                <span className="font-medium">{formatDate(notification.createdAt)}</span>
              </div>
              <div className="flex items-center gap-2">
                <Clock size={16} className="text-[#FF5722]" />
                <span className="font-medium">{formatTime(notification.createdAt)}</span>
              </div>
            </div>

            <div className="prose prose-lg text-gray-600 leading-relaxed max-w-none">
              <p className="mb-6 text-lg">{notification.message}</p>
            </div>

            {notification.type === 'voucher' && (
              <div className="mt-12 bg-orange-50 p-10 rounded-[32px] border-2 border-dashed border-orange-200 text-center relative overflow-hidden">
                <div className="absolute -left-4 top-1/2 -translate-y-1/2 w-8 h-8 bg-white rounded-full border-r-2 border-orange-200" />
                <div className="absolute -right-4 top-1/2 -translate-y-1/2 w-8 h-8 bg-white rounded-full border-l-2 border-orange-200" />
                
                <span className="text-xs font-bold text-orange-400 uppercase tracking-[0.2em] block mb-4">Ưu đãi độc quyền</span>
                <div className="text-4xl font-black text-orange-600 mb-8 tracking-widest font-mono">XEM VÍ VOUCHER</div>
                <button 
                  onClick={() => navigate('/vouchers')}
                  className="bg-orange-500 text-white font-bold px-12 py-4 rounded-2xl shadow-xl shadow-orange-100 hover:bg-orange-600 active:scale-95 transition-all"
                >
                  Kiểm tra ví ngay
                </button>
              </div>
            )}

            {notification.type === 'order' && (
              <div className="mt-12">
                <button 
                  onClick={() => navigate('/orders')}
                  className="w-full bg-[#FF5722] text-white font-bold py-5 rounded-2xl shadow-xl shadow-orange-100 hover:bg-[#F4511E] active:scale-95 transition-all flex items-center justify-center gap-3"
                >
                  <Package size={20} />
                  Xem chi tiết đơn hàng của tôi
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </motion.div>
  );
}
