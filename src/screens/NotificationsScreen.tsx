import React from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'motion/react';
import { Bell, ChevronRight, Gift, Package, Info, CheckCircle } from 'lucide-react';
import { useUser } from '../context/UserContext';

export default function NotificationsScreen() {
  const navigate = useNavigate();
  const { profile, markNotificationAsRead, markAllNotificationsAsRead } = useUser();
  const notifications = profile.notifications || [];

  const getIcon = (type: string) => {
    switch (type) {
      case 'voucher': return Gift;
      case 'order': return Package;
      default: return Info;
    }
  };

  const getRelativeTime = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffInSeconds = Math.floor((now.getTime() - date.getTime()) / 1000);
    
    if (diffInSeconds < 60) return 'Vừa xong';
    if (diffInSeconds < 3600) return `${Math.floor(diffInSeconds / 60)} phút trước`;
    if (diffInSeconds < 86400) return `${Math.floor(diffInSeconds / 3600)} giờ trước`;
    return date.toLocaleDateString('vi-VN');
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="min-h-screen bg-[#F8F9FA] py-12"
    >
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header Section */}
        <div className="flex flex-col gap-8 mb-12">
          <button 
            onClick={() => navigate(-1)}
            className="flex items-center gap-2 text-gray-500 hover:text-[#FF5722] transition-colors w-fit group"
          >
            <div className="w-8 h-8 rounded-full bg-white flex items-center justify-center shadow-sm group-hover:bg-orange-50">
              <ChevronRight size={18} className="rotate-180" />
            </div>
            <span className="font-black text-sm uppercase tracking-widest">Quay lại</span>
          </button>

          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div>
              <div className="flex items-center gap-4 mb-4">
                <div className="w-12 h-12 bg-orange-100 rounded-2xl flex items-center justify-center">
                  <Bell size={24} className="text-[#FF5722]" />
                </div>
                <h1 className="text-4xl font-black text-gray-900">Thông báo</h1>
              </div>
              <p className="text-gray-400 font-bold text-lg">
                Cập nhật những tin tức mới nhất từ hệ thống
              </p>
            </div>
            
            <button 
              onClick={() => {
                markAllNotificationsAsRead();
              }}
              className="flex items-center gap-2 text-sm font-black text-[#FF5722] hover:bg-orange-50 px-4 py-2 rounded-xl transition-all w-fit"
            >
              <CheckCircle size={16} />
              Đánh dấu đã đọc tất cả
            </button>
          </div>
        </div>

        {/* Content */}
        <div className="space-y-4">
          {notifications.length > 0 ? (
            [...notifications].reverse().map((notif) => (
              <motion.div
                key={notif.id}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                whileHover={{ x: 8 }}
                onClick={() => {
                  markNotificationAsRead(notif.id);
                  navigate(`/notification/${notif.id}`, { state: { notification: notif } });
                }}
                className={`bg-white p-6 rounded-[32px] border shadow-sm hover:shadow-xl hover:shadow-orange-100/20 transition-all flex items-start gap-6 cursor-pointer group relative overflow-hidden ${
                  notif.isRead ? 'border-gray-50' : 'border-orange-200 ring-1 ring-orange-100'
                }`}
              >
                {!notif.isRead && (
                  <div className="absolute top-0 right-0 w-16 h-16 pointer-events-none">
                    <div className="absolute top-4 right-4 w-3 h-3 bg-red-500 rounded-full animate-pulse" />
                  </div>
                )}

                <div className={`w-16 h-16 rounded-[24px] flex items-center justify-center shrink-0 transition-transform group-hover:scale-110 ${
                  notif.type === 'voucher' ? 'bg-orange-50 text-[#FF5722]' : 
                  notif.type === 'order' ? 'bg-blue-50 text-blue-500' : 
                  'bg-gray-50 text-gray-400'
                }`}>
                  {React.createElement(getIcon(notif.type), { size: 32 })}
                </div>
                
                <div className="flex-1 min-w-0 py-1">
                  <div className="flex justify-between items-start mb-2">
                    <h3 className={`text-xl font-black transition-colors truncate pr-4 ${
                      notif.isRead ? 'text-gray-900 group-hover:text-[#FF5722]' : 'text-orange-600'
                    }`}>
                      {notif.title}
                    </h3>
                    <span className="text-xs font-black text-gray-300 uppercase tracking-wider whitespace-nowrap">
                      {getRelativeTime(notif.createdAt)}
                    </span>
                  </div>
                  <p className={`font-bold leading-relaxed line-clamp-2 ${
                    notif.isRead ? 'text-gray-500' : 'text-gray-700'
                  }`}>
                    {notif.message}
                  </p>
                </div>
                
                <div className="self-center">
                  <div className="w-10 h-10 rounded-full bg-gray-50 flex items-center justify-center text-gray-300 group-hover:bg-orange-50 group-hover:text-[#FF5722] transition-all">
                    <ChevronRight size={20} />
                  </div>
                </div>
              </motion.div>
            ))
          ) : (
            <div className="bg-white rounded-[64px] py-32 text-center border border-gray-50 shadow-sm">
              <div className="w-32 h-32 bg-gray-50 rounded-[40px] flex items-center justify-center mx-auto mb-8">
                <Bell size={56} className="text-gray-200" />
              </div>
              <h2 className="text-3xl font-black text-gray-900 mb-4">Chưa có thông báo</h2>
              <p className="text-gray-400 font-bold text-lg mb-12 max-w-md mx-auto">
                Chúng tôi sẽ thông báo cho bạn khi có tin tức mới hoặc cập nhật đơn hàng.
              </p>
              <button 
                onClick={() => navigate('/home')}
                className="bg-gray-900 text-white px-10 py-5 rounded-[24px] font-black text-lg hover:bg-[#FF5722] transition-all"
              >
                Quay lại trang chủ
              </button>
            </div>
          )}
        </div>
      </div>
    </motion.div>
  );
}
