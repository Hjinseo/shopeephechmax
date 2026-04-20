import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  ArrowLeft, Package, Truck, CheckCircle2, 
  MapPin, Phone, ChevronRight, X, Clock, ShoppingBag 
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { Order } from '../../types';

const StatusStep = ({ icon: Icon, label, isActive, isCompleted, isCancelled }: { icon: any, label: string, isActive: boolean, isCompleted: boolean, isCancelled?: boolean }) => (
  <div className="flex items-center gap-4 relative">
    <div className={`w-12 h-12 rounded-full flex items-center justify-center z-10 transition-colors duration-500 ${
      isCancelled ? 'bg-red-500 text-white' : isCompleted ? 'bg-green-500 text-white' : isActive ? 'bg-[#FF5722] text-white' : 'bg-gray-100 text-gray-400'
    }`}>
      <Icon size={24} />
    </div>
    <div className="flex flex-col">
      <span className={`font-bold text-sm ${isActive || isCompleted || isCancelled ? 'text-[#333333]' : 'text-gray-400'}`}>{label}</span>
      <span className="text-[10px] text-gray-400">
        {isCancelled ? 'Đã huỷ' : isCompleted ? 'Đã hoàn thành' : isActive ? 'Đang xử lý...' : 'Chờ xử lý'}
      </span>
    </div>
  </div>
);

