import React, { useState } from 'react';
import { useParams, useNavigate, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'motion/react';
import { ArrowLeft, Star, Clock, Info, Plus, ShoppingBag, MapPin, Heart, Search, Tag, Send, X, Ticket } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useFavorites } from '../context/FavoriteContext';
import { useUser } from '../context/UserContext';
import { useRestaurants } from '../context/RestaurantContext';

import { FoodCard } from '../components/FoodCard';

export default function RestaurantScreen() {
  const { id } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const { totalItems, totalPrice, cart } = useCart();
  const { toggleFavorite, isFavorite } = useFavorites();
  const { profile, isLoggedIn, collectVoucher } = useUser();
  const { getRestaurantById, submitRestaurantReview, loading } = useRestaurants();
  const restaurant = getRestaurantById(id || '');

  const [isReviewModalOpen, setIsReviewModalOpen] = useState(false);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [collectingVoucherId, setCollectingVoucherId] = useState<string | null>(null);

  // Mock restaurant vouchers
  const availableVouchers: any[] = id ? [
    {
      id: `vch-res-1-${id}`,
      title: 'Giảm 10% tại quán',
      description: 'Áp dụng cho mọi món',
      discountValue: 10,
      discountType: 'percentage',
      minOrder: 50000,
      expiryDate: '2024-12-31',
      type: 'food',
      restaurantId: id,
      restaurantName: restaurant?.name
    },
    {
      id: `vch-res-2-${id}`,
      title: 'Giảm 25k cho đơn lớn',
      description: 'Đơn hàng từ 150k',
      discountValue: 25000,
      discountType: 'fixed',
      minOrder: 150000,
      expiryDate: '2024-12-31',
      type: 'food',
      restaurantId: id,
      restaurantName: restaurant?.name
    }
  ] : [];

  const handleCollectVoucher = async (voucher: any) => {
    if (!isLoggedIn) {
      navigate('/login', { state: { from: location.pathname } });
      return;
    }
    
    setCollectingVoucherId(voucher.id);
    try {
      await collectVoucher(voucher);
      alert('Đã lưu voucher vào ví của bạn!');
    } catch (error: any) {
      alert(error.message || 'Có lỗi xảy ra khi lưu voucher');
    } finally {
      setCollectingVoucherId(null);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-orange-500"></div>
      </div>
    );
  }

  if (!restaurant) return <div>Not found</div>;

  const liked = isFavorite(restaurant.id);

  const handleFavorite = () => {
    if (!isLoggedIn) {
      navigate('/login', { state: { from: location.pathname } });
      return;
    }
    toggleFavorite(restaurant.id);
  };

  const handleCartClick = () => {
    if (!isLoggedIn) {
      navigate('/login', { state: { from: '/cart' } });
      return;
    }
    navigate('/cart');
  };

  const handleSubmitReview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isLoggedIn) {
      navigate('/login', { state: { from: location.pathname } });
      return;
    }
    if (!restaurant) return;

    setIsSubmitting(true);
    try {
      await submitRestaurantReview(restaurant.id, {
        userName: profile.name || 'Người dùng',
        userAvatar: profile.avatar,
        rating,
        comment
      });
      setIsReviewModalOpen(false);
      setRating(5);
      setComment('');
    } catch (error) {
      console.error('Error submitting review:', error);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="min-h-screen bg-[#F8F9FA] pb-24"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8">
        {/* Breadcrumbs */}
        <nav className="flex items-center gap-2 text-sm text-gray-500 mb-6">
          <button onClick={() => navigate('/home')} className="hover:text-[#FF5722]">Trang chủ</button>
          <span>/</span>
          <span className="text-gray-900 font-medium">{restaurant.name}</span>
        </nav>

        {/* Restaurant Header Section */}
        <div className="bg-white rounded-[40px] overflow-hidden shadow-sm border border-gray-100 mb-10">
          <div className="flex flex-col lg:flex-row">
            {/* Image */}
            <div className="lg:w-1/2 h-64 lg:h-96 relative">
              <img 
                src={restaurant.image} 
                className="w-full h-full object-cover" 
                alt={restaurant.name} 
                referrerPolicy="no-referrer" 
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/40 to-transparent lg:hidden" />
              
              <button
                onClick={() => navigate(-1)}
                className="absolute top-6 left-6 w-12 h-12 bg-white/90 backdrop-blur-md rounded-2xl flex items-center justify-center text-gray-900 shadow-xl hover:bg-white transition-all active:scale-90 z-20"
              >
                <ArrowLeft size={24} />
              </button>

              <button
                onClick={handleFavorite}
                className="absolute top-6 right-6 w-12 h-12 bg-white/90 backdrop-blur-md rounded-2xl flex items-center justify-center text-gray-400 shadow-xl hover:bg-white transition-all active:scale-90 z-20"
              >
                <Heart size={24} className={liked ? "text-[#FF5722] fill-[#FF5722]" : ""} />
              </button>
            </div>

            {/* Info */}
            <div className="lg:w-1/2 p-8 lg:p-12 flex flex-col justify-center">
              <div className="flex items-center gap-3 mb-4">
                <span className={`text-xs font-black px-3 py-1 rounded-full uppercase tracking-wider border ${
                  !restaurant.status || restaurant.status === 'OPEN' 
                    ? 'bg-green-50 text-green-600 border-green-100' 
                    : restaurant.status === 'BUSY'
                    ? 'bg-orange-50 text-[#FF5722] border-orange-100'
                    : 'bg-red-50 text-red-600 border-red-100'
                }`}>
                  {!restaurant.status || restaurant.status === 'OPEN' ? 'Đang mở cửa' : restaurant.status === 'BUSY' ? 'Quán đang bận' : 'Đã đóng cửa'}
                </span>
                <div className="flex items-center gap-1 text-yellow-500">
                  <Star size={18} className="fill-yellow-500" />
                  <span className="font-black text-lg">{restaurant.rating}</span>
                  <span className="text-gray-400 text-sm font-bold ml-1">({restaurant.reviewCount}+ đánh giá)</span>
                </div>
              </div>
              
              <h1 className="text-4xl lg:text-5xl font-black text-gray-900 mb-6 leading-tight">
                {restaurant.name}
              </h1>

              {restaurant.status === 'CLOSED' && (
                <div className="mb-6 p-4 bg-red-50 border border-red-100 rounded-2xl flex items-center gap-3 text-red-600">
                  <Info size={20} />
                  <p className="text-sm font-bold">Rất tiếc, quán đã đóng cửa và không nhận đơn hàng mới lúc này.</p>
                </div>
              )}

              {restaurant.status === 'BUSY' && (
                <div className="mb-6 p-4 bg-orange-50 border border-orange-100 rounded-2xl flex items-center gap-3 text-orange-600">
                  <Clock size={20} />
                  <p className="text-sm font-bold">Quán đang bận (quá tải), thời gian chuẩn bị có thể lâu hơn dự kiến.</p>
                </div>
              )}

              <div className="grid grid-cols-2 sm:grid-cols-3 gap-6 mb-8">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-gray-50 rounded-xl flex items-center justify-center text-gray-400">
                    <Clock size={20} />
                  </div>
                  <div>
                    <p className="text-[10px] text-gray-400 uppercase font-black tracking-widest">Thời gian</p>
                    <p className="text-sm font-bold text-gray-700">{restaurant.deliveryTime}</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-gray-50 rounded-xl flex items-center justify-center text-gray-400">
                    <MapPin size={20} />
                  </div>
                  <div>
                    <p className="text-[10px] text-gray-400 uppercase font-black tracking-widest">Khoảng cách</p>
                    <p className="text-sm font-bold text-gray-700">{restaurant.distance}</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-gray-50 rounded-xl flex items-center justify-center text-gray-400">
                    <ShoppingBag size={20} />
                  </div>
                  <div>
                    <p className="text-[10px] text-gray-400 uppercase font-black tracking-widest">Phí giao</p>
                    <p className="text-sm font-bold text-gray-700">15.000đ</p>
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-2 text-gray-500 text-sm">
                <Info size={16} />
                <span>{restaurant.categories.join(' • ')}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Promotional Vouchers Section */}
        {availableVouchers.length > 0 && (
          <div className="mb-10">
            <div className="flex items-center gap-2 mb-4 px-2">
              <Tag className="text-[#FF5722]" size={20} />
              <h2 className="text-xl font-black text-gray-900 tracking-tight">Khuyến mãi từ Quán</h2>
            </div>
            <div className="flex gap-4 overflow-x-auto pb-4 no-scrollbar px-2">
              {availableVouchers.map((voucher) => {
                const isCollected = profile.vouchers.some(v => v.id === voucher.id);
                return (
                  <motion.div
                    key={voucher.id}
                    whileHover={{ y: -5 }}
                    className="flex-shrink-0 w-72 bg-white rounded-2xl border border-orange-100 shadow-sm overflow-hidden flex"
                  >
                    <div className="w-20 bg-[#FF5722] flex items-center justify-center text-white">
                      <Ticket size={32} />
                    </div>
                    <div className="flex-1 p-4">
                      <h3 className="text-sm font-black text-gray-900 line-clamp-1">{voucher.title}</h3>
                      <p className="text-[10px] text-gray-500 font-medium mt-1 line-clamp-1">{voucher.description}</p>
                      <div className="mt-3 flex items-center justify-between">
                        <span className="text-[10px] text-gray-400 font-bold">HSD: {voucher.expiryDate}</span>
                        <button
                          disabled={isCollected || collectingVoucherId === voucher.id}
                          onClick={() => handleCollectVoucher(voucher)}
                          className={`px-3 py-1.5 rounded-lg text-[10px] font-black transition-all ${
                            isCollected 
                              ? 'bg-gray-100 text-gray-400 cursor-not-allowed' 
                              : 'bg-orange-50 text-[#FF5722] hover:bg-[#FF5722] hover:text-white'
                          }`}
                        >
                          {collectingVoucherId === voucher.id ? (
                            <div className="w-3 h-3 border-2 border-current border-t-transparent rounded-full animate-spin" />
                          ) : isCollected ? 'Đã lưu' : 'Lưu mã'}
                        </button>
                      </div>
                    </div>
                  </motion.div>
                );
              })}
            </div>
          </div>
        )}

        {/* Menu Section */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
          {/* Sidebar Categories (Desktop) */}
          <div className="hidden lg:block lg:col-span-2">
            <div className="sticky top-24 space-y-2">
              <h3 className="text-lg font-black text-gray-900 mb-6 px-4">Thực đơn</h3>
              <button className="w-full text-left px-6 py-3 rounded-2xl bg-[#FF5722] text-white font-bold shadow-lg shadow-orange-100">
                Phổ biến
              </button>
              <button className="w-full text-left px-6 py-3 rounded-2xl text-gray-600 hover:bg-white hover:text-[#FF5722] transition-all font-bold">
                Món chính
              </button>
              <button className="w-full text-left px-6 py-3 rounded-2xl text-gray-600 hover:bg-white hover:text-[#FF5722] transition-all font-bold">
                Đồ uống
              </button>
              <button className="w-full text-left px-6 py-3 rounded-2xl text-gray-600 hover:bg-white hover:text-[#FF5722] transition-all font-bold">
                Tráng miệng
              </button>
              
              <div className="mt-12 p-6 bg-orange-50 rounded-[32px] border border-orange-100">
                <p className="text-[10px] text-[#FF5722] font-black uppercase tracking-widest mb-2">Ưu đãi</p>
                <p className="text-sm font-bold text-orange-900">Giảm 20k cho đơn từ 100k</p>
              </div>
            </div>
          </div>

          {/* Menu Items & Info & Reviews */}
          <div className="lg:col-span-7 space-y-12">
            {/* Menu Items */}
            <section>
              <div className="flex items-center justify-between mb-8">
                <h2 className="text-2xl font-black text-gray-900">Món ăn phổ biến</h2>
                <div className="flex gap-2 lg:hidden">
                  <button className="text-xs bg-[#FF5722] text-white px-4 py-2 rounded-xl font-bold">Phổ biến</button>
                  <button className="text-xs bg-white text-gray-400 px-4 py-2 rounded-xl font-bold border border-gray-100">Lọc</button>
                </div>
                <div className="hidden lg:flex items-center gap-2 bg-white border border-gray-100 rounded-xl px-4 py-2">
                  <Search size={16} className="text-gray-400" />
                  <input 
                    type="text" 
                    placeholder="Tìm món trong menu..." 
                    className="border-none focus:ring-0 text-sm p-0 w-48"
                  />
                </div>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {restaurant.menu.map((food) => (
                  <FoodCard 
                    key={food.id} 
                    food={food} 
                    restaurantId={restaurant.id} 
                    onClick={() => navigate(`/restaurant/${restaurant.id}/food/${food.id}`)}
                  />
                ))}
              </div>
            </section>

            {/* Store Info Section */}
            <section className="bg-white rounded-[32px] p-8 border border-gray-100 shadow-sm">
              <h2 className="text-2xl font-black text-gray-900 mb-8">Thông tin quán</h2>
              <div className="space-y-6">
                <div className="flex items-start gap-4">
                  <div className="w-10 h-10 bg-orange-50 rounded-xl flex items-center justify-center text-[#FF5722] shrink-0">
                    <MapPin size={20} />
                  </div>
                  <div>
                    <p className="text-xs text-gray-400 uppercase font-black tracking-widest mb-1">Địa chỉ</p>
                    <p className="text-gray-700 font-bold">{restaurant.address}</p>
                  </div>
                </div>
                <div className="flex items-start gap-4">
                  <div className="w-10 h-10 bg-orange-50 rounded-xl flex items-center justify-center text-[#FF5722] shrink-0">
                    <Clock size={20} />
                  </div>
                  <div>
                    <p className="text-xs text-gray-400 uppercase font-black tracking-widest mb-1">Giờ mở cửa</p>
                    <p className="text-gray-700 font-bold">{restaurant.openingHours}</p>
                  </div>
                </div>
                <div className="flex items-start gap-4">
                  <div className="w-10 h-10 bg-orange-50 rounded-xl flex items-center justify-center text-[#FF5722] shrink-0">
                    <Tag size={20} />
                  </div>
                  <div>
                    <p className="text-xs text-gray-400 uppercase font-black tracking-widest mb-1">Danh mục</p>
                    <div className="flex flex-wrap gap-2 mt-2">
                      {restaurant.categories.map((cat, idx) => (
                        <span key={idx} className="px-3 py-1 bg-gray-50 text-gray-500 text-xs font-bold rounded-lg border border-gray-100">
                          {cat}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </section>

            {/* Reviews Section */}
            <section className="bg-white rounded-[32px] p-8 border border-gray-100 shadow-sm">
              <div className="flex items-center justify-between mb-8">
                <h2 className="text-2xl font-black text-gray-900">Đánh giá từ khách hàng</h2>
                <div className="flex items-center gap-4">
                  <div className="flex items-center gap-2">
                    <Star size={20} className="text-yellow-500 fill-yellow-500" />
                    <span className="text-xl font-black">{restaurant.rating}</span>
                    <span className="text-gray-400 font-bold">/ 5</span>
                  </div>
                  <button 
                    onClick={() => setIsReviewModalOpen(true)}
                    className="bg-orange-50 text-[#FF5722] px-4 py-2 rounded-xl text-sm font-bold hover:bg-orange-100 transition-all"
                  >
                    Viết đánh giá
                  </button>
                </div>
              </div>

              <div className="space-y-8">
                {restaurant.reviews.map((review) => (
                  <div key={review.id} className="border-b border-gray-50 last:border-0 pb-8 last:pb-0">
                    <div className="flex items-center justify-between mb-4">
                      <div className="flex items-center gap-3">
                        <img src={review.userAvatar} className="w-10 h-10 rounded-full object-cover" alt={review.userName} referrerPolicy="no-referrer" />
                        <div>
                          <h4 className="font-bold text-gray-900 text-sm">{review.userName}</h4>
                          <p className="text-[10px] text-gray-400 font-bold uppercase tracking-widest">
                            {new Date(review.createdAt).toLocaleDateString('vi-VN')}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-1">
                        {[...Array(5)].map((_, i) => (
                          <Star 
                            key={i} 
                            size={12} 
                            className={i < review.rating ? "text-yellow-500 fill-yellow-500" : "text-gray-200"} 
                          />
                        ))}
                      </div>
                    </div>
                    <p className="text-gray-600 text-sm leading-relaxed mb-4">
                      {review.comment}
                    </p>
                    {review.images && review.images.length > 0 && (
                      <div className="flex gap-2">
                        {review.images.map((img, idx) => (
                          <img 
                            key={idx} 
                            src={img} 
                            className="w-20 h-20 rounded-xl object-cover border border-gray-100" 
                            alt="Review" 
                            referrerPolicy="no-referrer" 
                          />
                        ))}
                      </div>
                    )}
                  </div>
                ))}
              </div>
              
              <button className="w-full mt-8 py-4 bg-gray-50 text-gray-500 font-bold rounded-2xl hover:bg-gray-100 transition-all">
                Xem tất cả đánh giá
              </button>
            </section>
          </div>

          {/* Cart Sidebar (Desktop) */}
          <div className="hidden lg:block lg:col-span-3">
            <div className="sticky top-24 bg-white rounded-[32px] p-8 shadow-sm border border-gray-50 flex flex-col h-[calc(100vh-120px)]">
              <div className="flex items-center gap-3 mb-8">
                <div className="w-10 h-10 bg-orange-50 rounded-xl flex items-center justify-center text-[#FF5722]">
                  <ShoppingBag size={20} />
                </div>
                <h3 className="font-black text-gray-900 text-xl">Giỏ hàng</h3>
              </div>

              {totalItems > 0 ? (
                <>
                  <div className="flex-grow overflow-y-auto no-scrollbar space-y-6 mb-8">
                    {cart.map((item) => (
                      <div key={item.id} className="flex gap-4">
                        <img src={item.image} className="w-16 h-16 rounded-xl object-cover" alt={item.name} referrerPolicy="no-referrer" />
                        <div className="flex-1">
                          <h4 className="text-sm font-bold text-gray-800 line-clamp-1">{item.name}</h4>
                          <p className="text-xs text-gray-400 mt-1">{item.quantity} x {item.price.toLocaleString('vi-VN')}đ</p>
                        </div>
                        <span className="text-sm font-black text-gray-900">{(item.price * item.quantity).toLocaleString('vi-VN')}đ</span>
                      </div>
                    ))}
                  </div>

                  <div className="pt-6 border-t border-gray-50 space-y-4">
                    <div className="flex justify-between items-center text-sm">
                      <span className="text-gray-400 font-bold">Tạm tính</span>
                      <span className="text-gray-900 font-black">{totalPrice.toLocaleString('vi-VN')}đ</span>
                    </div>
                    <div className="flex justify-between items-center text-sm">
                      <span className="text-gray-400 font-bold">Phí giao hàng</span>
                      <span className="text-gray-900 font-black">15.000đ</span>
                    </div>
                    <div className="flex justify-between items-center pt-4 border-t border-gray-50">
                      <span className="text-gray-900 font-black">Tổng cộng</span>
                      <span className="text-2xl font-black text-[#FF5722]">{(totalPrice + 15000).toLocaleString('vi-VN')}đ</span>
                    </div>
                    <button 
                      onClick={handleCartClick}
                      className="w-full bg-[#FF5722] text-white py-5 rounded-2xl font-black text-lg shadow-xl shadow-orange-100 hover:bg-[#E64A19] transition-all active:scale-95 mt-4"
                    >
                      Thanh toán
                    </button>
                  </div>
                </>
              ) : (
                <div className="flex-grow flex flex-col items-center justify-center text-center">
                  <div className="w-20 h-20 bg-gray-50 rounded-full flex items-center justify-center mb-6">
                    <ShoppingBag size={32} className="text-gray-200" />
                  </div>
                  <p className="text-gray-400 font-bold">Giỏ hàng đang trống</p>
                  <p className="text-xs text-gray-300 mt-2">Hãy chọn món ngon để bắt đầu!</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Review Modal */}
      <AnimatePresence>
        {isReviewModalOpen && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-[60] backdrop-blur-sm">
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-white rounded-[32px] w-full max-w-md overflow-hidden shadow-2xl"
            >
              <div className="p-6 border-b border-gray-50 flex items-center justify-between">
                <h3 className="font-black text-xl text-gray-900">Đánh giá nhà hàng</h3>
                <button 
                  onClick={() => setIsReviewModalOpen(false)}
                  className="p-2 hover:bg-gray-50 rounded-full transition-colors"
                >
                  <X size={20} className="text-gray-400" />
                </button>
              </div>
              <form onSubmit={handleSubmitReview} className="p-6 space-y-6">
                <div className="text-center">
                  <p className="text-sm font-bold text-gray-500 mb-4 uppercase tracking-widest">Bạn thấy món ăn thế nào?</p>
                  <div className="flex justify-center gap-2">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <button
                        key={star}
                        type="button"
                        onClick={() => setRating(star)}
                        className="p-1 transition-transform active:scale-90"
                      >
                        <Star 
                          size={32} 
                          className={star <= rating ? "text-yellow-500 fill-yellow-500" : "text-gray-200"} 
                        />
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-black text-gray-400 uppercase tracking-widest mb-2">Chia sẻ trải nghiệm của bạn</label>
                  <textarea
                    required
                    value={comment}
                    onChange={(e) => setComment(e.target.value)}
                    placeholder="Món ăn rất ngon, giao hàng nhanh..."
                    className="w-full p-4 bg-gray-50 border-none rounded-2xl focus:ring-2 focus:ring-[#FF5722] h-32 text-sm font-medium"
                  />
                </div>

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full bg-[#FF5722] text-white py-4 rounded-2xl font-black text-lg shadow-xl shadow-orange-100 hover:bg-[#E64A19] transition-all active:scale-95 flex items-center justify-center gap-2 disabled:opacity-50"
                >
                  {isSubmitting ? (
                    <div className="w-6 h-6 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  ) : (
                    <>
                      <Send size={20} />
                      Gửi đánh giá
                    </>
                  )}
                </button>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Floating Cart Summary (Desktop-optimized) */}
      {totalItems > 0 && isLoggedIn && (
        <motion.div
          initial={{ y: 100, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          className="fixed bottom-8 right-8 left-8 md:left-auto md:w-96 bg-[#FF5722] h-20 rounded-[24px] flex items-center justify-between px-8 text-white font-bold shadow-2xl shadow-orange-300 z-50 cursor-pointer hover:scale-105 transition-transform"
          onClick={handleCartClick}
        >
          <div className="flex items-center gap-4">
            <div className="bg-white/20 p-3 rounded-xl">
              <ShoppingBag size={24} />
            </div>
            <div className="flex flex-col">
              <span className="text-xs opacity-80 uppercase tracking-widest">Giỏ hàng</span>
              <span className="text-lg">{totalItems} món đã chọn</span>
            </div>
          </div>
          <div className="flex items-center gap-4">
            <div className="text-right">
              <p className="text-[10px] opacity-80 uppercase tracking-widest">Tổng cộng</p>
              <p className="text-2xl">{totalPrice.toLocaleString('vi-VN')}đ</p>
            </div>
            <ArrowLeft size={24} className="rotate-180" />
          </div>
        </motion.div>
      )}
    </motion.div>
  );
}
