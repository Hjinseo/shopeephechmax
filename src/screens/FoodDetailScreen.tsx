import React from 'react';
import { useParams, useNavigate, useLocation } from 'react-router-dom';
import { motion } from 'motion/react';
import { ArrowLeft, ShoppingBag, Plus, Minus, ChevronRight, Star, Clock, Info } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useUser } from '../context/UserContext';
import { useRestaurants } from '../context/RestaurantContext';
import { Lock } from 'lucide-react';

export default function FoodDetailScreen() {
  const { resId, foodId } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const { addToCart, cart, updateQuantity, totalItems } = useCart();
  const { isLoggedIn } = useUser();
  const { restaurants } = useRestaurants();

  const restaurant = restaurants.find(r => r.id === resId);
  const food = restaurant?.menu.find(f => f.id === foodId);
  const cartItem = cart.find(item => item.id === foodId);

  const isClosed = restaurant?.status === 'CLOSED';
  const isDisabled = food?.available === false || isClosed;
  const isFlashSale = food?.isFlashSale && food?.flashSalePrice;
  const isPromo = food?.isPromoActive && food?.promoPrice;

  if (!food) return <div>Food not found</div>;

  const handleCartClick = () => {
    if (!isLoggedIn) {
      navigate('/login', { state: { from: '/cart' } });
      return;
    }
    navigate('/cart');
  };

  const handleAddToCart = () => {
    if (!isLoggedIn) {
      navigate('/login', { state: { from: location.pathname } });
      return;
    }
    addToCart(food, resId!);
  };

  const handleUpdateQuantity = (delta: number) => {
    if (!isLoggedIn) {
      navigate('/login', { state: { from: location.pathname } });
      return;
    }
    updateQuantity(food.id, delta);
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="min-h-screen bg-[#F8F9FA] pb-24"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-12">
        {/* Breadcrumbs */}
        <nav className="flex items-center gap-3 text-xs font-black text-gray-400 uppercase tracking-[0.2em] mb-12">
          <button onClick={() => navigate('/home')} className="hover:text-[#FF5722] transition-colors">Trang chủ</button>
          <ChevronRight size={12} />
          <button onClick={() => navigate(`/restaurant/${resId}`)} className="hover:text-[#FF5722] transition-colors">{restaurant?.name}</button>
          <ChevronRight size={12} />
          <span className="text-gray-900">{food.name}</span>
        </nav>

        <div className="bg-white rounded-[64px] overflow-hidden shadow-sm border border-gray-50">
          <div className="flex flex-col lg:flex-row">
            {/* Image Section */}
            <div className="lg:w-1/2 h-[400px] lg:h-[700px] relative bg-gray-50 group overflow-hidden">
              <img 
                src={food.image} 
                className="w-full h-full object-cover transition-transform duration-1000 group-hover:scale-110" 
                alt={food.name} 
                referrerPolicy="no-referrer"
                onError={(e) => {
                  (e.target as HTMLImageElement).src = 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=400&q=80';
                }}
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
              
              <button
                onClick={() => navigate(-1)}
                className="absolute top-8 left-8 w-14 h-14 bg-white/90 backdrop-blur-md rounded-2xl flex items-center justify-center text-gray-900 shadow-2xl hover:bg-white transition-all active:scale-90 z-30"
              >
                <ArrowLeft size={24} />
              </button>

              <div className="absolute bottom-8 left-8 flex gap-3">
                <div className="bg-white/90 backdrop-blur-md px-4 py-2 rounded-2xl flex items-center gap-2 shadow-xl">
                  <Star size={16} className="text-yellow-400 fill-yellow-400" />
                  <span className="text-sm font-black text-gray-900">4.9 (2k+ đánh giá)</span>
                </div>
              </div>
            </div>

            {/* Details Section */}
            <div className="lg:w-1/2 p-12 lg:p-24 flex flex-col">
              <div className="mb-12">
                <div className="flex items-center gap-3 mb-6">
                  {isDisabled ? (
                    <span className="bg-red-50 text-red-600 px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest border border-red-100/50 flex items-center gap-2">
                      <Lock size={12} /> {isClosed ? 'Quán đã đóng cửa' : 'Tạm hết món'}
                    </span>
                  ) : isFlashSale ? (
                    <span className="bg-[#FF5722] text-white px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest border border-orange-100/50 animate-pulse">
                      FLASH SALE
                    </span>
                  ) : isPromo ? (
                    <span className="bg-orange-50 text-[#FF5722] px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest border border-orange-100/50 animate-pulse">
                      Đang Khuyến mãi
                    </span>
                  ) : (
                    <span className="bg-orange-50 text-[#FF5722] px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest border border-orange-100/50">
                      Bán chạy nhất
                    </span>
                  )}
                  <span className="text-[10px] font-black text-gray-300 uppercase tracking-widest flex items-center gap-2">
                    <Clock size={14} />
                    Chuẩn bị: 15-20 phút
                  </span>
                </div>
                
                <h1 className="text-5xl lg:text-6xl font-black text-gray-900 leading-[1.1] mb-8 tracking-tighter">
                  {food.name}
                </h1>
                
                <div className="flex items-end gap-4 mb-10">
                  {isFlashSale ? (
                    <>
                      <span className="text-5xl font-black text-[#FF5722] tracking-tighter">
                        {food.flashSalePrice?.toLocaleString('vi-VN')}đ
                      </span>
                      <span className="text-lg font-bold text-gray-300 line-through mb-1">
                        {food.price.toLocaleString('vi-VN')}đ
                      </span>
                    </>
                  ) : isPromo ? (
                    <>
                      <span className="text-5xl font-black text-[#FF5722] tracking-tighter">
                        {food.promoPrice?.toLocaleString('vi-VN')}đ
                      </span>
                      <span className="text-lg font-bold text-gray-300 line-through mb-1">
                        {food.price.toLocaleString('vi-VN')}đ
                      </span>
                    </>
                  ) : (
                    <>
                      <span className="text-5xl font-black text-[#FF5722] tracking-tighter">
                        {food.price.toLocaleString('vi-VN')}đ
                      </span>
                      <span className="text-lg font-bold text-gray-300 line-through mb-1">
                        {(food.price * 1.2).toLocaleString('vi-VN')}đ
                      </span>
                    </>
                  )}
                </div>

                <p className="text-gray-500 leading-relaxed text-xl font-medium max-w-lg">
                  {food.description || 'Món ăn được chế biến từ những nguyên liệu tươi ngon nhất, mang đến hương vị đặc trưng khó quên cho thực khách.'}
                </p>
              </div>

              <div className="space-y-10">
                {/* Note Section */}
                <div className="bg-gray-50 p-8 rounded-[40px] border border-gray-100">
                  <h3 className="font-black text-gray-900 text-sm mb-4 flex items-center gap-3 uppercase tracking-widest">
                    <Info size={18} className="text-[#FF5722]" />
                    Ghi chú cho nhà hàng
                  </h3>
                  <textarea 
                    placeholder="Ví dụ: Không hành, ít cay, thêm tương ớt..." 
                    className="w-full bg-white rounded-3xl p-6 border border-gray-100 focus:ring-4 focus:ring-orange-100 focus:border-[#FF5722] text-sm min-h-[120px] resize-none transition-all font-medium placeholder:text-gray-300"
                  />
                </div>

                {/* Action Section */}
                <div className="flex flex-col sm:flex-row items-stretch gap-6">
                  {cartItem && isLoggedIn && !isDisabled && (
                    <div className="flex items-center gap-8 bg-white px-8 py-4 rounded-[32px] border-2 border-gray-100 shadow-sm">
                      <button 
                        onClick={() => handleUpdateQuantity(-1)}
                        className="w-12 h-12 flex items-center justify-center bg-gray-50 rounded-2xl text-gray-400 hover:text-[#FF5722] hover:bg-orange-50 transition-all active:scale-90"
                      >
                        <Minus size={24} />
                      </button>
                      <span className="font-black text-3xl w-10 text-center text-gray-900">{cartItem.quantity}</span>
                      <button 
                        onClick={() => handleUpdateQuantity(1)} 
                        className="w-12 h-12 flex items-center justify-center bg-[#FF5722] rounded-2xl text-white shadow-xl shadow-orange-200 hover:scale-110 transition-all active:scale-90"
                      >
                        <Plus size={24} />
                      </button>
                    </div>
                  )}
                  
                  <button
                    onClick={isDisabled ? undefined : handleAddToCart}
                    disabled={isDisabled}
                    className={`flex-1 font-black py-6 rounded-[32px] flex items-center justify-center gap-4 transition-all text-2xl group ${
                      isDisabled 
                        ? 'bg-gray-100 text-gray-400 border border-gray-200 cursor-not-allowed' 
                        : 'bg-gray-900 text-white shadow-2xl shadow-gray-200 active:scale-95 hover:bg-[#FF5722] hover:shadow-orange-200'
                    }`}
                  >
                    {isDisabled ? <Lock size={28} /> : <ShoppingBag size={28} className="group-hover:rotate-12 transition-transform" />}
                    {isDisabled ? (isClosed ? 'Quán đã đóng cửa' : 'Tạm hết món') : (cartItem && isLoggedIn ? 'Thêm tiếp vào giỏ' : 'Thêm vào giỏ hàng')}
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Similar Items */}
        <div className="mt-32">
          <div className="flex items-center justify-between mb-12">
            <h2 className="text-4xl font-black text-gray-900 tracking-tight">Món ăn tương tự</h2>
            <button className="text-[#FF5722] font-black flex items-center gap-2 hover:underline">
              Xem tất cả
              <ChevronRight size={20} />
            </button>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-8">
            {restaurant?.menu.filter(f => f.id !== foodId).slice(0, 5).map(item => (
              <motion.div 
                key={item.id}
                whileHover={{ y: -8 }}
                onClick={() => navigate(`/restaurant/${resId}/food/${item.id}`)}
                className="bg-white rounded-[40px] p-6 border border-gray-50 shadow-sm hover:shadow-2xl hover:shadow-orange-100/30 transition-all cursor-pointer group"
              >
                <div className="aspect-square rounded-[32px] overflow-hidden mb-6 relative">
                  <img src={item.image} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700" alt={item.name} referrerPolicy="no-referrer" />
                  <div className="absolute top-3 right-3 bg-white/90 backdrop-blur-md p-2 rounded-xl shadow-sm opacity-0 group-hover:opacity-100 transition-opacity">
                    <Plus size={16} className="text-[#FF5722]" />
                  </div>
                </div>
                <h4 className="font-black text-gray-900 text-lg line-clamp-1 mb-2 group-hover:text-[#FF5722] transition-colors">{item.name}</h4>
                <div className="flex items-center justify-between">
                  <div>
                    {item.isPromoActive && item.promoPrice ? (
                      <div className="flex flex-col">
                        <p className="text-[#FF5722] font-black text-xl">{item.promoPrice.toLocaleString('vi-VN')}đ</p>
                        <p className="text-[10px] text-gray-300 font-bold line-through">{item.price.toLocaleString('vi-VN')}đ</p>
                      </div>
                    ) : (
                      <p className="text-[#FF5722] font-black text-xl">{item.price.toLocaleString('vi-VN')}đ</p>
                    )}
                  </div>
                  <div className="flex items-center gap-1 text-gray-300">
                    <Star size={12} className="fill-gray-300" />
                    <span className="text-[10px] font-bold">4.8</span>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </div>
    </motion.div>
  );
}