export const OrderDetail = ({ order, onBack, onConfirm, onCancelOrder, onReorder }: { 
  order: Order, 
  onBack: () => void, 
  onConfirm: (id: string) => void, 
  onCancelOrder: (id: string) => void, 
  onReorder: (order: Order) => void 
}) => {
  const navigate = useNavigate();
  const [showItems, setShowItems] = useState(false);

  const steps = [
    { id: 'ORDERED', label: 'Đã đặt đơn', icon: Package },
    { id: 'PREPARING', label: 'Đang chuẩn bị', icon: Package },
    { id: 'DELIVERING', label: 'Đang giao hàng', icon: Truck },
    { id: 'DELIVERED', label: 'Đã giao xong', icon: CheckCircle2 },
  ];

  const currentStepIndex = steps.findIndex(s => s.id === order.status);

  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 bg-black/60 backdrop-blur-md z-50 flex items-end sm:items-center justify-center p-0 sm:p-4"
    >
      <motion.div
        initial={{ y: '100%' }}
        animate={{ y: 0 }}
        exit={{ y: '100%' }}
        className="bg-[#F8F9FA] w-full max-w-2xl h-[90vh] sm:h-auto sm:max-h-[90vh] rounded-t-[40px] sm:rounded-[40px] overflow-hidden flex flex-col shadow-2xl"
      >
        <div className="p-8 bg-white border-b border-gray-100 flex items-center justify-between sticky top-0 z-10">
          <div className="flex items-center gap-6">
            <button 
              onClick={onBack}
              className="p-3 hover:bg-gray-50 rounded-2xl transition-all active:scale-95 text-gray-400 hover:text-[#FF5722]"
            >
              <ArrowLeft size={24} />
            </button>
            <div>
              <h2 className="text-2xl font-black text-[#333333] tracking-tight">Chi tiết đơn hàng</h2>
              <p className="text-xs font-bold text-gray-400 mt-1 uppercase tracking-widest leading-none">#{order.id}</p>
            </div>
          </div>
          <button 
            onClick={onBack}
            className="p-3 hover:bg-gray-50 rounded-2xl transition-all text-gray-300"
          >
            <X size={24} />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-8 space-y-8 no-scrollbar">
          {order.status !== 'CANCELLED' ? (
            <div className="space-y-8 py-4">
              {steps.map((step, index) => (
                <div key={step.id} className="relative">
                  {index < steps.length - 1 && (
                    <div className={`absolute left-6 top-10 w-0.5 h-12 -ml-[1px] transition-colors duration-700 ${
                      index < currentStepIndex ? 'bg-green-500' : 'bg-gray-100'
                    }`} />
                  )}
                  <StatusStep 
                    icon={step.icon}
                    label={step.label}
                    isActive={index === currentStepIndex}
                    isCompleted={index < currentStepIndex || order.status === 'DELIVERED'}
                  />
                </div>
              ))}
            </div>
          ) : (
            <div className="bg-red-50 p-6 rounded-[32px] border border-red-100 flex items-center gap-4">
              <div className="w-12 h-12 bg-red-500 rounded-full flex items-center justify-center text-white">
                <X size={24} />
              </div>
              <div>
                <h3 className="font-bold text-red-900">Đơn hàng đã huỷ</h3>
                <p className="text-sm text-red-600">Lý do: {order.cancelReason || 'Người dùng yêu cầu'}</p>
              </div>
            </div>
          )}

          <div className="space-y-4">
            <div className="bg-white p-6 rounded-[32px] border border-gray-100">
              <h3 className="text-sm font-black text-gray-400 uppercase tracking-widest mb-6">Thông tin giao hàng</h3>
              <div className="space-y-6">
                <div className="flex items-start gap-4">
                  <div className="w-10 h-10 bg-orange-50 rounded-xl flex items-center justify-center text-[#FF5722] shrink-0">
                    <MapPin size={20} />
                  </div>
                  <div>
                    <p className="text-[10px] text-gray-400 uppercase font-black tracking-widest mb-1">Địa chỉ</p>
                    <p className="text-sm font-bold text-gray-700">{order.userAddress || 'Đang cập nhật'}</p>
                  </div>
                </div>
                <div className="flex items-start gap-4">
                  <div className="w-10 h-10 bg-orange-50 rounded-xl flex items-center justify-center text-[#FF5722] shrink-0">
                    <Phone size={20} />
                  </div>
                  <div>
                    <p className="text-[10px] text-gray-400 uppercase font-black tracking-widest mb-1">Liên hệ</p>
                    <p className="text-sm font-bold text-gray-700">{order.userPhone || 'Đang cập nhật'}</p>
                  </div>
                </div>
              </div>
            </div>

            <div className="bg-white rounded-[32px] border border-gray-100 overflow-hidden text-left">
              <button 
                onClick={() => setShowItems(!showItems)}
                className="w-full p-6 flex items-center justify-between hover:bg-gray-50 transition-colors"
              >
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 bg-orange-50 rounded-xl flex items-center justify-center text-[#FF5722]">
                    <ShoppingBag size={20} />
                  </div>
                  <span className="font-bold text-gray-700">Chi tiết món ăn ({order.items.length})</span>
                </div>
                <ChevronRight size={20} className={`text-gray-400 transition-transform ${showItems ? 'rotate-90' : ''}`} />
              </button>
              
              <AnimatePresence>
                {showItems && (
                  <motion.div
                    initial={{ height: 0 }}
                    animate={{ height: 'auto' }}
                    exit={{ height: 0 }}
                    className="overflow-hidden border-t border-gray-50 bg-gray-50/50"
                  >
                    <div className="p-6 space-y-4">
                      {order.items.map((item, idx) => (
                        <div key={idx} className="flex justify-between items-center bg-white p-4 rounded-2xl border border-gray-100 shadow-sm">
                          <div className="flex items-center gap-4">
                            <img src={item.image} className="w-12 h-12 rounded-xl object-cover" alt={item.name} referrerPolicy="no-referrer" />
                            <div>
                              <p className="font-bold text-sm text-gray-800">{item.name}</p>
                              <p className="text-[10px] text-gray-400 uppercase font-black tracking-widest">{item.quantity} x {item.price.toLocaleString('vi-VN')}đ</p>
                            </div>
                          </div>
                          <span className="text-sm font-black text-[#FF5722]">{(item.price * item.quantity).toLocaleString('vi-VN')}đ</span>
                        </div>
                      ))}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            <div className="bg-white p-8 rounded-[32px] border border-gray-100">
              <div className="space-y-3">
                <div className="flex justify-between text-sm">
                  <span className="text-gray-400 font-bold">Giá tạm tính</span>
                  <span className="text-gray-700 font-bold">
                    {(order.totalPrice + (order.usedCoins || 0) + (order.globalDiscountAmount || 0) + (order.restaurantDiscountAmount || 0)).toLocaleString('vi-VN')}đ
                  </span>
                </div>
                {order.globalDiscountAmount && order.globalDiscountAmount > 0 && (
                  <div className="flex justify-between text-sm text-orange-600 font-bold">
                    <span>Voucher ShopeeFake</span>
                    <span>-{order.globalDiscountAmount.toLocaleString('vi-VN')}đ</span>
                  </div>
                )}
                {order.restaurantDiscountAmount && order.restaurantDiscountAmount > 0 && (
                  <div className="flex justify-between text-sm text-blue-600 font-bold">
                    <span>Voucher Nhà hàng</span>
                    <span>-{order.restaurantDiscountAmount.toLocaleString('vi-VN')}đ</span>
                  </div>
                )}
                {order.usedCoins && order.usedCoins > 0 && (
                  <div className="flex justify-between text-sm text-yellow-600 font-bold">
                    <span>Shopee Xu đã dùng</span>
                    <span>-{order.usedCoins.toLocaleString('vi-VN')} Xu</span>
                  </div>
                )}
                <div className="flex justify-between text-sm">
                  <span className="text-gray-400 font-bold">Phí giao hàng</span>
                  <span className="text-green-500 font-bold">Miễn phí</span>
                </div>
                <div className="pt-4 border-t border-gray-50 flex justify-between items-center">
                  <span className="text-lg font-black text-gray-900">Tổng thanh toán</span>
                  <span className="text-2xl font-black text-[#FF5722]">{order.totalPrice.toLocaleString('vi-VN')}đ</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="p-8 bg-white border-t border-gray-100 flex gap-4">
          {order.status === 'DELIVERING' && (
            <button 
              onClick={() => onConfirm(order.id)}
              className="flex-1 bg-green-500 text-white py-4 rounded-2xl font-black text-lg shadow-xl shadow-green-100 hover:bg-green-600 transition-all active:scale-95"
            >
              Đã nhận hàng
            </button>
          )}
          {order.status === 'ORDERED' && (
            <button 
              onClick={() => onCancelOrder(order.id)}
              className="flex-1 bg-white text-red-500 py-4 rounded-2xl font-black text-lg border-2 border-red-50 border-b-4 border-b-red-100 hover:bg-red-50 transition-all active:scale-95"
            >
              Huỷ đơn hàng
            </button>
          )}
          {(order.status === 'DELIVERED' || order.status === 'CANCELLED') && (
            <button 
              onClick={() => onReorder(order)}
              className="flex-1 bg-[#FF5722] text-white py-4 rounded-2xl font-black text-lg shadow-xl shadow-orange-100 hover:bg-[#E64A19] transition-all active:scale-95"
            >
              Đặt lại đơn này
            </button>
          )}
        </div>
      </motion.div>
    </motion.div>
  );
};
