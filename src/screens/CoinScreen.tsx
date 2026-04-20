import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'motion/react';
import { useUser } from '../context/UserContext';
import { ChevronLeft, Info } from 'lucide-react';

export default function CoinScreen() {
  const navigate = useNavigate();
  const { profile } = useUser();
  const [activeTab, setActiveTab] = useState<'all' | 'earn' | 'spend'>('all');

  const filteredHistory = profile.coinHistory.filter(item => {
    if (activeTab === 'all') return true;
    return item.type === activeTab;
  });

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
          <h1 className="text-lg font-bold text-gray-900">Shopee Xu</h1>
          <div className="w-10" />
        </div>
      </div>

      {/* Coin Summary Card */}
      <div className="bg-[#FFF8E1] border-b border-[#FFE082]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <span className="text-4xl font-bold text-[#F5A623]">{profile.coins}</span>
            <span className="text-sm text-[#F5A623] font-medium mt-2">Xu khả dụng</span>
          </div>
          <button className="bg-[#F5A623] text-white px-4 py-2 rounded text-sm font-bold hover:bg-[#E69516] transition-colors">
            Cách nhận Xu
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div className="bg-white border-b border-gray-100 sticky top-16 z-10">
        <div className="max-w-7xl mx-auto flex px-4 sm:px-6 lg:px-8">
          <div className="flex w-full max-w-md">
            <button
              onClick={() => setActiveTab('all')}
              className={`flex-1 py-4 text-sm font-bold transition-all relative ${
                activeTab === 'all' ? 'text-orange-500' : 'text-gray-500'
              }`}
            >
              Tất cả
              {activeTab === 'all' && (
                <motion.div
                  layoutId="activeTabCoins"
                  className="absolute bottom-0 left-0 right-0 h-0.5 bg-orange-500"
                />
              )}
            </button>
            <button
              onClick={() => setActiveTab('earn')}
              className={`flex-1 py-4 text-sm font-bold transition-all relative ${
                activeTab === 'earn' ? 'text-orange-500' : 'text-gray-500'
              }`}
            >
              Đã nhận
              {activeTab === 'earn' && (
                <motion.div
                  layoutId="activeTabCoins"
                  className="absolute bottom-0 left-0 right-0 h-0.5 bg-orange-500"
                />
              )}
            </button>
            <button
              onClick={() => setActiveTab('spend')}
              className={`flex-1 py-4 text-sm font-bold transition-all relative ${
                activeTab === 'spend' ? 'text-orange-500' : 'text-gray-500'
              }`}
            >
              Đã dùng
              {activeTab === 'spend' && (
                <motion.div
                  layoutId="activeTabCoins"
                  className="absolute bottom-0 left-0 right-0 h-0.5 bg-orange-500"
                />
              )}
            </button>
          </div>
        </div>
      </div>

      {/* History List */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
          {filteredHistory.map((item, index) => (
            <div 
              key={item.id} 
              className={`flex items-center justify-between p-4 ${
                index !== filteredHistory.length - 1 ? 'border-b border-gray-50' : ''
              }`}
            >
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-[#FF4D2D] rounded-lg flex items-center justify-center flex-shrink-0">
                  <div className="w-8 h-8 bg-white/20 rounded-full flex items-center justify-center">
                    <span className="text-white font-bold text-lg">S</span>
                  </div>
                </div>
                <div>
                  <h3 className="text-[15px] font-medium text-gray-900">{item.title}</h3>
                  <p className="text-xs text-gray-400 mt-1">{item.date}</p>
                </div>
              </div>
              <div className={`text-lg font-bold ${item.type === 'earn' ? 'text-[#F5A623]' : 'text-gray-600'}`}>
                {item.amount > 0 ? `+${item.amount}` : item.amount}
              </div>
            </div>
          ))}

          {filteredHistory.length === 0 && (
            <div className="flex flex-col items-center justify-center py-20 text-center">
              <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center mb-4">
                <Info size={32} className="text-gray-300" />
              </div>
              <p className="text-gray-500 font-bold">Chưa có lịch sử giao dịch</p>
            </div>
          )}
        </div>
      </div>
    </motion.div>
  );
}
