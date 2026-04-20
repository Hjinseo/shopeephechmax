import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'motion/react';
import { ChevronLeft, ChevronRight, Search, Volume2, MessageSquare, HelpCircle } from 'lucide-react';

export default function HelpCenterScreen() {
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState('');

  const faqs = [
    'Làm thế nào khi đơn hàng của tôi chưa có Tài xế nhận?',
    'Khi nào tôi nhận được tiền hoàn trả?',
    'Làm thế nào khi đơn hàng bị thiếu/sai món?',
    'Làm thế nào khi Tài xế nhấn "hoàn tất đơn hàng" nhưng không giao hàng cho tôi?',
    'Tôi muốn nhận lại đơn hàng vì Tài xế không thể liên hệ được với tôi',
    'Làm thế nào để hủy đơn hàng?',
  ];

  const categories = [
    { id: 'suggest', label: 'Gợi ý', active: true },
    { id: 'payment', label: 'Thanh Toán', active: false },
    { id: 'food', label: 'Đặt đồ ăn & Đi chợ', active: false },
    { id: 'delivery', label: 'Giao hàng hỏa tốc', active: false },
    { id: 'promo', label: 'Khuyến mãi', active: false },
  ];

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
          <h1 className="text-lg font-bold text-gray-900">Trung tâm Trợ giúp</h1>
          <div className="w-10" />
        </div>
      </div>

      {/* Search Bar Section */}
      <div className="bg-[#FF4D2D] py-4">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
            <input
              type="text"
              placeholder="Nhập từ khóa hoặc nội dung cần tìm"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-white rounded-md py-3 pl-10 pr-4 text-sm focus:outline-none shadow-sm"
            />
          </div>
        </div>
      </div>

      {/* Alert Banner */}
      <div className="bg-white border-b border-gray-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex items-center justify-between cursor-pointer hover:bg-gray-50 transition-colors">
          <div className="flex items-center gap-3">
            <div className="w-6 h-6 bg-[#F5A623] rounded-full flex items-center justify-center text-white">
              <Volume2 size={14} />
            </div>
            <span className="text-sm text-gray-700">Không thể thanh toán với Thanh Toán?</span>
          </div>
          <ChevronRight size={18} className="text-gray-300" />
        </div>
      </div>

      {/* My Support Requests */}
      <div className="bg-white mt-3 border-y border-gray-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex items-center justify-between cursor-pointer hover:bg-gray-50 transition-colors">
          <div className="flex items-center gap-3">
            <span className="text-[15px] font-bold text-gray-900">Yêu cầu hỗ trợ của tôi</span>
          </div>
          <div className="flex items-center gap-1 text-gray-400">
            <span className="text-sm">Xem tất cả</span>
            <ChevronRight size={18} />
          </div>
        </div>
      </div>

      {/* FAQs Section */}
      <div className="bg-white mt-3 border-y border-gray-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex items-center justify-between">
          <span className="text-[15px] font-bold text-gray-900">Câu hỏi thường gặp</span>
          <div className="flex items-center gap-1 text-gray-400 cursor-pointer hover:text-gray-600">
            <span className="text-sm">Danh mục</span>
            <ChevronRight size={18} />
          </div>
        </div>

        {/* Categories Chips */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-4 overflow-x-auto no-scrollbar flex gap-3">
          {categories.map((cat) => (
            <button
              key={cat.id}
              className={`whitespace-nowrap px-4 py-2 rounded-md text-sm font-medium transition-colors border ${
                cat.active
                  ? 'bg-white border-[#FF4D2D] text-[#FF4D2D]'
                  : 'bg-gray-100 border-transparent text-gray-600'
              }`}
            >
              {cat.label}
            </button>
          ))}
        </div>

        {/* FAQ List */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {faqs.map((faq, index) => (
            <div
              key={index}
              className={`py-4 cursor-pointer hover:bg-gray-50 transition-colors ${
                index !== faqs.length - 1 ? 'border-b border-gray-100' : ''
              }`}
            >
              <p className="text-[15px] text-gray-700 leading-relaxed">{faq}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Bottom Contact (Optional but good for completeness) */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-8 grid grid-cols-2 gap-4">
        <button className="flex flex-col items-center justify-center bg-white p-4 rounded-xl border border-gray-100 shadow-sm hover:shadow-md transition-all">
          <MessageSquare size={24} className="text-[#FF4D2D] mb-2" />
          <span className="text-sm font-bold text-gray-800">Chat ngay</span>
        </button>
        <button className="flex flex-col items-center justify-center bg-white p-4 rounded-xl border border-gray-100 shadow-sm hover:shadow-md transition-all">
          <HelpCircle size={24} className="text-[#FF4D2D] mb-2" />
          <span className="text-sm font-bold text-gray-800">Email</span>
        </button>
      </div>
    </motion.div>
  );
}
