import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'motion/react';
import { Search, MapPin, Bell, Star, Clock, Filter, ShoppingBag, Heart, ChevronRight } from 'lucide-react';
import { CATEGORIES, BANNERS, FLASHSALE_ITEMS, TRENDING_SEARCHES } from '../data';
import { Restaurant } from '../types';
import { FoodCard } from '../components/FoodCard';
import { useCart } from '../context/CartContext';
import { useFavorites } from '../context/FavoriteContext';
import { useUser } from '../context/UserContext';
import { useRestaurants } from '../context/RestaurantContext';

const CategoryItem = ({ name, icon, isActive, onClick }: { name: string, icon: string, isActive: boolean, onClick: () => void, key?: string | number }) => (
  <button 
    onClick={onClick}
    className="flex flex-col items-center gap-1.5 transition-all duration-300"
  >
    <div className={`w-14 h-14 rounded-2xl flex items-center justify-center text-2xl shadow-sm border transition-all ${
      isActive ? 'bg-[#FF5722] text-white border-[#FF5722] scale-105 shadow-orange-200' : 'bg-white text-gray-700 border-gray-100 hover:border-orange-100'
    }`}>
      {icon}
    </div>
    <span className={`text-[11px] font-bold text-center leading-tight ${isActive ? 'text-[#FF5722]' : 'text-gray-600'}`}>{name}</span>
  </button>
);

const RestaurantCard = ({ restaurant }: { restaurant: Restaurant, key?: string | number }) => {
  const navigate = useNavigate();
  const location = useLocation();
  const { toggleFavorite, isFavorite } = useFavorites();
  const { isLoggedIn } = useUser();
  const liked = isFavorite(restaurant.id);

  const handleLike = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!isLoggedIn) {
      navigate('/login', { state: { from: location.pathname } });
      return;
    }
    toggleFavorite(restaurant.id);
  };

  return (
    <motion.div
      whileTap={{ scale: 0.98 }}
      onClick={() => navigate(`/restaurant/${restaurant.id}`)}
      className="bg-white rounded-[32px] overflow-hidden shadow-sm border border-gray-100 mb-6 cursor-pointer group hover:shadow-xl hover:shadow-orange-100/30 transition-all duration-500"
    >
      <div className="relative h-52">
        <img 
          src={restaurant.image} 
          alt={restaurant.name} 
          className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110" 
          referrerPolicy="no-referrer" 
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent" />
        <button 
          onClick={handleLike}
          className="absolute top-4 right-4 bg-white/90 backdrop-blur-md p-3 rounded-full shadow-lg z-10 hover:bg-white transition-all active:scale-90"
        >
          <Heart size={20} className={liked ? "text-[#FF5722] fill-[#FF5722]" : "text-gray-400"} />
        </button>
        <div className="absolute top-4 left-4 flex flex-col gap-2">
          <div className="bg-white/95 backdrop-blur-md px-3 py-2 rounded-2xl flex items-center gap-1.5 text-[12px] font-black text-gray-800 shadow-lg w-fit">
            <Star size={14} className="text-yellow-400 fill-yellow-400" />
            {restaurant.rating}
          </div>
          {restaurant.status && restaurant.status !== 'OPEN' && (
            <div className={`px-3 py-2 rounded-2xl text-[10px] font-black shadow-lg uppercase tracking-wider backdrop-blur-md w-fit ${
              restaurant.status === 'BUSY' ? 'bg-orange-500/90 text-white' : 'bg-gray-700/90 text-white'
            }`}>
              {restaurant.status === 'BUSY' ? 'Quán đang bận' : 'Đã đóng cửa'}
            </div>
          )}
        </div>
        <div className="absolute bottom-4 left-4 bg-black/50 backdrop-blur-md px-4 py-2 rounded-2xl text-[11px] font-black text-white flex items-center gap-2 shadow-lg">
          <MapPin size={14} />
          {restaurant.distance}
        </div>
      </div>
      <div className="p-5">
        <div className="flex justify-between items-start gap-2">
          <h3 className="font-black text-[#333333] text-xl truncate flex-1 tracking-tight">{restaurant.name}</h3>
        </div>
        <div className="flex items-center gap-4 mt-3 text-[13px] text-gray-500 font-bold">
          <div className="flex items-center gap-2 bg-orange-50 text-[#FF5722] px-3 py-1.5 rounded-xl">
            <Clock size={16} strokeWidth={2.5} />
            {restaurant.deliveryTime}
          </div>
          <span className="w-1.5 h-1.5 bg-gray-200 rounded-full" />
          <span className="truncate flex-1">{restaurant.categories.join(', ')}</span>
        </div>
      </div>
    </motion.div>
  );
};

