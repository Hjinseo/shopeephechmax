import React from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'motion/react';
import { ChevronLeft, Plus, CreditCard, Trash2, Edit2 } from 'lucide-react';
import { useUser } from '../context/UserContext';

export default function CardsScreen() {
  const navigate = useNavigate();
  const { profile, deleteCard } = useUser();

  return (
    <motion.div
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -20 }}
      className="min-h-screen bg-gray-50 flex flex-col"
    >
      {/* Header */}
      <div className="bg-white sticky top-0 z-10 border-b border-gray-100">
        <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between">
          <button onClick={() => navigate(-1)} className="p-2 -ml-2 hover:bg-gray-50 rounded-full transition-colors">
            <ChevronLeft size={24} className="text-gray-800" />
          </button>
          <h1 className="text-lg font-bold text-gray-900">Thẻ Tín dụng/ Ghi nợ</h1>
          <button 
            onClick={() => navigate('/add-card')}
            className="p-2 -mr-2 text-[#FF5722] hover:bg-orange-50 rounded-full transition-colors"
          >
            <Plus size={24} />
          </button>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-4 max-w-7xl mx-auto w-full">
        {profile.cards.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-64 text-gray-400 space-y-4">
            <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center">
              <CreditCard size={32} />
            </div>
            <p className="text-sm">Chưa có thẻ nào được lưu</p>
            <button 
              onClick={() => navigate('/add-card')}
              className="text-[#FF5722] font-bold text-sm"
            >
              Thêm thẻ mới
            </button>
          </div>
        ) : (
          <div className="space-y-4">
            {profile.cards.map((card) => (
              <div 
                key={card.id}
                className="bg-white p-5 rounded-2xl shadow-sm border border-gray-100 flex items-center gap-4"
              >
                <div className="w-12 h-12 bg-orange-50 rounded-xl flex items-center justify-center text-[#FF5722]">
                  <CreditCard size={24} />
                </div>
                <div className="flex-1">
                  <p className="font-bold text-gray-900">•••• •••• •••• {card.cardNumber.slice(-4)}</p>
                  <p className="text-xs text-gray-400 uppercase tracking-wider">{card.cardholderName}</p>
                </div>
                <div className="flex items-center gap-2">
                  <button 
                    onClick={() => navigate(`/edit-card/${card.id}`)}
                    className="p-2 text-gray-400 hover:text-[#FF5722] hover:bg-orange-50 rounded-lg transition-all"
                  >
                    <Edit2 size={18} />
                  </button>
                  <button 
                    onClick={() => deleteCard(card.id)}
                    className="p-2 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-all"
                  >
                    <Trash2 size={18} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </motion.div>
  );
}
