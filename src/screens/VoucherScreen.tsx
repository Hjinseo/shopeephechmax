import React, { useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { motion } from 'motion/react';
import { useUser } from '../context/UserContext';
import { ChevronLeft, Store, Info, UtensilsCrossed, ShoppingBag } from 'lucide-react';
import { Voucher } from '../types';

export default function VoucherScreen() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const isSelectMode = searchParams.get('select') === 'true';
  const targetRestaurantId = searchParams.get('restaurantId');
  const targetSlot = searchParams.get('slot'); // 'global' or 'restaurant'
  const { profile } = useUser();
  const [activeTab, setActiveTab] = useState<'all' | 'food' | 'shipping' | 'used'>('all');

  const filteredVouchers = profile.vouchers.filter(v => {
    const isVoucherUsed = v.isUsed || (v.usageCount !== undefined && v.maxUsage !== undefined && v.usageCount >= v.maxUsage);
    
    // If in used tab, only show used ones
    if (activeTab === 'used') {
      return isVoucherUsed;
    }

    // For other tabs, only show available (not used) ones
    if (isVoucherUsed) return false;

    let matchesTab = true;
    if (activeTab !== 'all') {
      matchesTab = v.type === activeTab;
    }
    
    if (isSelectMode) {
      if (targetSlot === 'global') {
        // Only show vouchers that are for all restaurants
        return matchesTab && !v.restaurantId;
      }
      if (targetSlot === 'restaurant' && targetRestaurantId) {
        // Only show vouchers for this specific restaurant
        return matchesTab && v.restaurantId === targetRestaurantId;
      }
      
      // Fallback for old behavior
      if (targetRestaurantId && !targetSlot) {
        return matchesTab && (!v.restaurantId || v.restaurantId === targetRestaurantId);
      }
    }
    
    return matchesTab;
  });

  const handleUseVoucher = (voucher: Voucher) => {
    if (isSelectMode) {
      const slotParam = targetSlot ? `&slot=${targetSlot}` : '';
      navigate(`/cart?voucherId=${voucher.id}${slotParam}`, { replace: true });
    } else {
      navigate('/home');
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -20 }}
      className="min-h-screen bg-gray-50 pb-10"
    >
      {/* Header */}
      <div className="bg-white sticky top-0 z-10 border-b border-gray-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <button onClick={() => navigate(-1)} className="p-2 -ml-2 hover:bg-gray-50 rounded-full transition-colors">
            <ChevronLeft size={24} className="text-gray-800" />
          </button>
          <h1 className="text-lg font-bold text-gray-900">Ví Voucher</h1>
          <button className="text-sm font-medium text-gray-600 hover:text-orange-500 transition-colors">
            Lịch sử
          </button>
        </div>

        {/* Tabs */}
        <div className="max-w-7xl mx-auto flex border-t border-gray-50 px-4 sm:px-6 lg:px-8">
          <div className="flex w-full max-w-md">
            <button
              onClick={() => setActiveTab('all')}
              className={`flex-1 py-3 text-sm font-bold transition-all relative ${
                activeTab === 'all' ? 'text-orange-500' : 'text-gray-500'
              }`}
            >
              Tất cả
              {activeTab === 'all' && (
                <motion.div
                  layoutId="activeTab"
                  className="absolute bottom-0 left-0 right-0 h-0.5 bg-orange-500"
                />
              )}
            </button>
            <button
              onClick={() => setActiveTab('food')}
              className={`flex-1 py-3 text-sm font-bold transition-all relative ${
                activeTab === 'food' ? 'text-orange-500' : 'text-gray-500'
              }`}
            >
              Giảm giá món
              {activeTab === 'food' && (
                <motion.div
                  layoutId="activeTab"
                  className="absolute bottom-0 left-0 right-0 h-0.5 bg-orange-500"
                />
              )}
            </button>
            <button
              onClick={() => setActiveTab('shipping')}
              className={`flex-1 py-3 text-sm font-bold transition-all relative ${
                activeTab === 'shipping' ? 'text-orange-500' : 'text-gray-500'
              }`}
            >
              Phí vận chuyển
              {activeTab === 'shipping' && (
                <motion.div
                  layoutId="activeTab"
                  className="absolute bottom-0 left-0 right-0 h-0.5 bg-orange-500"
                />
              )}
            </button>
            <button
              onClick={() => setActiveTab('used')}
              className={`flex-1 py-3 text-sm font-bold transition-all relative ${
                activeTab === 'used' ? 'text-orange-500' : 'text-gray-500'
              }`}
            >
              Đã dùng
              {activeTab === 'used' && (
                <motion.div
                  layoutId="activeTab"
                  className="absolute bottom-0 left-0 right-0 h-0.5 bg-orange-500"
                />
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Voucher List */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredVouchers.map((voucher) => {
            const isVoucherUsed = (profile.vouchers.find(v => v.id === voucher.id) as any)?.isUsed || 
              (voucher.usageCount !== undefined && voucher.maxUsage !== undefined && voucher.usageCount >= voucher.maxUsage);

            return (
              <motion.div
                key={voucher.id}
                layout
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className={`flex bg-white rounded-xl shadow-md overflow-hidden border border-gray-100 h-40 hover:shadow-lg transition-shadow ${
                  isVoucherUsed ? 'grayscale' : ''
                }`}
              >
              {/* Left Section */}
              <div className={`w-28 flex flex-col items-center justify-center text-white relative ${
                isVoucherUsed ? 'bg-gray-400' : (voucher.restaurantId ? 'bg-[#FF5722]' : 'bg-[#EE4D2D]')
              }`}>
                <div className="w-14 h-14 bg-white/20 rounded-xl flex items-center justify-center mb-2">
                  {voucher.restaurantId ? <Store size={28} /> : <ShoppingBag size={28} />}
                </div>
                <span className="text-[10px] font-black text-center px-1 uppercase tracking-tighter">
                  {isVoucherUsed ? 'Hết lượt' : (voucher.restaurantId ? 'Đối tác' : 'ShopeeFake')}
                </span>
              
              {/* Ticket notches */}
              <div className="absolute top-0 -right-2 w-4 h-4 bg-gray-50 rounded-full" />
              <div className="absolute bottom-0 -right-2 w-4 h-4 bg-gray-50 rounded-full" />
              <div className="absolute top-1/2 -right-1 -translate-y-1/2 flex flex-col gap-1.5">
                {[...Array(8)].map((_, i) => (
                  <div key={i} className="w-1 h-1 bg-gray-50 rounded-full" />
                ))}
              </div>
            </div>

            {/* Right Section */}
            <div className="flex-1 p-4 flex flex-col justify-between relative">
              <div>
                <h3 className="text-[13px] font-bold text-gray-900 line-clamp-2 leading-tight mb-1">
                  {voucher.title}
                </h3>
                {voucher.restaurantName && (
                  <div className="flex items-center gap-1 text-[11px] text-blue-600 font-bold mb-1">
                    <Store size={12} />
                    {voucher.restaurantName}
                  </div>
                )}
                <p className="text-[11px] text-gray-500 font-medium mb-2">
                  {voucher.description}
                </p>
                <div className="inline-block px-2 py-0.5 bg-orange-50 text-[10px] text-orange-500 font-bold border border-orange-100 rounded">
                  {voucher.usageCount !== undefined && voucher.maxUsage !== undefined ? (
                    `Lượt dùng: ${voucher.usageCount}/${voucher.maxUsage}`
                  ) : (
                    'Ưu đãi có hạn'
                  )}
                </div>
              </div>

              <div className="flex items-end justify-between">
                <div className="flex flex-col">
                  <span className="text-[10px] text-gray-400 font-medium">
                    HSD: {voucher.expiryDate} <span className="text-blue-500 ml-1">Điều kiện</span>
                  </span>
                </div>
                {!isVoucherUsed && (
                  <button 
                    onClick={() => handleUseVoucher(voucher)}
                    className="px-4 py-2 border border-orange-500 text-orange-500 text-xs font-bold rounded-md hover:bg-orange-50 transition-colors"
                  >
                    {isSelectMode ? 'Chọn' : 'Dùng ngay'}
                  </button>
                )}
                {isVoucherUsed && (
                  <div className="px-4 py-2 bg-gray-100 text-gray-400 text-xs font-bold rounded-md">
                    Hết lượt
                  </div>
                )}
              </div>
            </div>
          </motion.div>
        ); })}
      </div>

      {filteredVouchers.length === 0 && (
          <div className="flex flex-col items-center justify-center py-20 text-center">
            <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center mb-4">
              <Info size={32} className="text-gray-300" />
            </div>
            <p className="text-gray-500 font-bold">Bạn chưa có voucher nào ở mục này</p>
          </div>
        )}
      </div>
    </motion.div>
  );
}
