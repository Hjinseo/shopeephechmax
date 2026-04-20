import React, { createContext, useContext, useState, useEffect } from 'react';
import { Order, CartItem, OrderStatus, Voucher } from '../types';
import { db, auth, handleFirestoreError, OperationType } from '../firebase';
import { useUser } from './UserContext';
import { useRestaurants } from './RestaurantContext';
import { 
  collection, 
  onSnapshot, 
  doc, 
  updateDoc, 
  setDoc,
  query,
  where,
  orderBy,
  writeBatch,
  increment,
  arrayUnion
} from 'firebase/firestore';

interface OrderContextType {
  orders: Order[];
  activeOrder: Order | null;
  placeOrder: (
    items: CartItem[], 
    totalPrice: number, 
    isDeal?: boolean, 
    usedCoins?: number, 
    globalVoucher?: Voucher | null, 
    restaurantVoucher?: Voucher | null,
    globalDiscount?: number,
    restaurantDiscount?: number
  ) => Promise<void>;
  updateOrderStatus: (orderId: string, status: OrderStatus) => Promise<void>;
  confirmDelivery: (orderId: string) => Promise<void>;
  cancelOrder: (orderId: string, reason: string) => Promise<void>;
  submitReview: (orderId: string, rating: number, comment: string) => Promise<void>;
  loading: boolean;
}

const OrderContext = createContext<OrderContextType | undefined>(undefined);

