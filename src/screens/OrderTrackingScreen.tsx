import React, { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'motion/react';
import { ArrowLeft, ShoppingBag, X, Search, ChevronRight, Star, CheckCircle2 } from 'lucide-react';
import { useOrders } from '../context/OrderContext';
import { useCart } from '../context/CartContext';
import { Order, OrderStatus, Restaurant } from '../types';
import { RESTAURANTS } from '../data';

// Import local components
import { OrderDetail } from '../components/order/OrderDetail';
import { CancelReasonModal } from '../components/order/CancelReasonModal';
import { RestaurantItem } from '../components/order/RestaurantItem';

export default function OrderTrackingScreen() {
  const navigate = useNavigate();
  const location = useLocation();
  const { activeOrder, orders, confirmDelivery, cancelOrder, loading } = useOrders();
  const { totalItems, addMultipleToCart } = useCart();
  const [viewingOrder, setViewingOrder] = useState<Order | null>(null);
  const [cancellingOrderId, setCancellingOrderId] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState(location.state?.initialTab || 'Dang đến');

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-orange-500"></div>
      </div>
    );
  }

  const handleReorder = (order: Order) => {
    addMultipleToCart(order.items);
    navigate('/cart');
  };

  const tabs = ['Dang đến', 'Deal đã mua', 'Lịch sử', 'Đánh giá', 'Đơn nháp'];

  const handleCancelOrder = (reason: string) => {
    if (cancellingOrderId) {
      cancelOrder(cancellingOrderId, reason);
      setCancellingOrderId(null);
      setViewingOrder(null);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="min-h-screen bg-[#F8F9FA] pb-20"
    >
      {/* Header Section */}
      <div className="bg-white border-b border-gray-100 sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-20">
            <div className="flex items-center gap-4">
              <button 
                onClick={() => navigate(-1)} 
                className="p-2 hover:bg-gray-100 rounded-full transition-colors text-gray-600"
              >
                <ArrowLeft size={24} />
              </button>
              <h1 className="text-2xl font-bold text-[#333333]">Đơn hàng của tôi</h1>
            </div>
            <div className="flex items-center gap-4">
              <button onClick={() => navigate('/search')} className="p-2 hover:bg-gray-100 rounded-full transition-colors text-gray-600">
                <Search size={22} />
              </button>
              <button onClick={() => navigate('/cart')} className="relative p-2 hover:bg-gray-100 rounded-full transition-colors text-gray-600">
                <ShoppingBag size={22} />
                {totalItems > 0 && (
                  <span className="absolute top-1 right-1 bg-[#FF5722] text-white text-[10px] w-5 h-5 rounded-full flex items-center justify-center border-2 border-white font-bold">
                    {totalItems}
                  </span>
                )}
              </button>
            </div>
          </div>
          
          {/* Tabs */}
          <div className="flex gap-8 overflow-x-auto no-scrollbar">
            {tabs.map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`pb-4 text-sm font-bold whitespace-nowrap transition-all relative ${
                  activeTab === tab ? 'text-[#FF5722]' : 'text-gray-500 hover:text-gray-700'
                }`}
              >
                {tab}
                {activeTab === tab && (
                  <motion.div
                    layoutId="activeTab"
                    className="absolute bottom-0 left-0 right-0 h-1 bg-[#FF5722] rounded-t-full"
                  />
                )}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Main Content Area */}
          <div className="lg:col-span-8">
            {activeTab === 'Dang đến' && (
              <div className="space-y-6">
                {orders.filter(o => !o.isReceived && o.status !== 'CANCELLED').length === 0 ? (
                  <div className="bg-white rounded-[32px] p-12 text-center shadow-sm border border-gray-100">
                    <div className="max-w-sm mx-auto">
                      <div className="relative w-48 h-48 mx-auto mb-8">
                        <svg viewBox="0 0 200 200" className="w-full h-full">
                          <rect x="70" y="40" width="60" height="80" rx="4" fill="#FFF" stroke="#F57C00" strokeWidth="3" />
                          <path d="M70 55 L130 55" stroke="#F57C00" strokeWidth="3" />
                          <circle cx="80" cy="40" r="3" fill="#F57C00" />
                          <circle cx="100" cy="40" r="3" fill="#F57C00" />
                          <circle cx="120" cy="40" r="3" fill="#F57C00" />
                          <circle cx="80" cy="65" r="2" fill="#FF5722" />
                          <line x1="88" y1="65" x2="120" y2="65" stroke="#FFE0B2" strokeWidth="2" strokeLinecap="round" />
                          <circle cx="80" cy="75" r="2" fill="#FF5722" />
                          <line x1="88" y1="75" x2="120" y2="75" stroke="#FFE0B2" strokeWidth="2" strokeLinecap="round" />
                          <circle cx="80" cy="85" r="2" fill="#FF5722" />
                          <line x1="88" y1="85" x2="120" y2="85" stroke="#FFE0B2" strokeWidth="2" strokeLinecap="round" />
                          <circle cx="80" cy="95" r="2" fill="#FF5722" />
                          <line x1="88" y1="95" x2="120" y2="95" stroke="#FFE0B2" strokeWidth="2" strokeLinecap="round" />
                          <motion.g
                            initial={{ rotate: 0, x: 0, y: 0 }}
                            animate={{ rotate: [0, -5, 0], x: [0, 2, 0], y: [0, -2, 0] }}
                            transition={{ duration: 2, repeat: Infinity }}
                          >
                            <rect x="110" y="60" width="40" height="8" rx="2" fill="#FF5722" transform="rotate(-45 110 60)" />
                            <path d="M105 105 L115 105 L110 115 Z" fill="#333" transform="rotate(-45 110 60)" />
                          </motion.g>
                        </svg>
                      </div>
                      <h2 className="text-xl font-bold text-[#333333] mb-3">Quên chưa đặt món rồi nè bạn ơi?</h2>
                      <p className="text-gray-500 leading-relaxed mb-8">
                        Bạn sẽ nhìn thấy các món đang được chuẩn bị hoặc giao đi tại đây để kiểm tra đơn hàng nhanh hơn!
                      </p>
                      <button 
                        onClick={() => navigate('/home')}
                        className="bg-[#FF5722] text-white font-bold px-8 py-3 rounded-2xl hover:bg-[#F4511E] transition-colors shadow-lg shadow-orange-100"
                      >
                        Đặt món ngay
                      </button>
                    </div>
                  </div>
                ) : (
                  orders.filter(o => !o.isReceived && o.status !== 'CANCELLED').map((order) => (
                    <div 
                      key={order.id}
                      onClick={() => setViewingOrder(order)}
                      className="bg-white p-8 rounded-[32px] shadow-sm border border-gray-100 cursor-pointer hover:shadow-md transition-all group"
                    >
                      <div className="flex items-center justify-between mb-6">
                        <div className="flex items-center gap-3">
                          <div className={`w-3 h-3 rounded-full animate-pulse ${order.status === 'DELIVERED' ? 'bg-orange-500' : 'bg-green-500'}`} />
                          <span className={`text-lg font-bold ${order.status === 'DELIVERED' ? 'text-orange-600' : 'text-green-600'}`}>
                            {order.status === 'DELIVERED' ? 'Đơn hàng đã đến' : 'Đơn hàng đang xử lý'}
                          </span>
                        </div>
                        <div className="p-2 bg-gray-50 rounded-full text-gray-400 group-hover:text-[#FF5722] transition-colors">
                          <ChevronRight size={24} />
                        </div>
                      </div>
                      <div className="grid grid-cols-2 gap-8">
                        <div>
                          <span className="text-sm text-gray-400 block mb-1">Mã đơn hàng</span>
                          <span className="text-xl font-bold text-[#333333]">{order.id}</span>
                        </div>
                        <div className="text-right">
                          <span className="text-sm text-gray-400 block mb-1">Tổng tiền</span>
                          <span className="text-xl font-bold text-[#FF5722]">{order.totalPrice.toLocaleString('vi-VN')}đ</span>
                        </div>
                      </div>

                      {order.status === 'DELIVERED' && !order.isReceived && (
                        <div className="mt-8">
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              confirmDelivery(order.id);
                            }}
                            className="w-full bg-[#FF5722] text-white font-bold py-4 rounded-2xl shadow-lg shadow-orange-100 hover:bg-[#F4511E] transition-all active:scale-[0.98] flex items-center justify-center gap-2"
                          >
                            <CheckCircle2 size={20} />
                            Xác nhận đã nhận hàng
                          </button>
                        </div>
                      )}
                    </div>
                  ))
                )}
              </div>
            )}

            {activeTab === 'Deal đã mua' && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {orders.filter(o => o.isDeal && (o.isReceived || o.status === 'CANCELLED')).length > 0 ? (
                  orders.filter(o => o.isDeal && (o.isReceived || o.status === 'CANCELLED')).map((order) => (
                    <div 
                      key={order.id} 
                      onClick={() => setViewingOrder(order)}
                      className="bg-white p-6 rounded-[32px] shadow-sm border border-orange-100 cursor-pointer hover:shadow-md transition-all group relative overflow-hidden"
                    >
                      <div className="absolute top-0 right-0">
                        <div className="bg-[#FF5722] text-white text-[8px] font-black px-3 py-1 rounded-bl-xl uppercase tracking-widest">
                          Flash Deal
                        </div>
                      </div>
                      <div className="flex justify-between items-start mb-4">
                        <div>
                          <span className="text-xs text-gray-400 block mb-1">{new Date(order.createdAt).toLocaleDateString('vi-VN')}</span>
                          <span className="font-bold text-[#333333]">{order.id}</span>
                        </div>
                        <span className={`text-[10px] font-bold px-3 py-1.5 rounded-full ${
                          order.status === 'DELIVERED' ? 'bg-green-50 text-green-600' : 
                          order.status === 'CANCELLED' ? 'bg-red-50 text-red-600' :
                          'bg-orange-50 text-orange-600'
                        }`}>
                          {order.status === 'DELIVERED' ? 'ĐÃ GIAO' : 
                           order.status === 'CANCELLED' ? 'ĐÃ HUỶ' :
                           'ĐANG XỬ LÝ'}
                        </span>
                      </div>
                      <div className="flex justify-between items-center pt-4 border-t border-gray-50 gap-4">
                        <div className="flex-1 flex justify-between items-center">
                          <span className="text-sm text-gray-500">{order.items.length} món ăn</span>
                          <span className="font-bold text-[#FF5722]">{order.totalPrice.toLocaleString('vi-VN')}đ</span>
                        </div>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            handleReorder(order);
                          }}
                          className="bg-orange-50 text-[#FF5722] text-xs font-bold px-4 py-2 rounded-xl hover:bg-[#FF5722] hover:text-white transition-all shadow-sm active:scale-95"
                        >
                          Mua lại
                        </button>
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="col-span-full bg-white rounded-[32px] p-20 text-center border border-gray-100">
                    <div className="w-20 h-20 bg-orange-50 rounded-full flex items-center justify-center mx-auto mb-4 text-[#FF5722]">
                      <ShoppingBag size={32} />
                    </div>
                    <h3 className="font-bold text-[#333333] mb-2">Chưa mua deal nào</h3>
                    <p className="text-sm text-gray-400">Hãy săn ngay các món đang flash sale nhé!</p>
                  </div>
                )}
              </div>
            )}

            {activeTab === 'Lịch sử' && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {orders.filter(o => o.isReceived).length > 0 ? (
                  orders.filter(o => o.isReceived).map((order) => (
                    <div 
                      key={order.id} 
                      onClick={() => setViewingOrder(order)}
                      className={`bg-white p-6 rounded-[32px] shadow-sm border cursor-pointer hover:shadow-md transition-all group relative overflow-hidden ${order.isDeal ? 'border-orange-100' : 'border-gray-100'}`}
                    >
                      {order.isDeal && (
                        <div className="absolute top-0 right-0">
                          <div className="bg-orange-50 text-[#FF5722] text-[8px] font-black px-3 py-1 rounded-bl-xl uppercase tracking-widest border-b border-l border-orange-100">
                            Deal hời
                          </div>
                        </div>
                      )}
                      <div className="flex justify-between items-start mb-4">
                        <div>
                          <span className="text-xs text-gray-400 block mb-1">{new Date(order.createdAt).toLocaleDateString('vi-VN')}</span>
                          <span className="font-bold text-[#333333]">{order.id}</span>
                        </div>
                        <span className={`text-[10px] font-bold px-3 py-1.5 rounded-full ${
                          order.status === 'DELIVERED' ? 'bg-green-50 text-green-600' : 
                          order.status === 'CANCELLED' ? 'bg-red-50 text-red-600' :
                          'bg-orange-50 text-orange-600'
                        }`}>
                          {order.status === 'DELIVERED' ? 'ĐÃ GIAO' : 
                           order.status === 'CANCELLED' ? 'ĐÃ HUỶ' :
                           'ĐANG XỬ LÝ'}
                        </span>
                      </div>
                      <div className="flex justify-between items-center pt-4 border-t border-gray-50 gap-4">
                        <div className="flex-1 flex justify-between items-center">
                          <span className="text-sm text-gray-500">{order.items.length} món ăn</span>
                          <span className="font-bold text-[#FF5722]">{order.totalPrice.toLocaleString('vi-VN')}đ</span>
                        </div>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            handleReorder(order);
                          }}
                          className="bg-orange-50 text-[#FF5722] text-xs font-bold px-4 py-2 rounded-xl hover:bg-[#FF5722] hover:text-white transition-all shadow-sm active:scale-95"
                        >
                          Mua lại
                        </button>
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="col-span-full bg-white rounded-[32px] p-20 text-center text-gray-400 border border-gray-100">
                    Chưa có lịch sử đơn hàng
                  </div>
                )}
              </div>
            )}

            {activeTab === 'Đơn nháp' && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {orders.filter(o => o.status === 'CANCELLED').length > 0 ? (
                  orders.filter(o => o.status === 'CANCELLED').map((order) => (
                    <div 
                      key={order.id} 
                      onClick={() => setViewingOrder(order)}
                      className="bg-white p-6 rounded-[32px] shadow-sm border border-gray-100 cursor-pointer hover:shadow-md transition-all group relative overflow-hidden"
                    >
                      <div className="flex justify-between items-start mb-4">
                        <div>
                          <span className="text-xs text-gray-400 block mb-1">{new Date(order.createdAt).toLocaleDateString('vi-VN')}</span>
                          <span className="font-bold text-[#333333]">{order.id}</span>
                        </div>
                      </div>
                      <div className="flex justify-between items-center pt-4 border-t border-gray-50 gap-4">
                        <div className="flex-1 flex justify-between items-center">
                          <span className="text-sm text-gray-500">{order.items.length} món ăn</span>
                          <span className="font-bold text-[#FF5722]">{order.totalPrice.toLocaleString('vi-VN')}đ</span>
                        </div>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            handleReorder(order);
                          }}
                          className="bg-[#FF5722] text-white text-xs font-bold px-6 py-2.5 rounded-xl hover:bg-[#F4511E] transition-all shadow-lg shadow-orange-100 active:scale-95"
                        >
                          Mua lại
                        </button>
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="col-span-full bg-white rounded-[32px] p-20 text-center border border-gray-100">
                    <div className="w-20 h-20 bg-gray-50 rounded-full flex items-center justify-center mx-auto mb-4 text-gray-300">
                      <ShoppingBag size={32} />
                    </div>
                    <h3 className="font-bold text-[#333333] mb-2">Không có đơn nháp</h3>
                    <p className="text-sm text-gray-400">Các đơn hàng bị hủy sẽ xuất hiện tại đây để bạn có thể mua lại nhanh chóng.</p>
                  </div>
                )}
              </div>
            )}

            {activeTab === 'Đánh giá' && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {orders.filter(o => o.review).length > 0 ? (
                  orders.filter(o => o.review).map((order) => (
                    <div 
                      key={order.id} 
                      onClick={() => setViewingOrder(order)}
                      className="bg-white p-6 rounded-[32px] shadow-sm border border-gray-100 cursor-pointer hover:shadow-md transition-all"
                    >
                      <div className="flex justify-between items-start mb-4">
                        <div className="flex-1">
                          <div className="flex items-center gap-3 mb-2">
                            <span className="font-bold text-[#333333]">{order.id}</span>
                            <div className="flex gap-0.5">
                              {[1, 2, 3, 4, 5].map((s) => (
                                <Star 
                                  key={s} 
                                  size={12} 
                                  className={s <= order.review!.rating ? 'text-yellow-400 fill-yellow-400' : 'text-gray-200'} 
                                />
                              ))}
                            </div>
                          </div>
                          <p className="text-sm text-gray-500 italic line-clamp-2">"{order.review!.comment}"</p>
                        </div>
                        <div className="p-2 bg-gray-50 rounded-full text-gray-400">
                          <ChevronRight size={18} />
                        </div>
                      </div>
                      <div className="flex justify-between items-center pt-4 border-t border-gray-50">
                        <span className="text-[11px] text-gray-400">{new Date(order.review!.createdAt).toLocaleDateString('vi-VN')}</span>
                        <span className="text-[11px] font-bold text-[#FF5722] uppercase tracking-wider">Xem chi tiết</span>
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="col-span-full bg-white rounded-[32px] p-20 text-center border border-gray-100">
                    <div className="w-20 h-20 bg-orange-50 rounded-full flex items-center justify-center mx-auto mb-4">
                      <Star size={32} className="text-orange-200" />
                    </div>
                    <h3 className="font-bold text-[#333333] mb-2">Chưa có đánh giá nào</h3>
                    <p className="text-sm text-gray-400">Hãy thưởng thức món ăn và chia sẻ cảm nhận của bạn nhé!</p>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Sidebar: Recommendations */}
          <div className="lg:col-span-4 space-y-8">
            <div className="bg-white p-6 rounded-[32px] shadow-sm border border-gray-100">
              <h3 className="text-lg font-bold text-[#333333] mb-6">Có thể bạn cũng thích</h3>
              <div className="space-y-4">
                {RESTAURANTS.slice(0, 4).map(res => (
                  <RestaurantItem key={res.id} restaurant={res} />
                ))}
              </div>
              <button 
                onClick={() => navigate('/home')}
                className="w-full mt-6 py-3 text-[#FF5722] font-bold border-2 border-[#FF5722]/10 rounded-2xl hover:bg-orange-50 transition-colors"
              >
                Xem thêm nhà hàng
              </button>
            </div>
          </div>
        </div>
      </div>

      <AnimatePresence>
        {viewingOrder && (
          <OrderDetail 
            order={viewingOrder} 
            onBack={() => setViewingOrder(null)} 
            onConfirm={(id) => {
              confirmDelivery(id);
              setViewingOrder(null);
            }} 
            onCancelOrder={(id) => setCancellingOrderId(id)}
            onReorder={handleReorder}
          />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {cancellingOrderId && (
          <CancelReasonModal 
            onCancel={() => setCancellingOrderId(null)}
            onConfirm={handleCancelOrder}
          />
        )}
      </AnimatePresence>
    </motion.div>
  );
}