const FlashSaleItem = ({ item, onClick }: { item: any, onClick: () => void, key?: string | number }) => {
  const soldCount = item.flashSaleSoldCount || item.soldCount || 0;
  const totalCount = item.flashSaleTotalCount || item.totalCount || 100;
  const progress = (soldCount / totalCount) * 100;
  const salePrice = item.flashSalePrice || item.salePrice;
  const originalPrice = item.price || item.originalPrice;
  
  return (
    <motion.div 
      whileTap={{ scale: 0.98 }}
      onClick={onClick}
      className="min-w-[160px] bg-white rounded-2xl overflow-hidden shadow-sm border border-orange-100 flex flex-col"
    >
      <div className="relative h-28">
        <img src={item.image} className="w-full h-full object-cover" alt={item.name} referrerPolicy="no-referrer" />
        <div className="absolute top-2 left-2 bg-[#FF5722] text-white text-[10px] font-bold px-2 py-0.5 rounded-lg">
          -{Math.round((1 - salePrice / originalPrice) * 100)}%
        </div>
      </div>
      <div className="p-3 flex flex-col gap-1">
        <h4 className="text-[11px] font-bold text-gray-800 line-clamp-1">{item.name}</h4>
        <div className="flex items-center gap-1">
          <span className="text-xs font-bold text-[#FF5722]">{salePrice.toLocaleString('vi-VN')}đ</span>
          <span className="text-[9px] text-gray-400 line-through">{originalPrice.toLocaleString('vi-VN')}đ</span>
        </div>
        <div className="mt-1">
          <div className="h-1.5 w-full bg-orange-100 rounded-full overflow-hidden relative">
            <div 
              className="h-full bg-[#FF5722] rounded-full" 
              style={{ width: `${progress}%` }}
            />
          </div>
          <span className="text-[8px] text-gray-500 mt-0.5 block font-medium">Đã bán {soldCount}</span>
        </div>
      </div>
    </motion.div>
  );
};

