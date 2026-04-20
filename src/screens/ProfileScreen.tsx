import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'motion/react';
import { UserProfile } from '../types';
import { useCart } from '../context/CartContext';
import { useUser } from '../context/UserContext';
import { ShoppingBag, Settings, ChevronRight, CreditCard, MapPin, Gift, HelpCircle, LogOut, User, Star, Camera, Edit2, Check, Wallet } from 'lucide-react';

const SidebarItem = ({ icon: Icon, label, isActive, onClick, color = "text-gray-600" }: { icon: any, label: string, isActive?: boolean, onClick?: () => void, color?: string }) => (
  <button
    onClick={onClick}
    className={`w-full flex items-center justify-between p-4 rounded-2xl mb-2 transition-all group ${
      isActive ? 'bg-orange-50 border border-orange-100 shadow-sm' : 'hover:bg-gray-50'
    }`}
  >
    <div className="flex items-center gap-4">
      <div className={`w-10 h-10 rounded-xl flex items-center justify-center transition-all ${
        isActive ? 'bg-[#FF5722] text-white' : `bg-gray-100 ${color} group-hover:bg-white group-hover:shadow-sm`
      }`}>
        <Icon size={20} />
      </div>
      <span className={`font-bold text-sm ${isActive ? 'text-[#FF5722]' : 'text-gray-600'}`}>{label}</span>
    </div>
    <ChevronRight size={18} className={`transition-all ${isActive ? 'text-[#FF5722] translate-x-1' : 'text-gray-300 group-hover:text-gray-400'}`} />
  </button>
);

