import React from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'motion/react';
import { ChevronLeft, ChevronRight } from 'lucide-react';

export default function PaymentScreen() {
  const navigate = useNavigate();

  const paymentOptions = [
    { id: 'shopeepay', label: 'Thanh Toán' },
    { id: 'card', label: 'Thẻ Tín dụng/ Ghi nợ' },
  ];

  return (
    <motion.div
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -20 }}
      className="min-h-screen bg-gray-50"
    >
      {/* Header */}
      <div className="bg-white sticky top-0 z-10 border-b border-gray-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <button onClick={() => navigate(-1)} className="p-2 -ml-2 hover:bg-gray-50 rounded-full transition-colors">
            <ChevronLeft size={24} className="text-gray-800" />
          </button>
          <h1 className="text-lg font-bold text-gray-900">Thanh toán</h1>
          <div className="w-10" />
        </div>
      </div>

      {/* Payment Options List */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
          {paymentOptions.map((option, index) => (
            <button
              key={option.id}
              onClick={() => option.id === 'card' ? navigate('/cards') : null}
              className={`w-full flex items-center justify-between p-5 hover:bg-gray-50 transition-colors ${
                index !== paymentOptions.length - 1 ? 'border-b border-gray-50' : ''
              }`}
            >
              <span className="text-[15px] font-medium text-gray-800">{option.label}</span>
              <ChevronRight size={18} className="text-gray-300" />
            </button>
          ))}
        </div>
      </div>
    </motion.div>
  );
}
