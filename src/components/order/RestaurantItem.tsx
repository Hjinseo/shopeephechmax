import React from 'react';
import { motion } from 'motion/react';
import { useNavigate } from 'react-router-dom';
import { Star, Clock, MapPin } from 'lucide-react';
import { Restaurant } from '../../types';

export const RestaurantItem = ({ restaurant }: { restaurant: Restaurant, key?: string | number }) => {
  const navigate = useNavigate();
  return (
    <motion.div
      whileHover={{ y: -4 }}
      whileTap={{ scale: 0.98 }}
      onClick={() => navigate(`/restaurant/${restaurant.id}`)}
      className="bg-white p-4 rounded-[24px] flex flex-col gap-3 shadow-sm border border-gray-100 cursor-pointer group"
    >
      <div className="relative aspect-[4/3] w-full overflow-hidden rounded-2xl">
        <img 
          src={restaurant.image} 
          className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" 
          alt={restaurant.name} 
          referrerPolicy="no-referrer" 
        />
        <div className="absolute top-2 right-2 bg-white/90 backdrop-blur-sm px-2 py-1 rounded-lg flex items-center gap-1 shadow-sm">
          <Star size={10} className="text-yellow-500 fill-yellow-500" />
          <span className="text-[10px] font-black">{restaurant.rating}</span>
        </div>
      </div>
      <div>
        <h4 className="font-bold text-sm text-[#333333] line-clamp-1 group-hover:text-[#FF5722] transition-colors">{restaurant.name}</h4>
        <div className="flex items-center justify-between mt-1">
          <div className="flex items-center gap-1 text-gray-400">
            <Clock size={10} />
            <span className="text-[10px] font-bold">{restaurant.deliveryTime}</span>
          </div>
          <div className="flex items-center gap-1 text-gray-400">
            <MapPin size={10} />
            <span className="text-[10px] font-bold">{restaurant.distance}</span>
          </div>
        </div>
      </div>
    </motion.div>
  );
};
