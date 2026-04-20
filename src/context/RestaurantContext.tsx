import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { Restaurant, Food, RestaurantStatus } from '../types';
import { db, handleFirestoreError, OperationType } from '../firebase';
import { 
  collection, 
  onSnapshot, 
  doc, 
  updateDoc, 
  getDocs,
  writeBatch
} from 'firebase/firestore';
import { RESTAURANTS as initialRestaurants } from '../data';

interface RestaurantContextType {
  restaurants: Restaurant[];
  addFood: (restaurantId: string, food: Omit<Food, 'id'>) => Promise<void>;
  updateFood: (restaurantId: string, foodId: string, food: Partial<Food>) => Promise<void>;
  deleteFood: (restaurantId: string, foodId: string) => Promise<void>;
  updateRestaurantStatus: (restaurantId: string, status: RestaurantStatus) => Promise<void>;
  updateRestaurantOrderMode: (restaurantId: string, mode: 'AUTO' | 'MANUAL') => Promise<void>;
  updateRestaurant: (restaurantId: string, updates: Partial<Restaurant>) => Promise<void>;
  updateFlashSaleSoldCount: (items: { restaurantId: string, foodId: string, quantity: number }[]) => Promise<void>;
  submitRestaurantReview: (restaurantId: string, review: { userName: string, userAvatar: string, rating: number, comment: string }) => Promise<void>;
  getRestaurantById: (id: string) => Restaurant | undefined;
  loading: boolean;
}

const RestaurantContext = createContext<RestaurantContextType | undefined>(undefined);

export const RestaurantProvider = ({ children }: { children: ReactNode }) => {
  const [restaurants, setRestaurants] = useState<Restaurant[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Initialize data if Firestore is empty
    const initData = async () => {
      try {
        const querySnapshot = await getDocs(collection(db, 'restaurants'));
        if (querySnapshot.empty) {
          const batch = writeBatch(db);
          initialRestaurants.forEach((res) => {
            const resRef = doc(db, 'restaurants', res.id);
            batch.set(resRef, res);
          });
          await batch.commit();
        }
      } catch (error) {
        handleFirestoreError(error, OperationType.GET, 'restaurants');
      }
    };

    initData().then(() => {
      const unsubscribe = onSnapshot(collection(db, 'restaurants'), (snapshot) => {
        const resData: Restaurant[] = [];
        snapshot.forEach((doc) => {
          resData.push({ ...doc.data() } as Restaurant);
        });
        setRestaurants(resData);
        setLoading(false);
      }, (error) => {
        handleFirestoreError(error, OperationType.GET, 'restaurants');
      });

      return () => unsubscribe();
    });
  }, []);

  const addFood = async (restaurantId: string, food: Omit<Food, 'id'>) => {
    const restaurant = restaurants.find(r => r.id === restaurantId);
    if (!restaurant) return;

    const newFood: Food = { ...food, id: `f-${Date.now()}`, available: food.available ?? true };
    const resRef = doc(db, 'restaurants', restaurantId);
    try {
      await updateDoc(resRef, {
        menu: [...restaurant.menu, newFood]
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `restaurants/${restaurantId}`);
    }
  };

  const updateFood = async (restaurantId: string, foodId: string, food: Partial<Food>) => {
    const restaurant = restaurants.find(r => r.id === restaurantId);
    if (!restaurant) return;

    const updatedMenu = restaurant.menu.map(f => f.id === foodId ? { ...f, ...food } : f);
    const resRef = doc(db, 'restaurants', restaurantId);
    try {
      await updateDoc(resRef, {
        menu: updatedMenu
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `restaurants/${restaurantId}`);
    }
  };

  const deleteFood = async (restaurantId: string, foodId: string) => {
    const restaurant = restaurants.find(r => r.id === restaurantId);
    if (!restaurant) return;

    const updatedMenu = restaurant.menu.filter(f => f.id !== foodId);
    const resRef = doc(db, 'restaurants', restaurantId);
    try {
      await updateDoc(resRef, {
        menu: updatedMenu
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `restaurants/${restaurantId}`);
    }
  };

  const updateRestaurantStatus = async (restaurantId: string, status: RestaurantStatus) => {
    const resRef = doc(db, 'restaurants', restaurantId);
    try {
      await updateDoc(resRef, { status });
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `restaurants/${restaurantId}`);
    }
  };

  const updateRestaurantOrderMode = async (restaurantId: string, mode: 'AUTO' | 'MANUAL') => {
    const resRef = doc(db, 'restaurants', restaurantId);
    try {
      await updateDoc(resRef, { orderAcceptanceMode: mode });
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `restaurants/${restaurantId}`);
    }
  };

  const updateRestaurant = async (restaurantId: string, updates: Partial<Restaurant>) => {
    const resRef = doc(db, 'restaurants', restaurantId);
    try {
      await updateDoc(resRef, updates);
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `restaurants/${restaurantId}`);
    }
  };

  const updateFlashSaleSoldCount = async (items: { restaurantId: string, foodId: string, quantity: number }[]) => {
    // Group updates by restaurantId
    const updatesByRestaurant: { [key: string]: { foodId: string, quantity: number }[] } = {};
    items.forEach(item => {
      if (!updatesByRestaurant[item.restaurantId]) {
        updatesByRestaurant[item.restaurantId] = [];
      }
      updatesByRestaurant[item.restaurantId].push({ foodId: item.foodId, quantity: item.quantity });
    });

    try {
      for (const restaurantId in updatesByRestaurant) {
        const restaurant = restaurants.find(r => r.id === restaurantId);
        if (!restaurant) continue;

        const updatedMenu = restaurant.menu.map(food => {
          const update = updatesByRestaurant[restaurantId].find(u => u.foodId === food.id);
          if (update && food.isFlashSale) {
            return {
              ...food,
              flashSaleSoldCount: (food.flashSaleSoldCount || 0) + update.quantity
            };
          }
          return food;
        });

        await updateDoc(doc(db, 'restaurants', restaurantId), { menu: updatedMenu });
      }
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, 'restaurants/flash-sale-count');
    }
  };

  const submitRestaurantReview = async (restaurantId: string, review: { userName: string, userAvatar: string, rating: number, comment: string }) => {
    const restaurant = restaurants.find(r => r.id === restaurantId);
    if (!restaurant) return;

    const newReview = {
      ...review,
      id: `rev-${Date.now()}`,
      createdAt: new Date().toISOString()
    };

    const updatedReviews = [newReview, ...restaurant.reviews];
    const newRating = Number((updatedReviews.reduce((acc, r) => acc + r.rating, 0) / updatedReviews.length).toFixed(1));

    const resRef = doc(db, 'restaurants', restaurantId);
    try {
      await updateDoc(resRef, {
        reviews: updatedReviews,
        rating: newRating,
        reviewCount: updatedReviews.length
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `restaurants/${restaurantId}`);
    }
  };

  const getRestaurantById = (id: string) => {
    return restaurants.find(r => r.id === id);
  };

  return (
    <RestaurantContext.Provider value={{ 
      restaurants, 
      addFood, 
      updateFood, 
      deleteFood, 
      updateRestaurantStatus, 
      updateRestaurantOrderMode,
      updateRestaurant,
      updateFlashSaleSoldCount,
      submitRestaurantReview, 
      getRestaurantById, 
      loading 
    }}>
      {children}
    </RestaurantContext.Provider>
  );
};

export const useRestaurants = () => {
  const context = useContext(RestaurantContext);
  if (context === undefined) {
    throw new Error('useRestaurants must be used within a RestaurantProvider');
  }
  return context;
};