export const OrderProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { profile, isLoggedIn, isAuthReady, sendNotification, spendCoins, consumeVoucher } = useUser();
  const { restaurants, updateFlashSaleSoldCount } = useRestaurants();
  const [orders, setOrders] = useState<Order[]>([]);
  const [activeOrder, setActiveOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!isAuthReady) return;

    let q;
    if (isLoggedIn && auth.currentUser) {
      if (profile.role === 'admin') {
        // Admin sees all orders
        q = query(collection(db, 'orders'), orderBy('createdAt', 'desc'));
      } else {
        // Regular user only sees their own orders
        q = query(
          collection(db, 'orders'),
          where('userId', '==', auth.currentUser.uid),
          orderBy('createdAt', 'desc')
        );
      }
    } else {
      // Not logged in or profile not ready, don't fetch anything
      setOrders([]);
      setActiveOrder(null);
      setLoading(false);
      return;
    }

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const orderData: Order[] = [];
      snapshot.forEach((doc) => {
        orderData.push({ ...doc.data() } as Order);
      });
      const sorted = orderData.sort((a, b) =>
      new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
);
      setOrders(sorted);
      
      // Update active order if it exists in the new list
      if (activeOrder) {
        const updatedActive = orderData.find(o => o.id === activeOrder.id);
        if (updatedActive && updatedActive.status !== 'CANCELLED' && !updatedActive.isReceived) {
          setActiveOrder(updatedActive);
        } else {
          setActiveOrder(null);
        }
      } else {
        // Automatically set the most recent active order if none is set
        const latestActive = orderData.find(o => 
          o.status !== 'CANCELLED' && !o.isReceived
        );
        if (latestActive) {
          setActiveOrder(latestActive);
        }
      }
      setLoading(false);
    }, (error) => {
      // Only log if it's not a permission error due to logging out
      if (isLoggedIn) {
        handleFirestoreError(error, OperationType.GET, 'orders');
      }
    });

    return () => unsubscribe();
  }, [isAuthReady, isLoggedIn, profile.email, profile.role, activeOrder?.id]);

  // Effect to handle automatic order transitions for restaurants in AUTO mode
  // Optimized to transition through statuses for realism:
  // 0s: PREPARING (set at creation)
  // 8s: DELIVERING
  // 15s: DELIVERED (as requested by user)
  useEffect(() => {
    if (!isLoggedIn || !orders.length || !restaurants.length) return;

    const DELIVERED_DELAY = 15000; // 15 seconds to reach delivered state
    const DELIVERING_DELAY = 8000;  // Intermediate step to 'DELIVERING' after 8 seconds
    
    const checkAndComplete = async () => {
      const now = Date.now();
      const currentUserId = auth.currentUser?.uid;
      const isAdmin = profile.role === 'admin';
      
      for (const order of orders) {
        // Only process pending orders
        if (!['ORDERED', 'PREPARING', 'DELIVERING'].includes(order.status)) continue;

        // CRITICAL: Only attempt to update if current user is admin OR owns the order
        // This prevents "insufficient permissions" errors for non-admins when viewing orders
        if (!isAdmin && order.userId !== currentUserId) continue;

        const restaurantId = order.items[0]?.restaurantId;
        const restaurant = restaurants.find(r => r.id === restaurantId);
        
        if (restaurant?.orderAcceptanceMode === 'AUTO') {
          const createdAt = new Date(order.createdAt).getTime();
          const elapsed = now - createdAt;

          try {
            if (elapsed >= DELIVERED_DELAY && order.status !== 'DELIVERED') {
              const orderRef = doc(db, 'orders', order.id);
              await updateDoc(orderRef, { status: 'DELIVERED' as OrderStatus });
              
              // Only send notification if it's the current user's order
              if (order.userId === currentUserId) {
                await sendNotification(order.userId, {
                  title: 'Đơn hàng hoàn thành',
                  message: `Đơn hàng #${order.id} của bạn đã được giao thành công.`,
                  type: 'order',
                  data: { orderId: order.id }
                });
              }
            } else if (elapsed >= DELIVERING_DELAY && order.status === 'PREPARING') {
              const orderRef = doc(db, 'orders', order.id);
              await updateDoc(orderRef, { status: 'DELIVERING' as OrderStatus });
              
              if (order.userId === currentUserId) {
                await sendNotification(order.userId, {
                  title: 'Đơn hàng đang đến',
                  message: `Tài xế đang giao đơn hàng #${order.id} đến bạn.`,
                  type: 'order',
                  data: { orderId: order.id }
                });
              }
            }
          } catch (error) {
            console.error("Auto-complete error:", error);
          }
        }
      }
    };

    // Run once on every orders change
    checkAndComplete();

    // And set a timer to run every second to catch orders reaching the mark
    const intervalId = setInterval(checkAndComplete, 1000);

    return () => clearInterval(intervalId);
  }, [orders, restaurants, isLoggedIn, profile.role, sendNotification]);

  const placeOrder = async (
    items: CartItem[], 
    totalPrice: number, 
    isDeal: boolean = false, 
    usedCoins: number = 0,
    globalVoucher: Voucher | null = null,
    restaurantVoucher: Voucher | null = null,
    globalDiscount: number = 0,
    restaurantDiscount: number = 0
  ) => {
    const orderId = `ORD-${Math.random().toString(36).substr(2, 9).toUpperCase()}`;
    
    // Check if restaurant has auto-acceptance
    const restaurantId = items[0]?.restaurantId;
    const restaurant = restaurants.find(r => r.id === restaurantId);
    const initialStatus: OrderStatus = restaurant?.orderAcceptanceMode === 'AUTO' ? 'PREPARING' : 'ORDERED';

    const newOrder: Order = {
      id: orderId,
      items,
      totalPrice,
      status: initialStatus,
      createdAt: new Date().toISOString(),
      userEmail: profile.email,
      userId: auth.currentUser?.uid,
      userName: profile.name,
      userPhone: profile.phone,
      userAddress: profile.address,
      isDeal,
      usedCoins: usedCoins > 0 ? usedCoins : undefined,
      appliedGlobalVoucher: globalVoucher || undefined,
      appliedRestaurantVoucher: restaurantVoucher || undefined,
      globalDiscountAmount: globalDiscount || undefined,
      restaurantDiscountAmount: restaurantDiscount || undefined
    };
    
    try {
      const batch = writeBatch(db);
      
      // 1. Create the order
      const orderRef = doc(db, 'orders', orderId);
      batch.set(orderRef, newOrder);

      // 2. Update user profile (coins and vouchers)
      if (auth.currentUser) {
        const userRef = doc(db, 'users', auth.currentUser.uid);
        const userUpdates: any = {};

        if (usedCoins > 0) {
          userUpdates.coins = increment(-usedCoins);
          userUpdates.coinHistory = arrayUnion({
            id: `coin-spend-${Date.now()}`,
            title: `Thanh toán đơn hàng #${orderId}`,
            date: new Date().toISOString(),
            amount: -usedCoins,
            type: 'spend'
          });
        }

        if (globalVoucher || restaurantVoucher) {
          const updatedVouchers = profile.vouchers.map(v => {
            if (v.id === globalVoucher?.id || v.id === restaurantVoucher?.id) {
              const newCount = (v.usageCount || 0) + 1;
              const max = v.maxUsage || 1;
              return {
                ...v,
                usageCount: newCount,
                isUsed: newCount >= max
              };
            }
            return v;
          });
          userUpdates.vouchers = updatedVouchers;
        }

        if (Object.keys(userUpdates).length > 0) {
          batch.update(userRef, userUpdates);
        }
      }

      await batch.commit();
      setActiveOrder(newOrder);

      // 3. Update sold count for flash sale items (performed separately as it needs more logic)
      const flashSaleItems = items.filter(item => item.isFlashSale).map(item => ({
        restaurantId: item.restaurantId,
        foodId: item.id,
        quantity: item.quantity
      }));
      
      if (flashSaleItems.length > 0) {
        await updateFlashSaleSoldCount(flashSaleItems);
      }

      if (initialStatus === 'PREPARING') {
        await sendNotification(auth.currentUser?.uid!, {
          title: 'Đơn hàng được chấp nhận',
          message: `Đơn hàng #${orderId} của bạn đã được nhà hàng xác nhận và đang chuẩn bị.`,
          type: 'order',
          data: { orderId }
        });
      }
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, `orders/${orderId}`);
    }
  };

  const updateOrderStatus = async (orderId: string, status: OrderStatus) => {
    const orderRef = doc(db, 'orders', orderId);
    try {
      await updateDoc(orderRef, { status });
      
      // Send notification when order is completed (delivered)
      if (status === 'DELIVERED') {
        const order = orders.find(o => o.id === orderId);
        if (order?.userId) {
          await sendNotification(order.userId, {
            title: 'Đơn hàng hoàn thành',
            message: `Đơn hàng #${orderId} của bạn đã được giao thành công.`,
            type: 'order',
            data: { orderId }
          });
        }
      }
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `orders/${orderId}`);
    }
  };

  const confirmDelivery = async (orderId: string) => {
    const orderRef = doc(db, 'orders', orderId);
    try {
      await updateDoc(orderRef, { isReceived: true, status: 'DELIVERED' });
      setActiveOrder(null);

      const order = orders.find(o => o.id === orderId);
      if (order?.userId) {
        await sendNotification(order.userId, {
          title: 'Đơn hàng hoàn thành',
          message: `Đơn hàng #${orderId} của bạn đã được giao thành công.`,
          type: 'order',
          data: { orderId }
        });
      }
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `orders/${orderId}`);
    }
  };

  const cancelOrder = async (orderId: string, reason: string) => {
    const orderRef = doc(db, 'orders', orderId);
    try {
      const orderToCancel = orders.find(o => o.id === orderId);

      await updateDoc(orderRef, { 
        status: 'CANCELLED', 
        cancelReason: reason 
      });
      
      if (orderToCancel?.userId) {
        await sendNotification(orderToCancel.userId, {
          title: 'Đơn hàng đã bị hủy',
          message: `Đơn hàng #${orderId} của bạn đã bị hủy. Lý do: ${reason}`,
          type: 'order',
          data: { orderId }
        });
      }

      if (activeOrder?.id === orderId) {
        setActiveOrder(null);
      }
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `orders/${orderId}`);
    }
  };

  const submitReview = async (orderId: string, rating: number, comment: string) => {
    const orderRef = doc(db, 'orders', orderId);
    try {
      await updateDoc(orderRef, {
        review: { rating, comment, createdAt: new Date().toISOString() }
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `orders/${orderId}`);
    }
  };

  return (
    <OrderContext.Provider value={{ orders, activeOrder, placeOrder, updateOrderStatus, confirmDelivery, cancelOrder, submitReview, loading }}>
      {children}
    </OrderContext.Provider>
  );
};

export const useOrders = () => {
  const context = useContext(OrderContext);
  if (!context) throw new Error('useOrders must be used within an OrderProvider');
  return context;
};
