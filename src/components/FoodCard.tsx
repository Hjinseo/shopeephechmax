import React from 'react';
import { motion } from 'motion/react';
import { useNavigate, useLocation } from 'react-router-dom';
import { Plus, Minus, Lock } from 'lucide-react';
import { Food } from '../types';
import { useCart } from '../context/CartContext';
import { useUser } from '../context/UserContext';
import { useRestaurants } from '../context/RestaurantContext';

interface FoodCardProps {
  food: Food;
  restaurantId: string;
  horizontal?: boolean;
  onClick?: () => void;
}

export const FoodCard: React.FC<FoodCardProps> = ({ food, restaurantId, horizontal = true, onClick }) => {
  const { addToCart, updateQuantity, cart } = useCart();
  const { isLoggedIn } = useUser();
  const navigate = useNavigate();
  const location = useLocation();
  const cartItem = cart.find(item => item.id === food.id);
  const { restaurants } = useRestaurants();
  const restaurant = restaurants.find(r => r.id === restaurantId);
  const isClosed = restaurant?.status === 'CLOSED';
  const isDisabled = food.available === false || isClosed;
  const isFlashSale = food.isFlashSale && food.flashSalePrice;
  const isPromo = food.isPromoActive && food.promoPrice;

  const handleAdd = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (isDisabled) return;
    if (!isLoggedIn) {
      navigate('/login', { state: { from: location.pathname } });
      return;
    }
    addToCart(food, restaurantId);
  };

  const handleUpdate = (e: React.MouseEvent, delta: number) => {
    e.stopPropagation();
    if (!isLoggedIn) {
      navigate('/login', { state: { from: location.pathname } });
      return;
    }
    updateQuantity(food.id, delta);
  };

  if (horizontal) {
    return (
      <motion.div
        whileTap={isDisabled ? {} : { scale: 0.98 }}
        onClick={onClick}
        className={`flex gap-4 items-center bg-white p-3 rounded-3xl cursor-pointer border border-gray-50 hover:border-orange-100 transition-all shadow-sm ${
          isDisabled ? 'opacity-70 grayscale-[0.5]' : ''
        }`}
      >
        <div className="relative w-24 h-24 shrink-0 bg-gray-100 rounded-2xl overflow-hidden shadow-inner">
          <img 
            src={food.image} 
            className="w-full h-full object-cover" 
            alt={food.name} 
            referrerPolicy="no-referrer" 
            onError={(e) => {
              (e.target as HTMLImageElement).src = 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=400&q=80';
            }}
          />
          {isDisabled && (
            <div className="absolute inset-0 bg-black/20 flex items-center justify-center">
              <Lock className="text-white drop-shadow-md" size={24} />
            </div>
          )}
          {cartItem && !isDisabled && (
            <div className="absolute top-1.5 right-1.5 bg-[#FF5722] text-white text-[10px] font-bold w-5 h-5 rounded-full flex items-center justify-center border-2 border-white shadow-sm">
              {cartItem.quantity}
            </div>
          )}
        </div>
        <div className="flex-1 min-w-0 py-1">
          <div className="flex items-center gap-2">
            <h3 className="font-bold text-[15px] text-[#333333] truncate leading-tight">{food.name}</h3>
            {food.available === false && <span className="text-[9px] font-black bg-red-100 text-red-600 px-1.5 py-0.5 rounded-full uppercase">Hết món</span>}
            {isClosed && <span className="text-[9px] font-black bg-gray-100 text-gray-600 px-1.5 py-0.5 rounded-full uppercase">Đóng cửa</span>}
            {isFlashSale && <span className="text-[9px] font-black bg-[#FF5722] text-white px-1.5 py-0.5 rounded-full uppercase border border-orange-200 shadow-sm animate-pulse">FLASH SALE</span>}
            {isPromo && !isFlashSale && <span className="text-[9px] font-black bg-orange-100 text-[#FF5722] px-1.5 py-0.5 rounded-full uppercase border border-orange-200 shadow-sm animate-pulse">Khuyến mãi</span>}
          </div>
          <p className="text-[11px] text-gray-400 mt-1 line-clamp-2 leading-snug font-medium">{food.description}</p>
          <div className="flex items-center justify-between mt-3">
            <div className="flex flex-col">
              {isFlashSale ? (
                <>
                  <span className={`font-black text-[15px] tracking-tight ${isDisabled ? 'text-gray-400' : 'text-[#FF5722]'}`}>
                    {food.flashSalePrice?.toLocaleString('vi-VN')}đ
                  </span>
                  <span className="text-[10px] text-gray-400 line-through font-medium leading-none mt-0.5">
                    {food.price.toLocaleString('vi-VN')}đ
                  </span>
                </>
              ) : isPromo ? (
                <>
                  <span className={`font-black text-[15px] tracking-tight ${isDisabled ? 'text-gray-400' : 'text-[#FF5722]'}`}>
                    {food.promoPrice?.toLocaleString('vi-VN')}đ
                  </span>
                  <span className="text-[10px] text-gray-400 line-through font-medium leading-none mt-0.5">
                    {food.price.toLocaleString('vi-VN')}đ
                  </span>
                </>
              ) : (
                <span className={`font-black text-[15px] tracking-tight ${isDisabled ? 'text-gray-400' : 'text-[#FF5722]'}`}>
                  {food.price.toLocaleString('vi-VN')}đ
                </span>
              )}
            </div>
            
            {cartItem && !isDisabled ? (
              <div className="flex items-center gap-2 bg-orange-50 rounded-xl p-1 border border-orange-100 shadow-sm">
                <button 
                  onClick={(e) => handleUpdate(e, -1)}
                  className="w-7 h-7 flex items-center justify-center text-gray-400 hover:text-gray-600 transition-colors"
                >
                  <Minus size={16} />
                </button>
                <span className="text-xs font-bold w-4 text-center text-gray-800">{cartItem.quantity}</span>
                <button 
                  onClick={(e) => handleUpdate(e, 1)}
                  className="w-7 h-7 flex items-center justify-center text-[#FF5722] hover:scale-110 transition-transform"
                >
                  <Plus size={16} />
                </button>
              </div>
            ) : (
              <motion.button
                whileTap={isDisabled ? {} : { scale: 0.9 }}
                onClick={handleAdd}
                disabled={isDisabled}
                className={`px-4 py-2 rounded-2xl text-[12px] font-bold flex items-center gap-1.5 transition-all ${
                  isDisabled 
                    ? 'bg-gray-100 text-gray-400 border border-gray-200 cursor-not-allowed' 
                    : 'bg-[#FF5722] text-white shadow-md shadow-orange-100 hover:bg-[#F4511E]'
                }`}
              >
                {isDisabled ? <Lock size={12} /> : <Plus size={16} />}
                {isDisabled ? 'Tạm hết' : 'Thêm'}
              </motion.button>
            )}
          </div>
        </div>
      </motion.div>
    );
  }

  // Vertical card for grid layouts (e.g. Home recommendations)
  return (
    <motion.div
      whileTap={isDisabled ? {} : { scale: 0.98 }}
      onClick={onClick}
      className={`bg-white rounded-[28px] overflow-hidden shadow-sm border border-gray-100 flex flex-col w-44 shrink-0 hover:border-orange-100 transition-all group ${
        isDisabled ? 'opacity-70 grayscale-[0.5]' : ''
      }`}
    >
      <div className="relative h-36 bg-gray-100 overflow-hidden">
        <img 
          src={food.image} 
          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110" 
          alt={food.name} 
          referrerPolicy="no-referrer"
          onError={(e) => {
            (e.target as HTMLImageElement).src = 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=400&q=80';
          }}
        />
        {isDisabled && (
          <div className="absolute inset-0 bg-black/20 flex items-center justify-center">
            <Lock className="text-white drop-shadow-md" size={32} />
          </div>
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-black/10 to-transparent" />
        {cartItem && !isDisabled && (
          <div className="absolute top-2.5 right-2.5 bg-[#FF5722] text-white text-[10px] font-bold w-6 h-6 rounded-full flex items-center justify-center border-2 border-white shadow-md">
            {cartItem.quantity}
          </div>
        )}
      </div>
      <div className="p-3.5 flex-1 flex flex-col gap-1">
        <div className="flex items-center gap-1">
          <h3 className="font-bold text-[13px] text-[#333333] line-clamp-1 leading-tight flex-1">{food.name}</h3>
          {food.available === false && <span className="text-[7px] font-black bg-red-100 text-red-600 px-1 rounded-full uppercase">Hết món</span>}
          {isFlashSale && <span className="text-[7px] font-black bg-[#FF5722] text-white px-1 rounded-full uppercase border border-orange-200 shadow-sm animate-pulse">FLASH</span>}
          {isPromo && !isFlashSale && <span className="text-[7px] font-black bg-orange-100 text-[#FF5722] px-1 rounded-full uppercase border border-orange-200">KM</span>}
        </div>
        <p className="text-[10px] text-gray-400 line-clamp-1 font-medium">Đã bán 100+</p>
        <div className="mt-2 flex items-center justify-between">
          <div className="flex flex-col">
            {isFlashSale ? (
              <>
                <span className={`font-black text-[14px] tracking-tight ${isDisabled ? 'text-gray-400' : 'text-[#FF5722]'}`}>
                  {food.flashSalePrice?.toLocaleString('vi-VN')}đ
                </span>
                <span className="text-[9px] text-gray-400 line-through font-medium leading-none">
                  {food.price.toLocaleString('vi-VN')}đ
                </span>
              </>
            ) : isPromo ? (
              <>
                <span className={`font-black text-[14px] tracking-tight ${isDisabled ? 'text-gray-400' : 'text-[#FF5722]'}`}>
                  {food.promoPrice?.toLocaleString('vi-VN')}đ
                </span>
                <span className="text-[9px] text-gray-400 line-through font-medium leading-none">
                  {food.price.toLocaleString('vi-VN')}đ
                </span>
              </>
            ) : (
              <span className={`font-black text-[14px] tracking-tight ${isDisabled ? 'text-gray-400' : 'text-[#FF5722]'}`}>
                {food.price.toLocaleString('vi-VN')}đ
              </span>
            )}
          </div>
          <motion.button
            whileTap={isDisabled ? {} : { scale: 0.8 }}
            onClick={handleAdd}
            disabled={isDisabled}
            className={`w-8 h-8 rounded-xl flex items-center justify-center transition-all ${
              isDisabled ? 'bg-gray-100 text-gray-400' : 'bg-[#FF5722] text-white shadow-md shadow-orange-100 hover:bg-[#F4511E]'
            }`}
          >
            {isDisabled ? <Lock size={14} /> : <Plus size={18} />}
          </motion.button>
        </div>
      </div>
    </motion.div>
  );
};
