import React, { useState, useEffect, useMemo } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'motion/react';
import { Search, ArrowLeft, X, TrendingUp, Clock, Star, MapPin, ChevronRight, Filter, SlidersHorizontal } from 'lucide-react';
import { RESTAURANTS, CATEGORIES } from '../data';
import { FoodCard } from '../components/FoodCard';
import { useRestaurants } from '../context/RestaurantContext';

const RECENT_SEARCHES = ['Trà sữa', 'Gà rán', 'Bún chả', 'Pizza'];
const TRENDING_SEARCHES = ['Cơm tấm', 'Bánh mì', 'Phở', 'Gà rán', 'Trà sữa', 'Bún bò'];

// Helper to normalize Vietnamese search
const removeAccents = (str: string) => {
  return str.normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'D')
    .toLowerCase();
};

export default function SearchScreen() {
  const navigate = useNavigate();
  const location = useLocation();
  const { restaurants, loading } = useRestaurants();
  const [searchQuery, setSearchQuery] = useState(location.state?.query || '');
  const [isSearching, setIsSearching] = useState(false);
  
  // Filter States
  const [priceRange, setPriceRange] = useState<[number, number]>([0, 500000]);
  const [minRating, setMinRating] = useState(0);
  const [maxDeliveryTime, setMaxDeliveryTime] = useState(60);
  const [sortBy, setSortBy] = useState<'popular' | 'price-low' | 'price-high' | 'rating'>('popular');

  const allDishes = useMemo(() => 
    restaurants.flatMap(res => res.menu.map(food => ({ 
      ...food, 
      restaurantId: res.id, 
      restaurantName: res.name,
      restaurantRating: res.rating,
      restaurantDeliveryTime: parseInt(res.deliveryTime) || 30
    }))), 
  [restaurants]);

  const results = useMemo(() => {
    if (searchQuery.trim() === '') return [];

    const normalizedQuery = removeAccents(searchQuery);

    let filtered = allDishes.filter(food => {
      const normalizedFoodName = removeAccents(food.name);
      const normalizedResName = removeAccents(food.restaurantName);
      const normalizedDesc = removeAccents(food.description || '');

      const matchesSearch = normalizedFoodName.includes(normalizedQuery) || 
                           normalizedResName.includes(normalizedQuery) ||
                           normalizedDesc.includes(normalizedQuery);

      return matchesSearch &&
             food.price >= priceRange[0] &&
             food.price <= priceRange[1] &&
             food.restaurantRating >= minRating &&
             food.restaurantDeliveryTime <= maxDeliveryTime;
    });

    // Sorting
    switch (sortBy) {
      case 'price-low':
        filtered.sort((a, b) => a.price - b.price);
        break;
      case 'price-high':
        filtered.sort((a, b) => b.price - a.price);
        break;
      case 'rating':
        filtered.sort((a, b) => b.restaurantRating - a.restaurantRating);
        break;
      default:
        // 'popular' - just keep original order for now
        break;
    }

    return filtered;
  }, [searchQuery, priceRange, minRating, maxDeliveryTime, sortBy, allDishes]);

  const resetFilters = () => {
    setPriceRange([0, 500000]);
    setMinRating(0);
    setMaxDeliveryTime(60);
    setSortBy('popular');
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-white">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-orange-500"></div>
      </div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="min-h-screen bg-[#F8F9FA]"
    >
      {/* Header Section */}
      <div className="bg-white border-b border-gray-100 sticky top-0 z-40 lg:hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-4 h-16">
            <button 
              onClick={() => navigate(-1)} 
              className="p-2 hover:bg-gray-100 rounded-full transition-colors text-gray-600"
            >
              <ArrowLeft size={24} />
            </button>
            <h1 className="text-xl font-bold text-[#333333]">Tìm kiếm</h1>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 lg:py-12">
        <div className="flex flex-col lg:flex-row gap-12">
          {/* Sidebar: Filters & Trending */}
          <aside className="lg:w-1/4 space-y-10">
            {/* Search Input (Desktop) */}
            <div className="bg-white rounded-[32px] p-8 shadow-sm border border-gray-50">
              <h3 className="font-black text-gray-900 text-xl mb-6">Tìm kiếm</h3>
              <div className="relative">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
                <input
                  autoFocus
                  type="text"
                  placeholder="Món ăn, nhà hàng..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full bg-gray-50 border-none rounded-2xl py-4 pl-12 pr-10 text-sm focus:ring-2 focus:ring-[#FF5722] transition-all font-medium"
                />
                {searchQuery && (
                  <button 
                    onClick={() => setSearchQuery('')}
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                  >
                    <X size={18} />
                  </button>
                )}
              </div>
            </div>

            {/* Filters */}
            <div className="bg-white rounded-[32px] p-8 shadow-sm border border-gray-50">
              <div className="flex items-center justify-between mb-6">
                <h3 className="font-black text-gray-900 text-xl flex items-center gap-2">
                  <SlidersHorizontal size={20} className="text-[#FF5722]" />
                  Bộ lọc
                </h3>
                <button 
                  onClick={resetFilters}
                  className="text-xs font-bold text-gray-400 hover:text-[#FF5722]"
                >
                  Đặt lại
                </button>
              </div>

              {/* Price Range */}
              <div className="mb-8">
                <p className="text-sm font-black text-gray-900 mb-4 uppercase tracking-wider">Khoảng giá</p>
                <div className="space-y-4">
                  <input 
                    type="range" 
                    min="0" 
                    max="500000" 
                    step="10000"
                    value={priceRange[1]}
                    onChange={(e) => setPriceRange([0, parseInt(e.target.value)])}
                    className="w-full h-2 bg-gray-100 rounded-lg appearance-none cursor-pointer accent-[#FF5722]"
                  />
                  <div className="flex justify-between text-xs font-bold text-gray-500">
                    <span>0đ</span>
                    <span>Dưới {priceRange[1].toLocaleString('vi-VN')}đ</span>
                  </div>
                </div>
              </div>

              {/* Min Rating */}
              <div className="mb-8">
                <p className="text-sm font-black text-gray-900 mb-4 uppercase tracking-wider">Đánh giá</p>
                <div className="flex gap-2">
                  {[0, 3, 4, 4.5].map((rating) => (
                    <button
                      key={rating}
                      onClick={() => setMinRating(rating)}
                      className={`flex-1 py-2 rounded-xl text-xs font-bold transition-all border ${
                        minRating === rating 
                          ? 'bg-[#FF5722] text-white border-[#FF5722] shadow-lg shadow-orange-100' 
                          : 'bg-white text-gray-500 border-gray-100 hover:border-orange-200'
                      }`}
                    >
                      {rating === 0 ? 'Tất cả' : `${rating}+`}
                    </button>
                  ))}
                </div>
              </div>

              {/* Delivery Time */}
              <div>
                <p className="text-sm font-black text-gray-900 mb-4 uppercase tracking-wider">Thời gian giao</p>
                <div className="space-y-2">
                  {[20, 30, 45, 60].map((time) => (
                    <button
                      key={time}
                      onClick={() => setMaxDeliveryTime(time)}
                      className={`w-full flex items-center justify-between p-3 rounded-xl text-sm font-bold transition-all ${
                        maxDeliveryTime === time 
                          ? 'bg-orange-50 text-[#FF5722] border-orange-100' 
                          : 'text-gray-500 hover:bg-gray-50'
                      }`}
                    >
                      <span>Dưới {time} phút</span>
                      {maxDeliveryTime === time && <div className="w-2 h-2 bg-[#FF5722] rounded-full" />}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Trending Searches */}
            <div className="bg-white rounded-[32px] p-8 shadow-sm border border-gray-50">
              <h3 className="font-black text-gray-900 text-xl mb-6 flex items-center gap-2">
                <TrendingUp size={20} className="text-[#FF5722]" />
                Xu hướng
              </h3>
              <div className="space-y-3">
                {TRENDING_SEARCHES.map((item, idx) => (
                  <button
                    key={idx}
                    onClick={() => setSearchQuery(item)}
                    className="w-full flex items-center justify-between p-4 bg-gray-50 rounded-2xl hover:bg-orange-50 hover:text-[#FF5722] transition-all group"
                  >
                    <div className="flex items-center gap-4">
                      <span className={`text-sm font-black ${idx < 3 ? 'text-[#FF5722]' : 'text-gray-300'}`}>0{idx + 1}</span>
                      <span className="text-sm font-bold text-gray-700 group-hover:text-[#FF5722] transition-colors">{item}</span>
                    </div>
                    <ChevronRight size={16} className="text-gray-300 group-hover:text-[#FF5722]" />
                  </button>
                ))}
              </div>
            </div>

            {/* Categories */}
            <div className="bg-white rounded-[32px] p-8 shadow-sm border border-gray-50">
              <h3 className="font-black text-gray-900 text-xl mb-6">Danh mục</h3>
              <div className="grid grid-cols-2 gap-4">
                {CATEGORIES.map((cat) => (
                  <button
                    key={cat.id}
                    onClick={() => navigate('/home', { state: { categoryId: cat.id } })}
                    className="flex flex-col items-center gap-3 p-4 rounded-2xl hover:bg-orange-50 transition-all border border-transparent hover:border-orange-100"
                  >
                    <span className="text-3xl">{cat.icon}</span>
                    <span className="text-[11px] font-black text-gray-600 text-center uppercase tracking-wider">{cat.name}</span>
                  </button>
                ))}
              </div>
            </div>
          </aside>

          {/* Main Content: Results */}
          <main className="lg:w-3/4">
            {!searchQuery ? (
              <div className="bg-white rounded-[48px] p-16 text-center border border-gray-50 shadow-sm">
                <div className="w-32 h-32 bg-orange-50 rounded-full flex items-center justify-center mx-auto mb-8">
                  <Search size={48} className="text-[#FF5722]" />
                </div>
                <h2 className="text-3xl font-black text-gray-900 mb-4">Bạn đang thèm món gì?</h2>
                <p className="text-gray-400 font-bold text-lg max-w-md mx-auto">
                  Nhập tên món ăn hoặc nhà hàng để ShopeeFake tìm giúp bạn nhé!
                </p>
                
                <div className="mt-12">
                  <p className="text-xs font-black text-gray-300 uppercase tracking-[0.2em] mb-6">Tìm kiếm gần đây</p>
                  <div className="flex flex-wrap justify-center gap-3">
                    {RECENT_SEARCHES.map((item, idx) => (
                      <button
                        key={idx}
                        onClick={() => setSearchQuery(item)}
                        className="bg-gray-50 px-6 py-3 rounded-2xl text-sm text-gray-600 font-bold hover:bg-gray-100 transition-all flex items-center gap-2"
                      >
                        <Clock size={16} className="text-gray-300" />
                        {item}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            ) : (
              <div className="space-y-8">
                <div className="flex items-center justify-between">
                  <div>
                    <h2 className="text-3xl font-black text-gray-900 mb-2">Kết quả cho "{searchQuery}"</h2>
                    <p className="text-gray-400 font-bold">Tìm thấy {results.length} món ăn phù hợp</p>
                  </div>
                  <div className="flex gap-3">
                    <select 
                      value={sortBy}
                      onChange={(e) => setSortBy(e.target.value as any)}
                      className="bg-white px-6 py-3 rounded-2xl border border-gray-100 font-black text-sm text-gray-600 shadow-sm focus:ring-2 focus:ring-[#FF5722] outline-none cursor-pointer"
                    >
                      <option value="popular">Phổ biến nhất</option>
                      <option value="price-low">Giá thấp đến cao</option>
                      <option value="price-high">Giá cao đến thấp</option>
                      <option value="rating">Đánh giá cao nhất</option>
                    </select>
                  </div>
                </div>

                {results.length > 0 ? (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    {results.map((food) => (
                      <motion.div 
                        key={food.id}
                        layout
                        initial={{ opacity: 0, scale: 0.9 }}
                        animate={{ opacity: 1, scale: 1 }}
                        className="bg-white p-6 rounded-[32px] border border-gray-50 shadow-sm hover:shadow-xl hover:shadow-orange-100/30 transition-all group cursor-pointer"
                        onClick={() => navigate(`/restaurant/${food.restaurantId}/food/${food.id}`)}
                      >
                        <div className="flex gap-6">
                          <div className="relative w-32 h-32 flex-shrink-0">
                            <img 
                              src={food.image} 
                              className="w-full h-full rounded-2xl object-cover transition-transform duration-500 group-hover:scale-110" 
                              alt={food.name}
                              referrerPolicy="no-referrer"
                            />
                            <div className="absolute top-2 left-2 bg-white/90 backdrop-blur-md px-2 py-1 rounded-lg flex items-center gap-1 text-[10px] font-black shadow-sm">
                              <Star size={10} className="text-yellow-400 fill-yellow-400" />
                              4.8
                            </div>
                          </div>
                          <div className="flex-1 flex flex-col justify-between">
                            <div>
                              <h4 className="text-xl font-black text-gray-900 group-hover:text-[#FF5722] transition-colors line-clamp-1">{food.name}</h4>
                              <div className="flex items-center gap-2 mt-2 text-gray-400">
                                <MapPin size={14} />
                                <span className="text-xs font-bold truncate">{food.restaurantName}</span>
                              </div>
                            </div>
                            <div className="flex items-center justify-between pt-4">
                              <span className="text-2xl font-black text-[#FF5722]">{food.price.toLocaleString('vi-VN')}đ</span>
                              <button className="bg-gray-900 text-white w-10 h-10 rounded-xl flex items-center justify-center hover:bg-[#FF5722] transition-all shadow-lg active:scale-90">
                                <ChevronRight size={20} />
                              </button>
                            </div>
                          </div>
                        </div>
                      </motion.div>
                    ))}
                  </div>
                ) : (
                  <div className="bg-white rounded-[48px] py-32 text-center border border-gray-50 shadow-sm">
                    <div className="w-24 h-24 bg-gray-50 rounded-full flex items-center justify-center mx-auto mb-8">
                      <Search size={40} className="text-gray-200" />
                    </div>
                    <h3 className="text-2xl font-black text-gray-900 mb-2">Không tìm thấy kết quả</h3>
                    <p className="text-gray-400 font-bold">Thử tìm kiếm với từ khoá khác nhé!</p>
                    <button 
                      onClick={() => setSearchQuery('')}
                      className="mt-8 text-[#FF5722] font-black hover:underline"
                    >
                      Xoá tìm kiếm
                    </button>
                  </div>
                )}
              </div>
            )}
          </main>
        </div>
      </div>
    </motion.div>
  );
}