export default function ProfileScreen() {
  const navigate = useNavigate();
  const { totalItems } = useCart();
  const { profile, updateProfile, logout, isLoggedIn } = useUser();
  const [isEditing, setIsEditing] = useState(false);
  const [editData, setEditData] = useState<UserProfile>(profile);
  const [activeTab, setActiveTab] = useState('profile');

  const [isUpdating, setIsUpdating] = useState(false);

  const handleSave = async () => {
    setIsUpdating(true);
    try {
      await updateProfile(editData);
      setIsEditing(false);
    } catch (error) {
      console.error('Error saving profile:', error);
      alert('Có lỗi xảy ra khi lưu thông tin. Vui lòng thử lại.');
    } finally {
      setIsUpdating(false);
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="min-h-screen bg-[#F8F9FA] pb-24"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8">
        {/* Breadcrumbs */}
        <nav className="flex items-center gap-2 text-sm text-gray-500 mb-8">
          <button onClick={() => navigate('/home')} className="hover:text-[#FF5722]">Trang chủ</button>
          <span>/</span>
          <span className="text-gray-900 font-medium">Tài khoản của tôi</span>
        </nav>

        <div className="flex flex-col lg:flex-row gap-8">
          {/* Sidebar */}
          <div className="lg:w-1/4">
            <div className="bg-white p-6 rounded-[32px] shadow-sm border border-gray-100 sticky top-24">
              <div className="flex items-center gap-4 mb-8 pb-6 border-b border-gray-50">
                <div className="relative">
                  <img 
                    src={profile.avatar} 
                    className="w-14 h-14 rounded-full object-cover border-2 border-white shadow-md" 
                    alt="Avatar" 
                    referrerPolicy="no-referrer"
                  />
                  <div className="absolute -bottom-1 -right-1 w-5 h-5 bg-green-500 rounded-full border-2 border-white" />
                </div>
                <div>
                  <h2 className="font-black text-gray-900 line-clamp-1">{profile.name || 'Khách'}</h2>
                  <p className="text-xs text-gray-400 font-bold uppercase tracking-wider">{isLoggedIn ? 'Thành viên' : 'Khách'}</p>
                </div>
              </div>

              <div className="space-y-1">
                <SidebarItem 
                  icon={User} 
                  label="Hồ sơ của tôi" 
                  isActive={activeTab === 'profile'} 
                  onClick={() => setActiveTab('profile')} 
                />
                <SidebarItem 
                  icon={ShoppingBag} 
                  label="Đơn hàng của tôi" 
                  onClick={() => navigate('/orders')} 
                />
                <SidebarItem 
                  icon={MapPin} 
                  label="Địa chỉ nhận hàng" 
                  isActive={activeTab === 'address'} 
                  onClick={() => navigate('/address')} 
                />
                <SidebarItem 
                  icon={CreditCard} 
                  label="Thanh Toán" 
                  isActive={activeTab === 'wallet'} 
                  onClick={() => navigate('/payment')} 
                />
                <SidebarItem 
                  icon={Star} 
                  label="Đánh giá của tôi" 
                  color="text-yellow-500" 
                  onClick={() => navigate('/orders', { state: { initialTab: 'Đánh giá' } })} 
                />
                <SidebarItem 
                  icon={Gift} 
                  label="Kho Voucher" 
                  color="text-orange-500" 
                  isActive={activeTab === 'vouchers'} 
                  onClick={() => navigate('/vouchers')} 
                />
                <SidebarItem 
                  icon={Star} 
                  label="Shopee Xu" 
                  color="text-yellow-500" 
                  onClick={() => navigate('/coins')} 
                />
                <SidebarItem 
                  icon={HelpCircle} 
                  label="Trung tâm hỗ trợ" 
                  isActive={activeTab === 'help'} 
                  onClick={() => navigate('/help')} 
                />
              </div>

              <button
                onClick={isLoggedIn ? handleLogout : () => navigate('/login')}
                className={`w-full mt-8 flex items-center gap-4 p-4 font-bold rounded-2xl transition-all group ${
                  isLoggedIn ? 'text-red-500 hover:bg-red-50' : 'text-[#FF5722] hover:bg-orange-50'
                }`}
              >
                <div className={`w-10 h-10 rounded-xl flex items-center justify-center group-hover:bg-white group-hover:shadow-sm transition-all ${
                  isLoggedIn ? 'bg-red-50' : 'bg-orange-50'
                }`}>
                  {isLoggedIn ? <LogOut size={20} /> : <User size={20} />}
                </div>
                <span className="text-sm">{isLoggedIn ? 'Đăng xuất' : 'Đăng nhập'}</span>
              </button>
            </div>
          </div>

          {/* Main Content */}
          <div className="lg:w-3/4">
            <div className="bg-white p-8 lg:p-12 rounded-[40px] shadow-sm border border-gray-100 min-h-[600px]">
              {activeTab === 'profile' && (
                <motion.div
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                >
                  <div className="flex justify-between items-center mb-12">
                    <div>
                      <h1 className="text-3xl font-black text-gray-900 mb-2">Hồ sơ của tôi</h1>
                      <p className="text-gray-400 font-medium">Quản lý thông tin hồ sơ để bảo mật tài khoản</p>
                    </div>
                    {!isEditing && (
                      <button 
                        onClick={() => setIsEditing(true)}
                        className="flex items-center gap-2 px-6 py-3 bg-gray-100 text-gray-600 font-bold rounded-2xl hover:bg-gray-200 transition-all"
                      >
                        <Edit2 size={18} /> Chỉnh sửa
                      </button>
                    )}
                  </div>

                  <div className="flex flex-col md:flex-row gap-12">
                    {/* Profile Form */}
                    <div className="flex-1 space-y-8">
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                        <div>
                          <label className="block text-sm font-black text-gray-400 uppercase tracking-widest mb-3">Họ và tên</label>
                          {isEditing ? (
                            <input 
                              type="text" 
                              value={editData.name}
                              onChange={(e) => setEditData({...editData, name: e.target.value})}
                              className="w-full bg-gray-50 border border-gray-100 rounded-2xl p-4 font-bold focus:ring-2 focus:ring-[#FF5722] focus:border-transparent transition-all"
                            />
                          ) : (
                            <p className="text-lg font-bold text-gray-800 p-4 bg-gray-50 rounded-2xl border border-gray-50">{profile.name || 'Chưa cập nhật'}</p>
                          )}
                        </div>
                        <div>
                          <label className="block text-sm font-black text-gray-400 uppercase tracking-widest mb-3">Số điện thoại</label>
                          {isEditing ? (
                            <input 
                              type="text" 
                              value={editData.phone}
                              onChange={(e) => setEditData({...editData, phone: e.target.value})}
                              className="w-full bg-gray-50 border border-gray-100 rounded-2xl p-4 font-bold focus:ring-2 focus:ring-[#FF5722] focus:border-transparent transition-all"
                            />
                          ) : (
                            <p className="text-lg font-bold text-gray-800 p-4 bg-gray-50 rounded-2xl border border-gray-50">{profile.phone || 'Chưa cập nhật'}</p>
                          )}
                        </div>
                      </div>

                      <div>
                        <label className="block text-sm font-black text-gray-400 uppercase tracking-widest mb-3">Email</label>
                        {isEditing ? (
                          <input 
                            type="email" 
                            value={editData.email}
                            onChange={(e) => setEditData({...editData, email: e.target.value})}
                            className="w-full bg-gray-50 border border-gray-100 rounded-2xl p-4 font-bold focus:ring-2 focus:ring-[#FF5722] focus:border-transparent transition-all"
                          />
                        ) : (
                          <p className="text-lg font-bold text-gray-800 p-4 bg-gray-50 rounded-2xl border border-gray-50">{profile.email || 'Chưa cập nhật'}</p>
                        )}
                      </div>

                      {isEditing && (
                        <div className="flex gap-4 pt-4">
                          <button 
                            onClick={handleSave}
                            disabled={isUpdating}
                            className="flex-1 bg-[#FF5722] text-white font-black py-4 rounded-2xl flex items-center justify-center gap-2 shadow-xl shadow-orange-100 hover:bg-[#F4511E] transition-all disabled:opacity-70"
                          >
                            {isUpdating ? (
                              <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                            ) : (
                              <>
                                <Check size={20} /> Lưu thay đổi
                              </>
                            )}
                          </button>
                          <button 
                            onClick={() => {
                              setIsEditing(false);
                              setEditData(profile);
                            }}
                            className="px-8 bg-gray-100 text-gray-500 font-black py-4 rounded-2xl hover:bg-gray-200 transition-all"
                          >
                            Huỷ
                          </button>
                        </div>
                      )}
                    </div>

                    {/* Avatar Section */}
                    <div className="md:w-64 flex flex-col items-center">
                      <div className="relative group cursor-pointer">
                        <img 
                          src={profile.avatar} 
                          className="w-48 h-48 rounded-full object-cover border-8 border-white shadow-2xl group-hover:opacity-90 transition-all" 
                          alt="Avatar" 
                          referrerPolicy="no-referrer"
                        />
                        <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all">
                          <div className="w-12 h-12 bg-black/50 backdrop-blur-md rounded-full flex items-center justify-center text-white">
                            <Camera size={24} />
                          </div>
                        </div>
                        <button className="absolute bottom-4 right-4 w-12 h-12 bg-[#FF5722] rounded-full flex items-center justify-center text-white border-4 border-white shadow-xl hover:scale-110 transition-all">
                          <Camera size={20} />
                        </button>
                      </div>
                    </div>
                  </div>

                  {/* Wallet Summary */}
                  <div className="mt-16 grid grid-cols-1 md:grid-cols-2 gap-8">
                    <button 
                      onClick={() => navigate('/payment')}
                      className="bg-orange-50/50 p-8 rounded-[32px] border border-orange-100/50 flex items-center justify-between hover:bg-orange-100/50 transition-all text-left"
                    >
                      <div>
                        <p className="text-xs text-orange-400 font-black uppercase tracking-widest mb-2">Thanh Toán</p>
                        <h4 className="text-3xl font-black text-gray-900">{isLoggedIn ? (profile.walletBalance || 0).toLocaleString('vi-VN') + 'đ' : '0đ'}</h4>
                      </div>
                      <div className="w-16 h-16 bg-white rounded-2xl flex items-center justify-center text-[#FF5722] shadow-sm">
                        <Wallet size={32} />
                      </div>
                    </button>
                    <button 
                      onClick={() => navigate('/coins')}
                      className="bg-yellow-50/50 p-8 rounded-[32px] border border-yellow-100/50 flex items-center justify-between hover:bg-yellow-100/50 transition-all text-left"
                    >
                      <div>
                        <p className="text-xs text-yellow-600/60 font-black uppercase tracking-widest mb-2">Shopee Xu</p>
                        <h4 className="text-3xl font-black text-yellow-600">{isLoggedIn ? profile.coins.toLocaleString() : '0'} Xu</h4>
                      </div>
                      <div className="w-16 h-16 bg-white rounded-2xl flex items-center justify-center text-yellow-500 shadow-sm">
                        <Star size={32} className="fill-yellow-500" />
                      </div>
                    </button>
                  </div>
                </motion.div>
              )}

              {activeTab !== 'profile' && (
                <div className="flex flex-col items-center justify-center h-full text-center py-20">
                  <div className="w-32 h-32 bg-gray-50 rounded-full flex items-center justify-center mb-8">
                    <Settings size={64} className="text-gray-200" />
                  </div>
                  <h2 className="text-2xl font-black text-gray-800 mb-4">Tính năng đang phát triển</h2>
                  <p className="text-gray-400 max-w-md mx-auto">Chúng tôi đang nỗ lực hoàn thiện tính năng này để mang lại trải nghiệm tốt nhất cho bạn.</p>
                  <button 
                    onClick={() => setActiveTab('profile')}
                    className="mt-8 px-8 py-4 bg-[#FF5722] text-white font-black rounded-2xl shadow-xl shadow-orange-100 hover:bg-[#F4511E] transition-all"
                  >
                    Quay lại Hồ sơ
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
