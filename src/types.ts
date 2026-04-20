export type RestaurantStatus = 'OPEN' | 'BUSY' | 'CLOSED';

export interface Food {
  id: string;
  name: string;
  price: number;
  promoPrice?: number;
  isPromoActive?: boolean;
  isFlashSale?: boolean;
  flashSalePrice?: number;
  flashSaleSoldCount?: number;
  flashSaleTotalCount?: number;
  image: string;
  description: string;
  categoryId: string;
  available?: boolean;
}

export interface RestaurantReview {
  id: string;
  userName: string;
  userAvatar: string;
  rating: number;
  comment: string;
  createdAt: string;
  images?: string[];
}

export type OrderAcceptanceMode = 'AUTO' | 'MANUAL';

export interface Restaurant {
  id: string;
  name: string;
  image: string;
  rating: number;
  reviewCount: number;
  distance: string;
  deliveryTime: string;
  categories: string[];
  address: string;
  openingHours: string;
  status?: RestaurantStatus;
  orderAcceptanceMode?: OrderAcceptanceMode;
  menu: Food[];
  reviews: RestaurantReview[];
}

export type OrderStatus = 'ORDERED' | 'PREPARING' | 'DELIVERING' | 'DELIVERED' | 'CANCELLED';

export interface Review {
  rating: number;
  comment: string;
  createdAt: string;
}

export interface Order {
  id: string;
  items: CartItem[];
  totalPrice: number;
  status: OrderStatus;
  createdAt: string;
  userEmail: string;
  userId?: string;
  userName?: string;
  userPhone?: string;
  userAddress?: string;
  review?: Review;
  cancelReason?: string;
  isDeal?: boolean;
  isReceived?: boolean;
  usedCoins?: number;
  appliedGlobalVoucher?: Voucher;
  appliedRestaurantVoucher?: Voucher;
  globalDiscountAmount?: number;
  restaurantDiscountAmount?: number;
}

export interface Address {
  id: string;
  label: string; // e.g., 'Nhà', 'Công ty'
  detail: string;
  type: 'home' | 'work' | 'other';
}

export interface Voucher {
  id: string;
  title: string;
  description: string;
  minOrder: number;
  expiryDate: string;
  type: 'food' | 'shipping';
  discountValue: number;
  discountType: 'fixed' | 'percentage';
  maxDiscount?: number;
  restaurantId?: string;
  restaurantName?: string;
  usageCount?: number;
  maxUsage?: number;
  isUsed?: boolean;
}

export interface CoinTransaction {
  id: string;
  title: string;
  date: string;
  amount: number;
  type: 'earn' | 'spend';
}

export interface Card {
  id: string;
  cardNumber: string;
  expiryDate: string;
  cvv: string;
  cardholderName: string;
  billingAddress: string;
  postalCode: string;
  type: 'visa' | 'mastercard' | 'jcb' | 'amex';
}

export interface AppNotification {
  id: string;
  title: string;
  message: string;
  createdAt: string;
  isRead: boolean;
  type: 'voucher' | 'order' | 'system';
  data?: any;
}

export interface UserProfile {
  name: string;
  email: string;
  phone: string;
  address: string; // Current selected address string for backward compatibility
  addresses: Address[];
  selectedAddressId: string;
  vouchers: Voucher[];
  notifications?: AppNotification[];
  coins: number;
  coinHistory: CoinTransaction[];
  avatar: string;
  cards: Card[];
  role: 'user' | 'admin';
  walletBalance?: number;
  isBlocked?: boolean;
}

export interface CartItem extends Food {
  quantity: number;
  restaurantId: string;
}

export interface Category {
  id: string;
  name: string;
  icon: string;
}
