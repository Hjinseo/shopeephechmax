import React, { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { motion } from 'motion/react';
import { ArrowLeft, Trash2, Plus, Minus, ShoppingBag, CreditCard, Wallet, Banknote, MapPin, ChevronRight, Ticket, QrCode, CheckCircle2, Store } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useOrders } from '../context/OrderContext';
import { useUser } from '../context/UserContext';
import { Voucher } from '../types';

const PaymentMethod = ({ id, icon: Icon, label, isActive, onClick }: { id: string, icon: any, label: string, isActive: boolean, onClick: () => void }) => (
  <button
    onClick={onClick}
    className={`flex items-center gap-2 md:gap-3 p-2 md:p-3 rounded-xl md:rounded-2xl border transition-all ${
      isActive ? 'border-[#FF5722] bg-orange-50' : 'border-gray-100 bg-white'
    }`}
  >
    <div className={`w-8 h-8 md:w-10 md:h-10 rounded-lg md:rounded-xl flex items-center justify-center ${isActive ? 'bg-[#FF5722] text-white' : 'bg-gray-50 text-gray-400'}`}>
      <Icon size={18} className="md:w-5 md:h-5" />
    </div>
    <span className={`text-xs md:text-sm font-bold ${isActive ? 'text-[#FF5722]' : 'text-gray-600'}`}>{label}</span>
  </button>
);

