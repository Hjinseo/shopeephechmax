import React from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'motion/react';
import { ArrowLeft, Heart, Star, Clock, MapPin, ShoppingBag, Search } from 'lucide-react';
import { RESTAURANTS } from '../data';
import { useCart } from '../context/CartContext';
import { useFavorites } from '../context/FavoriteContext';

export default function LikesScreen() {
  const navigate = useNavigate();
  const { totalItems } = useCart();
  const { favorites } = useFavorites();
  
  const likedRestaurants = RESTAURANTS.filter(res => favorites.includes(res.id));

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
            <h1 className="text-xl font-bold text-[#333333]">Yêu thích</h1>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 lg:py-12">
        {/* Header Section */}
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-12 gap-6">
          <div>
            <div className="flex items-center gap-4 mb-4">
              <div className="w-12 h-12 bg-orange-100 rounded-2xl flex items-center justify-center">
                <Heart size={24} className="text-[#FF5722] fill-[#FF5722]" />
              </div>
              <h1 className="text-4xl font-black text-gray-900">Yêu thích</h1>
            </div>
            <p className="text-gray-400 font-bold text-lg">
              {likedRestaurants.length > 0 
                ? `Bạn đang có ${likedRestaurants.length} nhà hàng yêu thích` 
                : 'Lưu lại những nhà hàng bạn yêu thích để đặt lại nhanh hơn'}
            </p>
          </div>
          
          {likedRestaurants.length > 0 && (
            <div className="flex gap-3">
              <button className="bg-white px-6 py-3 rounded-2xl border border-gray-100 font-black text-sm text-gray-600 shadow-sm hover:shadow-md transition-all">
                Mới nhất
              </button>
              <button className="bg-white px-6 py-3 rounded-2xl border border-gray-100 font-black text-sm text-gray-600 shadow-sm hover:shadow-md transition-all">
                Gần tôi nhất
              </button>
            </div>
          )}
        </div>

        {/* Content Grid */}
        {likedRestaurants.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
            {likedRestaurants.map((restaurant) => (
              <motion.div
                key={restaurant.id}
                layout
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                whileHover={{ y: -8 }}
                onClick={() => navigate(`/restaurant/${restaurant.id}`)}
                className="bg-white rounded-[40px] overflow-hidden shadow-sm hover:shadow-2xl hover:shadow-orange-100/50 transition-all group cursor-pointer border border-gray-50"
              >
                <div className="relative h-56">
                  <img 
                    src={restaurant.image} 
                    className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110" 
                    alt={restaurant.name} 
                    referrerPolicy="no-referrer"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                  
                  <div className="absolute top-4 right-4">
                    <button 
                      onClick={(e) => {
                        e.stopPropagation();
                        // Toggle favorite logic would go here
                      }}
                      className="bg-white/90 backdrop-blur-md p-3 rounded-2xl shadow-lg hover:scale-110 active:scale-95 transition-all"
                    >
                      <Heart size={20} className="text-[#FF5722] fill-[#FF5722]" />
                    </button>
                  </div>

                  <div className="absolute bottom-4 left-4 flex gap-2">
                    <div className="bg-white/90 backdrop-blur-md px-3 py-1.5 rounded-xl flex items-center gap-1.5 shadow-sm">
                      <Star size={14} className="text-yellow-400 fill-yellow-400" />
                      <span className="text-xs font-black">{restaurant.rating}</span>
                    </div>
                    <div className="bg-gray-900/80 backdrop-blur-md px-3 py-1.5 rounded-xl flex items-center gap-1.5 shadow-sm text-white">
                      <Clock size={14} />
                      <span className="text-xs font-black">{restaurant.deliveryTime}</span>
                    </div>
                  </div>
                </div>

                <div className="p-8">
                  <div className="flex items-start justify-between mb-4">
                    <div>
                      <h3 className="text-xl font-black text-gray-900 group-hover:text-[#FF5722] transition-colors mb-2">{restaurant.name}</h3>
                      <div className="flex items-center gap-2 text-gray-400">
                        <MapPin size={14} />
                        <span className="text-xs font-bold">{restaurant.distance} • Quận 1, TP. HCM</span>
                      </div>
                    </div>
                  </div>
                  
                  <div className="pt-6 border-t border-gray-50 flex items-center justify-between">
                    <div className="flex -space-x-2">
                      {[1, 2, 3].map((i) => (
                        <div key={i} className="w-8 h-8 rounded-full border-2 border-white bg-gray-100 overflow-hidden">
                          <img src={`https://i.pravatar.cc/100?img=${i + 10}`} alt="user" referrerPolicy="no-referrer" />
                        </div>
                      ))}
                      <div className="w-8 h-8 rounded-full border-2 border-white bg-orange-50 flex items-center justify-center text-[10px] font-black text-[#FF5722]">
                        +12
                      </div>
                    </div>
                    <button className="text-sm font-black text-gray-400 group-hover:text-[#FF5722] transition-colors flex items-center gap-1">
                      Xem thực đơn
                      <ArrowLeft size={16} className="rotate-180" />
                    </button>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        ) : (
          <div className="bg-white rounded-[64px] py-32 text-center border border-gray-50 shadow-sm max-w-3xl mx-auto">
            <div className="w-32 h-32 bg-orange-50 rounded-[40px] flex items-center justify-center mx-auto mb-8 rotate-12">
              <Heart size={56} className="text-[#FF5722] opacity-20" />
            </div>
            <h2 className="text-3xl font-black text-gray-900 mb-4">Danh sách trống</h2>
            <p className="text-gray-400 font-bold text-lg mb-12 max-w-md mx-auto">
              Bạn chưa yêu thích nhà hàng nào. Hãy khám phá và lưu lại những địa điểm tuyệt vời nhé!
            </p>
            <button 
              onClick={() => navigate('/home')}
              className="bg-[#FF5722] text-white px-10 py-5 rounded-[24px] font-black text-lg shadow-xl shadow-orange-100 hover:scale-105 active:scale-95 transition-all"
            >
              Khám phá ngay
            </button>
          </div>
        )}
      </div>
    </motion.div>
  );
}
