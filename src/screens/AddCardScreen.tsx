import React, { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { motion } from 'motion/react';
import { ChevronLeft, Camera, HelpCircle } from 'lucide-react';
import { useUser } from '../context/UserContext';
import { Card } from '../types';

export default function AddCardScreen() {
  const navigate = useNavigate();
  const { id } = useParams();
  const { profile, addCard, updateCard } = useUser();
  const [error, setError] = useState<string | null>(null);
  
  const existingCard = id ? profile.cards.find(c => c.id === id) : null;

  const [formData, setFormData] = useState<Omit<Card, 'id'>>({
    cardNumber: existingCard?.cardNumber || '',
    expiryDate: existingCard?.expiryDate || '',
    cvv: existingCard?.cvv || '',
    cardholderName: existingCard?.cardholderName || '',
    billingAddress: existingCard?.billingAddress || '',
    postalCode: existingCard?.postalCode || '',
    type: existingCard?.type || 'visa'
  });

  const isFormValid = formData.cardNumber.trim() !== '' && 
                     formData.expiryDate.trim() !== '' && 
                     formData.cvv.trim() !== '' && 
                     formData.cardholderName.trim() !== '';

  const handleSave = () => {
    if (!isFormValid) {
      setError('Vui lòng điền đầy đủ thông tin thẻ bắt buộc');
      return;
    }

    try {
      if (id) {
        updateCard(id, formData);
      } else {
        addCard(formData);
      }
      navigate('/cards', { replace: true });
    } catch (err) {
      setError('Có lỗi xảy ra khi lưu thẻ. Vui lòng thử lại.');
      console.error(err);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 20 }}
      className="min-h-screen bg-white flex flex-col"
    >
      {/* Header */}
      <div className="bg-white sticky top-0 z-10 border-b border-gray-100">
        <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between">
          <button onClick={() => navigate(-1)} className="p-2 -ml-2 hover:bg-gray-50 rounded-full transition-colors">
            <ChevronLeft size={24} className="text-[#FF5722]" />
          </button>
          <h1 className="text-lg font-bold text-gray-900">{id ? 'Sửa thẻ' : 'Thêm thẻ mới'}</h1>
          <div className="w-10" />
        </div>
      </div>

      <div className="flex-1 overflow-y-auto pb-32">
        <div className="max-w-7xl mx-auto px-4 py-6 space-y-8">
          {error && (
            <div className="bg-red-50 text-red-500 p-4 rounded-xl text-sm font-bold border border-red-100">
              {error}
            </div>
          )}
          {/* Card Info Section */}
          <section className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold text-gray-900">Thông tin thẻ</h2>
              <div className="flex items-center gap-2 grayscale opacity-60 scale-75 origin-right">
                <span className="font-bold text-blue-800 italic">VISA</span>
                <div className="flex -space-x-1">
                  <div className="w-4 h-4 rounded-full bg-red-500" />
                  <div className="w-4 h-4 rounded-full bg-yellow-500 opacity-80" />
                </div>
                <span className="font-bold text-blue-900 border border-blue-900 px-1 rounded-sm text-[10px]">JCB</span>
                <span className="font-bold text-blue-400 text-[10px]">AMEX</span>
              </div>
            </div>

            <div className="space-y-4">
              {/* Card Number */}
              <div className="relative">
                <input
                  type="text"
                  placeholder="Số thẻ"
                  value={formData.cardNumber}
                  onChange={(e) => setFormData(prev => ({ ...prev, cardNumber: e.target.value }))}
                  className="w-full px-4 py-4 bg-white border border-gray-200 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent transition-all outline-none"
                />
                <button type="button" className="absolute right-4 top-1/2 -translate-y-1/2 text-[#FF5722]">
                  <Camera size={20} />
                </button>
              </div>

              {/* Expiry and CVV */}
              <div className="grid grid-cols-2 gap-4">
                <input
                  type="text"
                  placeholder="Ngày hết hạn (TT/NN)"
                  value={formData.expiryDate}
                  onChange={(e) => setFormData(prev => ({ ...prev, expiryDate: e.target.value }))}
                  className="w-full px-4 py-4 bg-white border border-gray-200 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent transition-all outline-none"
                />
                <div className="relative">
                  <input
                    type="password"
                    placeholder="Mã CVV"
                    value={formData.cvv}
                    onChange={(e) => setFormData(prev => ({ ...prev, cvv: e.target.value }))}
                    className="w-full px-4 py-4 bg-white border border-gray-200 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent transition-all outline-none"
                  />
                  <button type="button" className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400">
                    <HelpCircle size={18} />
                  </button>
                </div>
              </div>

              {/* Cardholder Name */}
              <input
                type="text"
                placeholder="Họ và tên chủ thẻ"
                value={formData.cardholderName}
                onChange={(e) => setFormData(prev => ({ ...prev, cardholderName: e.target.value }))}
                className="w-full px-4 py-4 bg-white border border-gray-200 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent transition-all outline-none"
              />
            </div>
          </section>

          {/* Billing Address Section */}
          <section className="space-y-4 pt-4 border-t border-gray-100">
            <h2 className="text-lg font-bold text-gray-900">Địa chỉ nhận thư</h2>
            <div className="space-y-4">
              <input
                type="text"
                placeholder="Địa chỉ"
                value={formData.billingAddress}
                onChange={(e) => setFormData(prev => ({ ...prev, billingAddress: e.target.value }))}
                className="w-full px-4 py-4 bg-white border border-gray-200 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent transition-all outline-none"
              />
              <input
                type="text"
                placeholder="Mã bưu chính"
                value={formData.postalCode}
                onChange={(e) => setFormData(prev => ({ ...prev, postalCode: e.target.value }))}
                className="w-full px-4 py-4 bg-white border border-gray-200 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent transition-all outline-none"
              />
            </div>
          </section>

          {/* Verification Note */}
          <div className="bg-gray-50 -mx-4 px-4 py-4 text-xs text-gray-400 leading-relaxed">
            Giao dịch xác thực: 1.000đ (Số tiền sẽ được hoàn lại khi quá trình xác thực hoàn tất)
          </div>
        </div>
      </div>

      {/* Footer Button */}
      <div className="p-4 bg-white border-t border-gray-100 sticky bottom-0">
        <button
          onClick={handleSave}
          disabled={!isFormValid}
          className={`w-full py-4 rounded-lg font-bold transition-all ${
            isFormValid 
              ? 'bg-[#FF5722] text-white shadow-lg shadow-orange-100 active:scale-[0.98]' 
              : 'bg-gray-100 text-gray-400 cursor-not-allowed'
          }`}
        >
          Hoàn thành
        </button>
      </div>
    </motion.div>
  );
}
