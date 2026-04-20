import React, { createContext, useContext, useState, useEffect } from 'react';
import { CartItem, Food, Voucher } from '../types';

interface CartContextType {
  cart: CartItem[];
  addToCart: (food: Food, restaurantId: string) => void;
  removeFromCart: (foodId: string) => void;
  updateQuantity: (foodId: string, delta: number) => void;
  addMultipleToCart: (items: CartItem[]) => void;
  clearCart: () => void;
  selectedGlobalVoucher: Voucher | null;
  selectedRestaurantVoucher: Voucher | null;
  setGlobalVoucher: (voucher: Voucher | null) => void;
  setRestaurantVoucher: (voucher: Voucher | null) => void;
  totalItems: number;
  totalPrice: number;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

export const CartProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [cart, setCart] = useState<CartItem[]>([]);
  const [selectedGlobalVoucher, setSelectedGlobalVoucher] = useState<Voucher | null>(null);
  const [selectedRestaurantVoucher, setSelectedRestaurantVoucher] = useState<Voucher | null>(null);

  const setGlobalVoucher = (voucher: Voucher | null) => setSelectedGlobalVoucher(voucher);
  const setRestaurantVoucher = (voucher: Voucher | null) => setSelectedRestaurantVoucher(voucher);

  const addToCart = (food: Food, restaurantId: string) => {
    setCart(prev => {
      const existing = prev.find(item => item.id === food.id);
      if (existing) {
        return prev.map(item => item.id === food.id ? { ...item, quantity: item.quantity + 1 } : item);
      }
      return [...prev, { ...food, quantity: 1, restaurantId }];
    });
  };

  const removeFromCart = (foodId: string) => {
    setCart(prev => prev.filter(item => item.id !== foodId));
  };

  const updateQuantity = (foodId: string, delta: number) => {
    setCart(prev => prev.map(item => {
      if (item.id === foodId) {
        const newQty = Math.max(0, item.quantity + delta);
        return { ...item, quantity: newQty };
      }
      return item;
    }).filter(item => item.quantity > 0));
  };

  const addMultipleToCart = (items: CartItem[]) => {
    setCart(prev => {
      let newCart = [...prev];
      items.forEach(newItem => {
        const existingIdx = newCart.findIndex(item => item.id === newItem.id);
        if (existingIdx > -1) {
          newCart[existingIdx] = { 
            ...newCart[existingIdx], 
            quantity: newCart[existingIdx].quantity + newItem.quantity 
          };
        } else {
          newCart.push({ ...newItem });
        }
      });
      return newCart;
    });
  };

  const clearCart = () => {
    setCart([]);
    setSelectedGlobalVoucher(null);
    setSelectedRestaurantVoucher(null);
  };

  const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
  const totalPrice = cart.reduce((sum, item) => {
    const activePrice = item.isFlashSale && item.flashSalePrice 
      ? item.flashSalePrice 
      : (item.isPromoActive && item.promoPrice) 
        ? item.promoPrice 
        : item.price;
    return sum + (activePrice * item.quantity);
  }, 0);

  return (
    <CartContext.Provider value={{ 
      cart, 
      addToCart, 
      removeFromCart, 
      updateQuantity, 
      addMultipleToCart, 
      clearCart, 
      selectedGlobalVoucher,
      selectedRestaurantVoucher,
      setGlobalVoucher,
      setRestaurantVoucher,
      totalItems, 
      totalPrice 
    }}>
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => {
  const context = useContext(CartContext);
  if (!context) throw new Error('useCart must be used within a CartProvider');
  return context;
};