export default function HomeScreen() {
  const [currentBanner, setCurrentBanner] = useState(0);
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [selectedSort, setSelectedSort] = useState<string | null>(null);
  const [selectedPriceRange, setSelectedPriceRange] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [timeLeft, setTimeLeft] = useState({ hours: 2, minutes: 45, seconds: 30 });
  const navigate = useNavigate();
  const location = useLocation();
  const { totalItems } = useCart();
  const { profile, isLoggedIn } = useUser();
  const { restaurants, loading } = useRestaurants();

  useEffect(() => {
    const timer = setInterval(() => {
      setTimeLeft(prev => {
        if (prev.seconds > 0) return { ...prev, seconds: prev.seconds - 1 };
        if (prev.minutes > 0) return { ...prev, minutes: prev.minutes - 1, seconds: 59 };
        if (prev.hours > 0) return { ...prev, hours: prev.hours - 1, minutes: 59, seconds: 59 };
        return prev;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const [isHoveringBanner, setIsHoveringBanner] = useState(false);

  useEffect(() => {
    const timer = setInterval(() => {
      if (!isHoveringBanner) {
        setCurrentBanner(prev => (prev + 1) % BANNERS.length);
      }
    }, 5000);
    return () => clearInterval(timer);
  }, [isHoveringBanner]);

  const filteredRestaurants = restaurants.filter(res => {
    // Category filter
    const matchesCategory = !selectedCategory || res.menu.some(food => food.categoryId === selectedCategory);
    
    // Price range filter
    let matchesPrice = true;
    if (selectedPriceRange) {
      const minPrice = Math.min(...res.menu.map(f => f.price));
      if (selectedPriceRange === 'Dưới 50k') matchesPrice = minPrice < 50000;
      else if (selectedPriceRange === '50k - 100k') matchesPrice = minPrice >= 50000 && minPrice <= 100000;
      else if (selectedPriceRange === '100k - 200k') matchesPrice = minPrice >= 100000 && minPrice <= 200000;
      else if (selectedPriceRange === 'Trên 200k') matchesPrice = minPrice > 200000;
    }

    return matchesCategory && matchesPrice;
  }).sort((a, b) => {
    if (!selectedSort) return 0;
    if (selectedSort === 'Gần tôi') {
      return parseFloat(a.distance) - parseFloat(b.distance);
    }
    if (selectedSort === 'Đánh giá cao') {
      return b.rating - a.rating;
    }
    if (selectedSort === 'Giao nhanh') {
      const getTime = (s: string) => parseInt(s.split('-')[0]);
      return getTime(a.deliveryTime) - getTime(b.deliveryTime);
    }
    if (selectedSort === 'Giá thấp') {
      const getMinPrice = (res: Restaurant) => Math.min(...res.menu.map(f => f.price));
      return getMinPrice(a) - getMinPrice(b);
    }
    return 0;
  });

  const allDishes = restaurants.flatMap(res => res.menu.map(food => ({ ...food, restaurantId: res.id })));

  const dynamicFlashSaleItems = allDishes.filter(item => item.isFlashSale);

  const filteredFlashSaleItems = (dynamicFlashSaleItems.length > 0 ? dynamicFlashSaleItems : FLASHSALE_ITEMS).filter(item => {
    if (!selectedCategory) return true;
    // Find the restaurant for this item and check if it has the category
    const restaurantId = (item as any).restaurantId;
    const foodId = (item as any).id || (item as any).foodId;
    const restaurant = restaurants.find(r => r.id === restaurantId);
    return restaurant?.menu.some(food => food.id === foodId && food.categoryId === selectedCategory);
  });
  
  const searchedDishes = searchQuery 
    ? allDishes.filter(food => food.name.toLowerCase().includes(searchQuery.toLowerCase()))
    : [];

  const categoryDishes = selectedCategory
    ? allDishes.filter(food => food.categoryId === selectedCategory)
    : allDishes.slice(0, 10);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-orange-500"></div>
      </div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="pb-12"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Hero Section with Search */}
        <div className="relative mt-4 sm:mt-8 rounded-[32px] sm:rounded-[48px] overflow-hidden bg-gradient-to-br from-[#FF5722] to-[#FF8A65] p-6 sm:p-12 lg:p-20 shadow-2xl shadow-orange-200">
          <div className="absolute top-0 right-0 w-96 h-96 bg-white/10 rounded-full -mr-32 -mt-32 blur-3xl" />
          <div className="absolute bottom-0 left-0 w-64 h-64 bg-white/10 rounded-full -ml-24 -mb-24 blur-3xl" />
          
          <div className="relative z-10 max-w-3xl">
            <motion.h1 
              initial={{ y: 20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              className="text-white text-3xl sm:text-5xl lg:text-7xl font-black mb-6 sm:mb-8 leading-tight tracking-tighter"
            >
              Đặt món ngon,<br />Giao tận cửa <span className="text-orange-200 italic">ngay!</span>
            </motion.h1>
            
            <div className="relative group">
              <div className="absolute inset-y-0 left-4 sm:left-6 flex items-center pointer-events-none">
                <Search className="text-gray-400 group-focus-within:text-[#FF5722] transition-colors" size={20} sm:size={24} />
              </div>
              <input
                type="text"
                placeholder="Tìm món ăn, nhà hàng..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && navigate('/search', { state: { query: searchQuery } })}
                className="w-full bg-white border-none rounded-2xl sm:rounded-[32px] py-4 sm:py-6 pl-12 sm:pl-16 pr-28 sm:pr-40 text-sm sm:text-lg shadow-2xl focus:ring-4 focus:ring-orange-200 transition-all placeholder:text-gray-400 font-medium"
              />
              <button 
                onClick={() => navigate('/search', { state: { query: searchQuery } })}
                className="absolute right-2 sm:right-3 top-1/2 -translate-y-1/2 bg-[#FF5722] text-white px-4 sm:px-8 py-2.5 sm:py-4 rounded-xl sm:rounded-[24px] text-xs sm:text-base font-black hover:bg-[#E64A19] transition-all shadow-lg shadow-orange-200 active:scale-95"
              >
                Tìm kiếm
              </button>
            </div>
            
            <div className="mt-8 flex flex-wrap gap-4 text-white/80 text-sm font-bold">
              <span>Gợi ý:</span>
              {TRENDING_SEARCHES.slice(0, 4).map(item => (
                <button 
                  key={item}
                  onClick={() => setSearchQuery(item)}
                  className="hover:text-white underline underline-offset-4 decoration-white/30"
                >
                  {item}
                </button>
              ))}
            </div>
          </div>
          
          {/* Floating Food Elements (Visual Decor) */}
          <div className="hidden lg:block absolute right-20 top-1/2 -translate-y-1/2">
            <motion.div
              animate={{ y: [0, -20, 0] }}
              transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
              className="w-64 h-64 bg-white/20 backdrop-blur-md rounded-[48px] border border-white/30 flex items-center justify-center text-8xl shadow-2xl"
            >
              🍕
            </motion.div>
            <motion.div
              animate={{ y: [0, 20, 0] }}
              transition={{ duration: 5, repeat: Infinity, ease: "easeInOut", delay: 1 }}
              className="absolute -top-12 -left-12 w-32 h-32 bg-white/30 backdrop-blur-md rounded-[32px] border border-white/30 flex items-center justify-center text-5xl shadow-xl"
            >
              🍔
            </motion.div>
            <motion.div
              animate={{ x: [0, 15, 0] }}
              transition={{ duration: 6, repeat: Infinity, ease: "easeInOut", delay: 2 }}
              className="absolute -bottom-8 -right-8 w-40 h-40 bg-white/10 backdrop-blur-md rounded-[40px] border border-white/30 flex items-center justify-center text-6xl shadow-xl"
            >
              🥤
            </motion.div>
          </div>
        </div>

        {/* Banner Carousel Section */}
        {!selectedCategory && (
          <div 
            onMouseEnter={() => setIsHoveringBanner(true)}
            onMouseLeave={() => setIsHoveringBanner(false)}
            className="mt-8 sm:mt-12 relative h-40 sm:h-64 md:h-80 lg:h-[400px] rounded-[24px] sm:rounded-[40px] overflow-hidden shadow-xl group"
          >
            <AnimatePresence mode="wait">
              <motion.div
                key={currentBanner}
                initial={{ opacity: 0, x: 100 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -100 }}
                transition={{ duration: 0.8, ease: "easeInOut" }}
                className="absolute inset-0"
              >
                <img 
                  src={BANNERS[currentBanner]} 
                  alt={`Banner ${currentBanner + 1}`}
                  className="w-full h-full object-cover"
                  referrerPolicy="no-referrer"
                />
                <div className="absolute inset-0 bg-gradient-to-r from-black/40 to-transparent flex items-center px-6 sm:px-12 lg:px-20">
                  <div className="max-w-xs sm:max-w-lg">
                    <motion.div
                      initial={{ y: 20, opacity: 0 }}
                      animate={{ y: 0, opacity: 1 }}
                      transition={{ delay: 0.3 }}
                    >
                      <span className="bg-[#FF5722] text-white px-3 sm:px-4 py-0.5 sm:py-1 rounded-full text-[10px] sm:text-xs font-black uppercase tracking-widest mb-2 sm:mb-4 inline-block">
                        Ưu đãi độc quyền
                      </span>
                      <h2 className="text-white text-xl sm:text-3xl lg:text-5xl font-black mb-2 sm:mb-4 leading-tight">
                        {currentBanner === 0 ? "Giảm 50% cho đơn đầu tiên" : 
                         currentBanner === 1 ? "Miễn phí vận chuyển 0đ" : 
                         "Đại tiệc món ngon cuối tuần"}
                      </h2>
                      <button className="bg-white text-[#FF5722] px-4 sm:px-8 py-2 sm:py-3 rounded-xl sm:rounded-2xl text-xs sm:text-base font-black hover:bg-orange-50 transition-all active:scale-95">
                        Khám phá ngay
                      </button>
                    </motion.div>
                  </div>
                </div>
              </motion.div>
            </AnimatePresence>

            {/* Navigation Dots */}
            <div className="absolute bottom-6 left-1/2 -translate-x-1/2 flex gap-3 z-10">
              {BANNERS.map((_, index) => (
                <button
                  key={index}
                  onClick={() => setCurrentBanner(index)}
                  className={`h-2 rounded-full transition-all duration-300 ${
                    currentBanner === index ? 'w-8 bg-[#FF5722]' : 'w-2 bg-white/50 hover:bg-white'
                  }`}
                />
              ))}
            </div>

            {/* Navigation Arrows */}
            <button 
              onClick={() => setCurrentBanner(prev => (prev - 1 + BANNERS.length) % BANNERS.length)}
              className="absolute left-6 top-1/2 -translate-y-1/2 w-12 h-12 rounded-full bg-white/20 backdrop-blur-md border border-white/30 flex items-center justify-center text-white opacity-0 group-hover:opacity-100 transition-all hover:bg-white/40"
            >
              <ChevronRight className="rotate-180" size={24} />
            </button>
            <button 
              onClick={() => setCurrentBanner(prev => (prev + 1) % BANNERS.length)}
              className="absolute right-6 top-1/2 -translate-y-1/2 w-12 h-12 rounded-full bg-white/20 backdrop-blur-md border border-white/30 flex items-center justify-center text-white opacity-0 group-hover:opacity-100 transition-all hover:bg-white/40"
            >
              <ChevronRight size={24} />
            </button>
          </div>
        )}

        {/* Categories Section */}
        <div className="mt-12 sm:mt-20">
          <div className="flex items-center justify-between mb-6 sm:mb-10">
            <div>
              <h2 className="font-black text-[#333333] text-xl sm:text-3xl tracking-tight mb-1 sm:mb-2">Khám phá danh mục</h2>
              <p className="text-xs sm:text-sm text-gray-400 font-bold">Tìm kiếm món ăn nhanh chóng</p>
            </div>
            <button 
              onClick={() => setSelectedCategory(null)}
              className="text-xs sm:text-sm text-[#FF5722] font-black bg-orange-50 px-4 sm:px-6 py-2 sm:py-3 rounded-full hover:bg-orange-100 transition-all active:scale-95"
            >
              Xem tất cả
            </button>
          </div>
          <div className="grid grid-cols-4 sm:grid-cols-5 md:grid-cols-6 lg:grid-cols-10 gap-4 sm:gap-8">
            {CATEGORIES.map(cat => (
              <CategoryItem 
                key={cat.id}
                name={cat.name}
                icon={cat.icon}
                isActive={selectedCategory === cat.id}
                onClick={() => setSelectedCategory(cat.id)}
              />
            ))}
          </div>
        </div>

        {/* Main Content: Sidebar + Grid */}
        <div className="mt-24 flex flex-col lg:flex-row gap-12">
          {/* Sidebar Filters */}
          <aside className="lg:w-1/4 space-y-10">
            <div className="bg-white rounded-[32px] p-8 shadow-sm border border-gray-50 sticky top-24">
              <h3 className="font-black text-gray-900 text-xl mb-8">Bộ lọc tìm kiếm</h3>
              
              <div className="space-y-8">
                <div>
                  <p className="text-xs font-black text-gray-400 uppercase tracking-widest mb-4">Sắp xếp theo</p>
                  <div className="space-y-3">
                    {['Gần tôi', 'Đánh giá cao', 'Giao nhanh', 'Giá thấp'].map(filter => (
                      <label 
                        key={filter} 
                        className="flex items-center gap-3 cursor-pointer group"
                        onClick={() => setSelectedSort(prev => prev === filter ? null : filter)}
                      >
                        <div className={`w-5 h-5 rounded-md border-2 transition-colors flex items-center justify-center ${
                          selectedSort === filter ? 'border-[#FF5722] bg-[#FF5722]' : 'border-gray-200 group-hover:border-[#FF5722]'
                        }`}>
                          {selectedSort === filter && <div className="w-2 h-2 bg-white rounded-full" />}
                        </div>
                        <span className={`text-sm font-bold transition-colors ${
                          selectedSort === filter ? 'text-[#FF5722]' : 'text-gray-600 group-hover:text-gray-900'
                        }`}>{filter}</span>
                      </label>
                    ))}
                  </div>
                </div>

                <div>
                  <p className="text-xs font-black text-gray-400 uppercase tracking-widest mb-4">Khoảng giá</p>
                  <div className="space-y-3">
                    {['Dưới 50k', '50k - 100k', '100k - 200k', 'Trên 200k'].map(price => (
                      <label 
                        key={price} 
                        className="flex items-center gap-3 cursor-pointer group"
                        onClick={() => setSelectedPriceRange(prev => prev === price ? null : price)}
                      >
                        <div className={`w-5 h-5 rounded-md border-2 transition-colors flex items-center justify-center ${
                          selectedPriceRange === price ? 'border-[#FF5722] bg-[#FF5722]' : 'border-gray-200 group-hover:border-[#FF5722]'
                        }`}>
                          {selectedPriceRange === price && <div className="w-2 h-2 bg-white rounded-full" />}
                        </div>
                        <span className={`text-sm font-bold transition-colors ${
                          selectedPriceRange === price ? 'text-[#FF5722]' : 'text-gray-600 group-hover:text-gray-900'
                        }`}>{price}</span>
                      </label>
                    ))}
                  </div>
                </div>

                <div className="pt-6 border-t border-gray-50">
                  <button 
                    onClick={() => {
                      setSelectedSort(null);
                      setSelectedPriceRange(null);
                      setSelectedCategory(null);
                    }}
                    className="w-full mt-4 text-sm font-bold text-gray-400 hover:text-[#FF5722] transition-colors"
                  >
                    Xoá tất cả
                  </button>
                </div>
              </div>
            </div>

            {/* Promo Card in Sidebar */}
            <div className="bg-orange-50 rounded-[32px] p-8 border border-orange-100 relative overflow-hidden group cursor-pointer">
              <div className="relative z-10">
                <h4 className="font-black text-[#FF5722] text-xl mb-2">Giảm tới 50%</h4>
                <p className="text-orange-900/60 text-sm font-bold mb-6">Cho đơn hàng đầu tiên qua website</p>
                <div className="inline-flex items-center gap-2 text-[#FF5722] font-black text-sm">
                  Lấy mã ngay <ChevronRight size={16} />
                </div>
              </div>
              <div className="absolute -right-4 -bottom-4 text-8xl opacity-10 group-hover:scale-110 transition-transform">🎁</div>
            </div>
          </aside>

          {/* Main Grid */}
          <div className="lg:w-3/4">
            {/* Flash Sale Section (Inside Main Area) */}
            {filteredFlashSaleItems.length > 0 && (
              <div className="mb-10 sm:mb-16 bg-white rounded-2xl sm:rounded-[40px] p-6 sm:p-10 shadow-sm border border-gray-50">
                <div className="flex flex-col sm:flex-row items-center justify-between gap-4 mb-8 sm:mb-10">
                  <div className="flex flex-col sm:flex-row items-center gap-4 sm:gap-6 w-full sm:w-auto">
                    <div className="bg-[#FF5722] text-white px-4 sm:px-6 py-2 sm:py-3 rounded-xl sm:rounded-2xl font-black text-sm sm:text-lg italic tracking-tighter shadow-xl shadow-orange-200 flex items-center gap-2 sm:gap-3 w-full sm:w-auto justify-center sm:justify-start">
                      <Clock size={20} strokeWidth={3} />
                      FLASH SALE
                    </div>
                    <div className="flex items-center gap-2 sm:gap-3">
                      <div className="bg-black text-white w-10 h-10 sm:w-12 sm:h-12 flex items-center justify-center rounded-xl sm:rounded-2xl font-black text-base sm:text-xl shadow-lg">
                        {String(timeLeft.hours).padStart(2, '0')}
                      </div>
                      <span className="font-black text-gray-800 text-lg sm:text-xl">:</span>
                      <div className="bg-black text-white w-10 h-10 sm:w-12 sm:h-12 flex items-center justify-center rounded-xl sm:rounded-2xl font-black text-base sm:text-xl shadow-lg">
                        {String(timeLeft.minutes).padStart(2, '0')}
                      </div>
                      <span className="font-black text-gray-800 text-lg sm:text-xl">:</span>
                      <div className="bg-black text-white w-10 h-10 sm:w-12 sm:h-12 flex items-center justify-center rounded-xl sm:rounded-2xl font-black text-base sm:text-xl shadow-lg">
                        {String(timeLeft.seconds).padStart(2, '0')}
                      </div>
                    </div>
                  </div>
                  <button className="text-xs sm:text-sm font-black text-[#FF5722] hover:underline self-end sm:self-auto">Xem tất cả</button>
                </div>
                <div className="flex overflow-x-auto sm:grid sm:grid-cols-3 md:grid-cols-4 gap-4 sm:gap-6 pb-4 sm:pb-0 no-scrollbar">
                  {filteredFlashSaleItems.slice(0, 8).map((item) => (
                    <FlashSaleItem 
                      key={item.id}
                      item={item} 
                      onClick={() => navigate(`/restaurant/${item.restaurantId}/food/${item.id || item.foodId}`)} 
                    />
                  ))}
                </div>
              </div>
            )}

            {/* Restaurants List */}
            <div className="flex items-center justify-between mb-10">
              <div>
                <h2 className="font-black text-[#333333] text-3xl tracking-tight mb-2">Quán ngon đề xuất</h2>
                <p className="text-gray-400 font-bold">Dựa trên sở thích và vị trí của bạn</p>
              </div>
              <div className="flex gap-4">
                <button className="p-3 rounded-2xl bg-white border border-gray-100 text-gray-400 hover:text-[#FF5722] transition-all shadow-sm">
                  <Filter size={20} />
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              {filteredRestaurants.length > 0 ? (
                filteredRestaurants.map(res => (
                  <RestaurantCard key={res.id} restaurant={res} />
                ))
              ) : (
                <div className="col-span-full text-center py-32 bg-white rounded-[48px] border-4 border-dashed border-gray-50">
                  <div className="w-24 h-24 bg-orange-50 rounded-full flex items-center justify-center mx-auto mb-8 shadow-sm">
                    <Search size={40} className="text-[#FF5722]" />
                  </div>
                  <h3 className="text-2xl text-gray-900 font-black mb-2">Không tìm thấy quán phù hợp</h3>
                  <p className="text-gray-400 font-bold">Thử thay đổi bộ lọc hoặc từ khoá tìm kiếm nhé!</p>
                </div>
              )}
            </div>

            {/* Load More Button */}
            {filteredRestaurants.length > 0 && (
              <div className="mt-16 text-center">
                <button className="bg-white border-2 border-gray-100 text-gray-900 px-12 py-5 rounded-[24px] font-black text-lg hover:border-[#FF5722] hover:text-[#FF5722] transition-all shadow-sm active:scale-95">
                  Xem thêm nhà hàng
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Newsletter Section */}
        <div className="mt-20 sm:mt-32 mb-10 sm:mb-20">
          <div className="bg-gray-900 rounded-[32px] sm:rounded-[64px] p-8 sm:p-16 lg:p-24 relative overflow-hidden">
            <div className="absolute top-0 right-0 w-1/2 h-full bg-gradient-to-l from-orange-500/20 to-transparent" />
            <div className="relative z-10 flex flex-col lg:flex-row items-center justify-between gap-10 sm:gap-16">
              <div className="max-w-xl text-center lg:text-left">
                <h3 className="text-white font-black text-3xl sm:text-5xl mb-4 sm:mb-6 leading-tight">Đừng bỏ lỡ các ưu đãi!</h3>
                <p className="text-gray-400 text-base sm:text-xl leading-relaxed">
                  Đăng ký nhận tin để là người đầu tiên biết về món mới và voucher độc quyền.
                </p>
              </div>
              <div className="w-full lg:w-auto">
                <div className="flex flex-col sm:flex-row gap-4">
                  <input 
                    type="email" 
                    placeholder="Email của bạn"
                    className="bg-white/10 border-white/20 rounded-xl sm:rounded-[24px] py-4 sm:py-5 px-6 sm:px-8 text-white text-sm sm:text-lg focus:ring-2 focus:ring-[#FF5722] w-full sm:w-80 placeholder:text-gray-500"
                  />
                  <button className="bg-[#FF5722] text-white px-8 sm:px-10 py-4 sm:py-5 rounded-xl sm:rounded-[24px] font-black text-sm sm:text-lg hover:bg-[#E64A19] transition-all shadow-xl shadow-orange-900/20 active:scale-95">
                    Đăng ký
                  </button>
                </div>
                <p className="text-gray-500 text-sm mt-6 text-center lg:text-left">
                  Chúng tôi cam kết bảo mật thông tin của bạn. <a href="#" className="underline">Chính sách bảo mật</a>
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

    </motion.div>
  );
}