export default function CartScreen() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { 
    cart, 
    updateQuantity, 
    removeFromCart, 
    totalPrice, 
    totalItems, 
    clearCart,
    selectedGlobalVoucher,
    selectedRestaurantVoucher,
    setGlobalVoucher,
    setRestaurantVoucher 
  } = useCart();
  const { placeOrder } = useOrders();
  const { profile } = useUser();
  const [paymentMethod, setPaymentMethod] = useState('cod');
  const [promoCode, setPromoCode] = useState('');
  const [selectedCardId, setSelectedCardId] = useState<string | null>(null);
  const [useCoins, setUseCoins] = useState(false);

  const calculateDiscountValue = (voucher: Voucher | null) => {
    if (!voucher) return 0;
    if (voucher.discountType === 'fixed') {
      return voucher.discountValue;
    } else {
      let d = totalPrice * (voucher.discountValue / 100);
      if (voucher.maxDiscount) {
        d = Math.min(d, voucher.maxDiscount);
      }
      return d;
    }
  };

  const discountGlobal = calculateDiscountValue(selectedGlobalVoucher);
  const discountRestaurant = calculateDiscountValue(selectedRestaurantVoucher);
  const totalDiscount = discountGlobal + discountRestaurant;

  const coinBalance = profile.coins || 0;
  const maxCoinsToUse = Math.min(coinBalance, (totalPrice - totalDiscount) * 0.5); 
  const coinDiscount = useCoins ? maxCoinsToUse : 0;
  const finalPrice = Math.max(0, totalPrice - totalDiscount - coinDiscount);

  useEffect(() => {
    if (profile.cards.length > 0 && !selectedCardId) {
      setSelectedCardId(profile.cards[0].id);
    }
  }, [profile.cards]);

  useEffect(() => {
    const voucherId = searchParams.get('voucherId');
    const slot = searchParams.get('slot');
    
    if (voucherId) {
      const voucher = profile.vouchers.find(v => v.id === voucherId);
      if (voucher) {
        const currentResId = cart.length > 0 ? cart[0].restaurantId : '';
        
        if (slot === 'global') {
          if (!voucher.restaurantId) {
            setGlobalVoucher(voucher);
          } else {
            alert('Đây không phải là Voucher toàn sàn.');
          }
        } else if (slot === 'restaurant') {
          if (voucher.restaurantId === currentResId) {
            setRestaurantVoucher(voucher);
          } else {
            alert('Voucher này không áp dụng cho nhà hàng này.');
          }
        } else {
          // Compatibility for old behavior or direct links
          if (!voucher.restaurantId) {
            setGlobalVoucher(voucher);
          } else if (voucher.restaurantId === currentResId) {
            setRestaurantVoucher(voucher);
          }
        }
        
        // Clean URL after applying
        navigate('/cart', { replace: true });
      }
    }
  }, [searchParams, profile.vouchers, cart]);

  const applyPromo = () => {
    alert('Mã ưu đãi (Promo Code) hiện không hỗ trợ cộng dồn với Voucher.');
  };

  if (cart.length === 0) {
    return (
      <div className="min-h-screen bg-white flex flex-col items-center justify-center p-8">
        <div className="w-48 h-48 bg-gray-50 rounded-full flex items-center justify-center mb-6">
          <ShoppingBag size={80} className="text-gray-200" />
        </div>
        <h2 className="text-xl font-bold text-gray-800 mb-2">Giỏ hàng trống</h2>
        <p className="text-gray-500 text-center mb-8">Bạn chưa chọn món nào cả. Hãy khám phá ngay!</p>
        <button
          onClick={() => navigate('/home')}
          className="bg-[#FF5722] text-white font-bold py-4 px-12 rounded-2xl shadow-lg shadow-orange-200"
        >
          Khám phá ngay
        </button>
      </div>
    );
  }

  const handleCheckout = () => {
    // Flag if any item in the order has a promotion or is a flash sale
    const hasPromos = cart.some(item => 
      (item.isPromoActive && item.promoPrice) || item.isFlashSale
    );
    
    placeOrder(
      cart, 
      finalPrice, 
      hasPromos, 
      coinDiscount, 
      selectedGlobalVoucher, 
      selectedRestaurantVoucher,
      discountGlobal,
      discountRestaurant
    );
    clearCart();
    navigate('/orders');
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="min-h-screen bg-[#F8F9FA] pb-24"
    >
      {/* Header Section */}
      <div className="bg-white border-b border-gray-100 sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-4 h-20">
            <button 
              onClick={() => navigate(-1)} 
              className="p-2 hover:bg-gray-100 rounded-full transition-colors text-gray-600"
            >
              <ArrowLeft size={24} />
            </button>
            <h1 className="text-2xl font-bold text-[#333333]">Giỏ hàng</h1>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 lg:pt-12">
        {/* Breadcrumbs */}
        <nav className="flex items-center gap-3 text-xs font-black text-gray-400 uppercase tracking-[0.2em] mb-12">
          <button onClick={() => navigate('/home')} className="hover:text-[#FF5722] transition-colors">Trang chủ</button>
          <ChevronRight size={12} />
          <span className="text-gray-900">Giỏ hàng của bạn</span>
        </nav>
 
        <div className="flex flex-col lg:flex-row gap-12">
          {/* Left Column: Cart Items & Address */}
          <div className="lg:w-2/3 space-y-10">
            {/* Address Section */}
            <div className="bg-white p-6 rounded-3xl shadow-sm border border-gray-50">
              <div className="flex justify-between items-center mb-6">
                <h3 className="text-xl font-black text-gray-900 flex items-center gap-3">
                  <div className="w-10 h-10 bg-orange-50 rounded-xl flex items-center justify-center text-[#FF5722]">
                    <MapPin size={20} />
                  </div>
                  Địa chỉ giao hàng
                </h3>
                <button 
                  onClick={() => navigate('/address')}
                  className="bg-gray-50 px-4 py-2 rounded-xl text-xs text-[#FF5722] font-black hover:bg-orange-50 transition-all"
                >
                  Thay đổi
                </button>
              </div>
              <div className="bg-gray-50 p-6 rounded-2xl border border-gray-100 group cursor-pointer hover:bg-white hover:border-orange-100 transition-all" onClick={() => navigate('/address')}>
                <p className="text-gray-700 font-bold text-lg leading-relaxed">{profile.address}</p>
                <p className="text-gray-400 text-xs mt-1 font-medium">Giao hàng dự kiến: 20-30 phút</p>
              </div>
            </div>

            {/* Cart Items */}
            <div className="bg-white p-6 rounded-3xl shadow-sm border border-gray-50">
              <div className="flex justify-between items-center mb-8">
                <h3 className="text-xl font-black text-gray-900 flex items-center gap-3">
                  <div className="w-10 h-10 bg-orange-50 rounded-xl flex items-center justify-center text-[#FF5722]">
                    <ShoppingBag size={20} />
                  </div>
                  Món đã chọn
                  <span className="bg-gray-100 text-gray-400 px-2 py-0.5 rounded-full text-xs font-black ml-1">{totalItems}</span>
                </h3>
                <button onClick={clearCart} className="text-xs text-gray-300 font-black hover:text-red-500 transition-colors uppercase tracking-widest">Xoá tất cả</button>
              </div>

              <div className="space-y-6">
                {cart.map((item) => (
                  <motion.div
                    key={item.id}
                    layout
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="flex flex-col sm:flex-row gap-6 p-4 rounded-2xl hover:bg-gray-50 transition-all group border border-transparent hover:border-gray-100"
                  >
                    <div className="w-full sm:w-28 h-28 rounded-2xl overflow-hidden shadow-sm flex-shrink-0">
                      <img src={item.image} className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110" alt={item.name} referrerPolicy="no-referrer" />
                    </div>
                    <div className="flex-1 flex flex-col justify-between py-1">
                      <div className="flex justify-between items-start">
                        <div>
                          <h3 className="font-black text-xl text-gray-900 mb-1 group-hover:text-[#FF5722] transition-colors">{item.name}</h3>
                          <div className="flex items-center gap-2">
                            <span className="text-xs text-gray-400 font-bold uppercase tracking-wider">Đơn giá:</span>
                            {item.isFlashSale && item.flashSalePrice ? (
                              <div className="flex items-center gap-2">
                                <span className="text-xs text-[#FF5722] font-black">{item.flashSalePrice.toLocaleString('vi-VN')}đ</span>
                                <span className="text-[10px] text-gray-400 font-bold line-through">{item.price.toLocaleString('vi-VN')}đ</span>
                                <span className="bg-[#FF5722] text-white text-[8px] px-1.5 py-0.5 rounded font-black animate-pulse">FLASH SALE</span>
                              </div>
                            ) : item.isPromoActive && item.promoPrice ? (
                              <div className="flex items-center gap-2">
                                <span className="text-xs text-[#FF5722] font-black">{item.promoPrice.toLocaleString('vi-VN')}đ</span>
                                <span className="text-[10px] text-gray-400 font-bold line-through">{item.price.toLocaleString('vi-VN')}đ</span>
                              </div>
                            ) : (
                              <span className="text-xs text-gray-900 font-black">{item.price.toLocaleString('vi-VN')}đ</span>
                            )}
                          </div>
                        </div>
                        <button onClick={() => removeFromCart(item.id)} className="w-10 h-10 flex items-center justify-center text-gray-300 hover:text-red-500 hover:bg-red-50 rounded-xl transition-all active:scale-90">
                          <Trash2 size={20} />
                        </button>
                      </div>
                      <div className="flex items-center justify-between mt-4">
                        <span className="text-[#FF5722] font-black text-2xl tracking-tighter">
                          {((item.isFlashSale && item.flashSalePrice ? item.flashSalePrice : (item.isPromoActive && item.promoPrice ? item.promoPrice : item.price)) * item.quantity).toLocaleString('vi-VN')}đ
                        </span>
                        <div className="flex items-center gap-4 bg-white px-3 py-1.5 rounded-xl border border-gray-100 shadow-sm">
                          <button
                            onClick={() => updateQuantity(item.id, -1)}
                            className="w-8 h-8 flex items-center justify-center text-gray-400 hover:text-[#FF5722] hover:bg-orange-50 rounded-lg transition-all active:scale-90"
                          >
                            <Minus size={16} />
                          </button>
                          <span className="text-xl font-black w-6 text-center text-gray-900">{item.quantity}</span>
                          <button
                            onClick={() => updateQuantity(item.id, 1)}
                            className="w-8 h-8 flex items-center justify-center bg-[#FF5722] text-white rounded-lg shadow-lg shadow-orange-100 hover:scale-110 transition-all active:scale-90"
                          >
                            <Plus size={16} />
                          </button>
                        </div>
                      </div>
                    </div>
                  </motion.div>
                ))}
              </div>
            </div>

            {/* Payment Methods */}
            <div className="bg-white p-6 rounded-3xl shadow-sm border border-gray-50">
              <h3 className="text-xl font-black text-gray-900 mb-6 flex items-center gap-3">
                <div className="w-10 h-10 bg-orange-50 rounded-xl flex items-center justify-center text-[#FF5722]">
                  <CreditCard size={20} />
                </div>
                Phương thức thanh toán
              </h3>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3 md:gap-6">
                <PaymentMethod 
                  id="shopeepay" 
                  icon={Wallet} 
                  label="Thanh Toán" 
                  isActive={paymentMethod === 'shopeepay'} 
                  onClick={() => setPaymentMethod('shopeepay')} 
                />
                <PaymentMethod 
                  id="momo" 
                  icon={Wallet} 
                  label="Ví MoMo" 
                  isActive={paymentMethod === 'momo'} 
                  onClick={() => setPaymentMethod('momo')} 
                />
                <PaymentMethod 
                  id="card" 
                  icon={CreditCard} 
                  label="Thẻ Tín dụng" 
                  isActive={paymentMethod === 'card'} 
                  onClick={() => setPaymentMethod('card')} 
                />
                <PaymentMethod 
                  id="cod" 
                  icon={Banknote} 
                  label="Tiền mặt (COD)" 
                  isActive={paymentMethod === 'cod'} 
                  onClick={() => setPaymentMethod('cod')} 
                />
              </div>

              {/* Conditional Payment Details */}
              <div className="mt-8 pt-8 border-t border-gray-50">
                {paymentMethod === 'card' && (
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="space-y-4"
                  >
                    <div className="flex items-center justify-between mb-4">
                      <h4 className="text-sm font-black text-gray-900 uppercase tracking-widest">Chọn thẻ thanh toán</h4>
                      <button 
                        onClick={() => navigate('/add-card')}
                        className="text-xs font-bold text-[#FF5722] hover:underline"
                      >
                        + Thêm thẻ mới
                      </button>
                    </div>
                    {profile.cards.length === 0 ? (
                      <div className="p-8 bg-gray-50 rounded-3xl border border-dashed border-gray-200 text-center">
                        <CreditCard size={32} className="mx-auto text-gray-300 mb-3" />
                        <p className="text-sm text-gray-500 font-medium">Bạn chưa có thẻ nào được lưu</p>
                      </div>
                    ) : (
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        {profile.cards.map((card) => (
                          <button
                            key={card.id}
                            onClick={() => setSelectedCardId(card.id)}
                            className={`flex items-center gap-4 p-4 rounded-2xl border transition-all text-left ${
                              selectedCardId === card.id 
                                ? 'border-[#FF5722] bg-orange-50 ring-4 ring-orange-100/50' 
                                : 'border-gray-100 bg-white hover:border-gray-200'
                            }`}
                          >
                            <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${
                              selectedCardId === card.id ? 'bg-[#FF5722] text-white' : 'bg-gray-50 text-gray-400'
                            }`}>
                              <CreditCard size={20} />
                            </div>
                            <div className="flex-1 min-w-0">
                              <p className={`text-sm font-black truncate ${selectedCardId === card.id ? 'text-[#FF5722]' : 'text-gray-900'}`}>
                                •••• {card.cardNumber.slice(-4)}
                              </p>
                              <p className="text-[10px] text-gray-400 font-bold uppercase tracking-wider truncate">
                                {card.cardholderName}
                              </p>
                            </div>
                            {selectedCardId === card.id && (
                              <CheckCircle2 size={18} className="text-[#FF5722] shrink-0" />
                            )}
                          </button>
                        ))}
                      </div>
                    )}
                  </motion.div>
                )}

                {paymentMethod === 'momo' && (
                  <motion.div
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="flex flex-col items-center text-center py-4"
                  >
                    <div className="bg-white p-6 rounded-[40px] shadow-2xl shadow-pink-100 border border-pink-50 mb-6">
                      <div className="relative">
                        <img 
                          src="https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=MOMO_PAYMENT_DEMO" 
                          alt="MoMo QR Code"
                          className="w-48 h-48 rounded-2xl"
                        />
                        <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                          <div className="bg-white p-2 rounded-xl shadow-lg">
                            <img 
                              src="https://upload.wikimedia.org/wikipedia/vi/f/fe/MoMo_Logo.png" 
                              alt="MoMo Logo" 
                              className="w-8 h-8 object-contain"
                            />
                          </div>
                        </div>
                      </div>
                    </div>
                    <h4 className="text-lg font-black text-gray-900 mb-2">Quét mã để thanh toán</h4>
                    <p className="text-sm text-gray-500 font-medium max-w-[280px]">
                      Mở ứng dụng <span className="text-[#A50064] font-bold">MoMo</span> và quét mã QR này để hoàn tất thanh toán
                    </p>
                  </motion.div>
                )}

                {paymentMethod === 'shopeepay' && (
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="bg-orange-50 p-6 rounded-3xl border border-orange-100 flex items-center gap-4"
                  >
                    <div className="w-12 h-12 bg-[#FF5722] text-white rounded-2xl flex items-center justify-center shrink-0">
                      <Wallet size={24} />
                    </div>
                    <div>
                      <h4 className="text-sm font-black text-gray-900">Thanh toán qua ShopeePay</h4>
                      <p className="text-xs text-gray-500 font-medium mt-1">Bạn sẽ được chuyển đến ứng dụng ShopeePay để xác nhận thanh toán.</p>
                    </div>
                  </motion.div>
                )}

                {paymentMethod === 'cod' && (
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="bg-gray-50 p-6 rounded-3xl border border-gray-100 flex items-center gap-4"
                  >
                    <div className="w-12 h-12 bg-gray-900 text-white rounded-2xl flex items-center justify-center shrink-0">
                      <Banknote size={24} />
                    </div>
                    <div>
                      <h4 className="text-sm font-black text-gray-900">Thanh toán khi nhận hàng</h4>
                      <p className="text-xs text-gray-500 font-medium mt-1">Vui lòng chuẩn bị sẵn tiền mặt khi shipper giao hàng đến.</p>
                    </div>
                  </motion.div>
                )}
              </div>
            </div>
          </div>

          {/* Right Column: Order Summary */}
          <div className="lg:w-1/3">
            <div className="sticky top-24 space-y-8">
              {/* Voucher Sections */}
              <div className="bg-white p-6 rounded-3xl shadow-sm border border-gray-50 space-y-6">
                <h3 className="font-black text-gray-900 text-lg border-b border-gray-50 pb-2">Ưu đãi áp dụng</h3>
                
                {/* Global Voucher Slot */}
                <div className="space-y-3">
                  <div className="flex justify-between items-center">
                    <div className="flex items-center gap-2">
                      <ShoppingBag size={14} className="text-[#FF5722]" />
                      <span className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Voucher ShopeeFake</span>
                    </div>
                    <button 
                      onClick={() => {
                        const resId = cart.length > 0 ? cart[0].restaurantId : '';
                        navigate(`/vouchers?select=true&restaurantId=${resId}&slot=global`);
                      }}
                      className="text-[10px] font-black text-[#FF5722] flex items-center gap-1 hover:underline"
                    >
                      {selectedGlobalVoucher ? 'Thay đổi' : 'Chọn mã'}
                    </button>
                  </div>
                  
                  {selectedGlobalVoucher ? (
                    <div className="bg-orange-50 border border-orange-100 rounded-xl p-3 flex items-center justify-between">
                      <div className="flex items-center gap-2 flex-1 min-w-0">
                        <div className="w-8 h-8 bg-[#FF5722] text-white rounded-lg flex items-center justify-center shrink-0">
                          <Ticket size={16} />
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-xs font-black text-gray-900 truncate">{selectedGlobalVoucher.title}</p>
                          <p className="text-[9px] text-orange-600 font-bold uppercase">Giảm: -{calculateDiscountValue(selectedGlobalVoucher).toLocaleString()}đ</p>
                        </div>
                        <button 
                          onClick={() => setGlobalVoucher(null)}
                          className="text-gray-400 hover:text-red-500 p-1"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div className="py-3 px-4 bg-gray-50 rounded-xl border border-dashed border-gray-200">
                      <p className="text-[10px] text-gray-400 font-bold text-center">Chưa chọn Voucher sàn</p>
                    </div>
                  )}
                </div>

                {/* Restaurant Voucher Slot */}
                <div className="space-y-3">
                  <div className="flex justify-between items-center">
                    <div className="flex items-center gap-2">
                      <Store size={14} className="text-blue-500" />
                      <span className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Voucher Nhà hàng</span>
                    </div>
                    <button 
                      onClick={() => {
                        const resId = cart.length > 0 ? cart[0].restaurantId : '';
                        navigate(`/vouchers?select=true&restaurantId=${resId}&slot=restaurant`);
                      }}
                      className="text-[10px] font-black text-blue-500 flex items-center gap-1 hover:underline"
                    >
                      {selectedRestaurantVoucher ? 'Thay đổi' : 'Chọn mã'}
                    </button>
                  </div>
                  
                  {selectedRestaurantVoucher ? (
                    <div className="bg-blue-50 border border-blue-100 rounded-xl p-3 flex items-center justify-between">
                      <div className="flex items-center gap-2 flex-1 min-w-0">
                        <div className="w-8 h-8 bg-blue-500 text-white rounded-lg flex items-center justify-center shrink-0">
                          <Ticket size={16} />
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-xs font-black text-gray-900 truncate">{selectedRestaurantVoucher.title}</p>
                          <p className="text-[9px] text-blue-600 font-bold uppercase">Giảm: -{calculateDiscountValue(selectedRestaurantVoucher).toLocaleString()}đ</p>
                        </div>
                        <button 
                          onClick={() => setRestaurantVoucher(null)}
                          className="text-gray-400 hover:text-red-500 p-1"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div className="py-3 px-4 bg-gray-50 rounded-xl border border-dashed border-gray-200">
                      <p className="text-[10px] text-gray-400 font-bold text-center">Chưa chọn Voucher quán</p>
                    </div>
                  )}
                </div>

                {/* Promo Code fallback */}
                <div className="flex gap-2 pt-2">
                  <input
                    type="text"
                    placeholder="Mã KM khác..."
                    value={promoCode}
                    onChange={(e) => setPromoCode(e.target.value)}
                    className="flex-1 bg-gray-50 border border-gray-100 rounded-xl px-4 py-2.5 text-[10px] font-bold focus:ring-4 focus:ring-orange-100 focus:border-[#FF5722] transition-all placeholder:text-gray-300"
                  />
                  <button 
                    onClick={applyPromo}
                    className="bg-gray-900 text-white px-4 rounded-xl text-[10px] font-black active:scale-95 transition-all hover:bg-[#FF5722]"
                  >
                    Nhập
                  </button>
                </div>
                
                {totalDiscount > 0 && (
                  <motion.div 
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="flex items-center gap-2 text-green-500 font-black pt-4 text-xs bg-green-50/50 p-3 rounded-xl"
                  >
                    <CheckCircle2 size={14} />
                    Đã cộng dồn: -{totalDiscount.toLocaleString('vi-VN')}đ
                  </motion.div>
                )}

                {coinBalance > 0 && (
                  <div className="pt-4 border-t border-gray-50">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 bg-yellow-50 rounded-lg flex items-center justify-center text-yellow-600">
                          <CreditCard size={16} />
                        </div>
                        <div>
                          <p className="text-xs font-black text-gray-900">Dùng Shopee Xu</p>
                          <p className="text-[9px] text-gray-400 font-bold">-{maxCoinsToUse.toLocaleString()}đ</p>
                        </div>
                      </div>
                      <button 
                        onClick={() => setUseCoins(!useCoins)}
                        className={`w-10 h-5 rounded-full transition-all relative ${useCoins ? 'bg-[#FF5722]' : 'bg-gray-200'}`}
                      >
                        <motion.div 
                          animate={{ x: useCoins ? 22 : 2 }}
                          className="absolute top-0.5 w-4 h-4 bg-white rounded-full shadow-sm"
                        />
                      </button>
                    </div>
                  </div>
                )}
              </div>

              {/* Summary Card */}
              <div className="bg-white p-6 rounded-3xl shadow-2xl shadow-orange-100/50 border border-gray-50 relative overflow-hidden">
                <div className="absolute top-0 right-0 w-24 h-24 bg-[#FF5722]/5 rounded-full -mr-12 -mt-12 blur-3xl" />
                <h3 className="text-xl font-black text-gray-900 mb-6">Tổng cộng</h3>
                
                <div className="space-y-3 mb-8">
                  <div className="flex justify-between text-gray-400 font-bold text-sm">
                    <span>Tạm tính</span>
                    <span className="text-gray-900">{totalPrice.toLocaleString('vi-VN')}đ</span>
                  </div>
                  {totalDiscount > 0 && (
                    <div className="flex justify-between text-green-500 font-black text-sm">
                      <span>Voucher đã giảm</span>
                      <span>-{totalDiscount.toLocaleString('vi-VN')}đ</span>
                    </div>
                  )}
                  {coinDiscount > 0 && (
                    <div className="flex justify-between text-yellow-600 font-black text-sm">
                      <span>Dùng Shopee Xu</span>
                      <span>-{coinDiscount.toLocaleString('vi-VN')}đ</span>
                    </div>
                  )}
                  <div className="flex justify-between text-gray-400 font-bold text-sm">
                    <span>Phí giao hàng</span>
                    <span className="text-green-500 font-black">Miễn phí</span>
                  </div>
                  <div className="pt-4 border-t-2 border-dashed border-gray-100 flex flex-col gap-1">
                    <span className="text-gray-400 font-black text-[10px] uppercase tracking-widest">Tổng thanh toán</span>
                    <span className="text-3xl font-black text-[#FF5722] tracking-tighter">
                      {finalPrice.toLocaleString('vi-VN')}đ
                    </span>
                  </div>
                </div>

                <button
                  onClick={handleCheckout}
                  className="w-full bg-[#FF5722] text-white font-black py-4 rounded-2xl shadow-xl shadow-orange-200 active:scale-95 transition-all hover:bg-[#F4511E] text-lg"
                >
                  Thanh toán ngay
                </button>
                
                <p className="text-center text-[9px] text-gray-300 mt-6 font-black uppercase tracking-widest leading-relaxed">
                  Bằng việc nhấn Thanh toán, bạn đồng ý với <br />
                  <span className="text-[#FF5722] hover:underline cursor-pointer">Điều khoản & Chính sách</span>
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
