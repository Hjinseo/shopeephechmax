import React, { useState } from 'react';
import { motion } from 'motion/react';
import { X, AlertCircle } from 'lucide-react';

const CANCEL_REASONS = [
  'Thay đổi ý định',
  'Tìm thấy giá tốt hơn',
  'Thời gian chờ đợi quá lâu',
  'Sai địa chỉ giao hàng',
  'Muốn đặt thêm món khác',
  'Lý do khác'
];

interface CancelReasonModalProps {
  onCancel: () => void;
  onConfirm: (reason: string) => void;
}

export const CancelReasonModal: React.FC<CancelReasonModalProps> = ({ onCancel, onConfirm }) => {
  const [selectedReason, setSelectedReason] = useState(CANCEL_REASONS[0]);

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-md z-[60] flex items-center justify-center p-4">
      <motion.div 
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.9, opacity: 0 }}
        className="bg-white rounded-[40px] w-full max-w-md overflow-hidden shadow-2xl"
      >
        <div className="p-8 border-b border-gray-50 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="w-10 h-10 bg-red-50 rounded-xl flex items-center justify-center text-red-500">
              <AlertCircle size={20} />
            </div>
            <h3 className="font-black text-xl text-[#333333]">Huỷ đơn hàng</h3>
          </div>
          <button 
            onClick={onCancel}
            className="p-3 hover:bg-gray-50 rounded-2xl transition-all text-gray-300"
          >
            <X size={24} />
          </button>
        </div>
        
        <div className="p-8 space-y-6">
          <p className="text-sm font-bold text-gray-400 uppercase tracking-widest leading-relaxed">
            Vui lòng chọn lý do huỷ đơn hàng để chúng tôi cải thiện dịch vụ:
          </p>
          <div className="space-y-2">
            {CANCEL_REASONS.map((reason) => (
              <button
                key={reason}
                onClick={() => setSelectedReason(reason)}
                className={`w-full text-left p-4 rounded-2xl text-sm font-bold transition-all border-2 ${
                  selectedReason === reason 
                    ? 'bg-orange-50 border-[#FF5722] text-[#FF5722]' 
                    : 'bg-white border-transparent text-gray-500 hover:bg-gray-50'
                }`}
              >
                {reason}
              </button>
            ))}
          </div>
        </div>

        <div className="p-8 bg-gray-50/50 flex gap-4">
          <button
            onClick={onCancel}
            className="flex-1 py-4 text-gray-400 font-bold hover:text-gray-600 transition-colors"
          >
            Quay lại
          </button>
          <button
            onClick={() => onConfirm(selectedReason)}
            className="flex-1 bg-red-500 text-white py-4 rounded-2xl font-black text-lg shadow-xl shadow-red-100 hover:bg-red-600 transition-all active:scale-95"
          >
            Xác nhận huỷ
          </button>
        </div>
      </motion.div>
    </div>
  );
};
