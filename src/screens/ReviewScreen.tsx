import React, { useState } from 'react';
import { useNavigate, useParams, useLocation } from 'react-router-dom';
import { motion } from 'motion/react';
import { ArrowLeft, Star, Camera, Send, CheckCircle2 } from 'lucide-react';
import { useOrders } from '../context/OrderContext';

export default function ReviewScreen() {
  const navigate = useNavigate();
  const { orderId } = useParams();
  const { submitReview } = useOrders();
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState('');
  const [isSubmitted, setIsSubmitted] = useState(false);

  const handleSubmit = () => {
    if (rating === 0 || !orderId) return;
    
    submitReview(orderId, rating, comment);
    setIsSubmitted(true);
    setTimeout(() => {
      navigate('/orders');
    }, 2000);
  };

  if (isSubmitted) {
    return (
      <div className="min-h-screen bg-[#F8F9FA] flex flex-col items-center justify-center p-6 text-center">
        <motion.div
          initial={{ scale: 0, rotate: -10 }}
          animate={{ scale: 1, rotate: 0 }}
          transition={{ type: 'spring', damping: 12 }}
          className="w-24 h-24 bg-green-100 rounded-[32px] flex items-center justify-center mb-8 shadow-lg shadow-green-100"
        >
          <CheckCircle2 size={48} className="text-green-500" />
        </motion.div>
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
        >
          <h2 className="text-3xl font-bold text-[#333333] mb-3">Cảm ơn bạn đã đánh giá!</h2>
          <p className="text-gray-500 text-lg max-w-md mx-auto">
            Ý kiến của bạn là động lực để chúng tôi hoàn thiện dịch vụ mỗi ngày. Chúc bạn một ngày thật tuyệt vời!
          </p>
        </motion.div>
      </div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="min-h-screen bg-[#F8F9FA] py-12 px-4"
    >
      <div className="max-w-3xl mx-auto">
        {/* Header */}
        <div className="flex items-center gap-4 mb-8">
          <button 
            onClick={() => navigate(-1)} 
            className="p-3 bg-white hover:bg-gray-100 rounded-2xl transition-all shadow-sm text-gray-600"
          >
            <ArrowLeft size={24} />
          </button>
          <div>
            <h1 className="text-2xl font-bold text-[#333333]">Đánh giá đơn hàng</h1>
            <p className="text-sm text-gray-500">Mã đơn: <span className="font-bold text-[#FF5722]">{orderId}</span></p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-8">
          {/* Main Review Form */}
          <div className="md:col-span-8 space-y-6">
            <div className="bg-white p-8 rounded-[40px] shadow-sm border border-gray-100">
              <div className="text-center mb-10">
                <h2 className="text-xl font-bold text-[#333333] mb-3">Bạn thấy món ăn thế nào?</h2>
                <p className="text-gray-500">Hãy chia sẻ trải nghiệm của bạn để giúp quán cải thiện nhé!</p>
              </div>
              
              <div className="flex justify-center gap-4 mb-10">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    onMouseEnter={() => {}} // Could add hover effect
                    onClick={() => setRating(star)}
                    className="transition-all hover:scale-110 active:scale-125 group"
                  >
                    <Star
                      size={48}
                      className={`transition-all duration-300 ${
                        star <= rating 
                          ? 'text-yellow-400 fill-yellow-400 drop-shadow-md' 
                          : 'text-gray-100 group-hover:text-yellow-200'
                      }`}
                    />
                  </button>
                ))}
              </div>

              <div className="space-y-4">
                <label className="text-sm font-bold text-[#333333] ml-2">Nhận xét của bạn</label>
                <textarea
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  placeholder="Món ăn có ngon không? Giao hàng có nhanh không?..."
                  className="w-full bg-gray-50 border-2 border-transparent focus:border-[#FF5722]/20 focus:bg-white rounded-[24px] p-6 text-base min-h-[180px] transition-all outline-none resize-none"
                />
              </div>
            </div>

            {/* Photo Upload */}
            <div className="bg-white p-8 rounded-[40px] shadow-sm border border-gray-100">
              <div className="flex items-center justify-between mb-6">
                <h3 className="font-bold text-[#333333] flex items-center gap-2">
                  <Camera size={20} className="text-[#FF5722]" />
                  Thêm hình ảnh
                </h3>
                <span className="text-xs text-gray-400 font-medium italic">(Không bắt buộc)</span>
              </div>
              <div className="flex flex-wrap gap-4">
                <button className="w-24 h-24 bg-gray-50 rounded-[24px] border-2 border-dashed border-gray-200 flex flex-col items-center justify-center text-gray-400 hover:bg-gray-100 hover:border-[#FF5722]/30 hover:text-[#FF5722] transition-all group">
                  <Camera size={28} className="group-hover:scale-110 transition-transform" />
                  <span className="text-[11px] mt-2 font-bold">Thêm ảnh</span>
                </button>
                {/* Placeholder for uploaded images */}
              </div>
            </div>
          </div>

          {/* Sidebar: Submit & Info */}
          <div className="md:col-span-4 space-y-6">
            <div className="bg-white p-8 rounded-[40px] shadow-sm border border-gray-100 sticky top-24">
              <div className="mb-8">
                <h3 className="font-bold text-[#333333] mb-4">Lưu ý</h3>
                <ul className="space-y-3">
                  <li className="flex gap-3 text-sm text-gray-500">
                    <div className="w-1.5 h-1.5 bg-[#FF5722] rounded-full mt-1.5 shrink-0" />
                    Đánh giá của bạn sẽ được hiển thị công khai.
                  </li>
                  <li className="flex gap-3 text-sm text-gray-500">
                    <div className="w-1.5 h-1.5 bg-[#FF5722] rounded-full mt-1.5 shrink-0" />
                    Hãy đánh giá trung thực để giúp cộng đồng.
                  </li>
                </ul>
              </div>

              <button
                onClick={handleSubmit}
                disabled={rating === 0}
                className={`w-full py-5 rounded-[24px] font-bold flex items-center justify-center gap-3 transition-all shadow-xl ${
                  rating > 0 
                    ? 'bg-[#FF5722] text-white shadow-orange-100 hover:bg-[#F4511E] active:scale-95' 
                    : 'bg-gray-100 text-gray-400 cursor-not-allowed'
                }`}
              >
                <Send size={20} />
                Gửi đánh giá
              </button>
              
              {rating === 0 && (
                <p className="text-[11px] text-center text-gray-400 mt-4 italic">
                  Vui lòng chọn số sao để gửi đánh giá
                </p>
              )}
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
