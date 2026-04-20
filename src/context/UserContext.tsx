import React, { createContext, useContext, useState, ReactNode, useEffect } from 'react';
import { UserProfile, Address, Card, Voucher, AppNotification } from '../types';
import { auth, db } from '../firebase';
import { 
  GoogleAuthProvider, 
  signInWithPopup, 
  onAuthStateChanged, 
  signOut,
  setPersistence,
  browserSessionPersistence
} from 'firebase/auth';
import { doc, getDoc, setDoc, updateDoc, arrayUnion, collection, getDocs, deleteDoc, onSnapshot, writeBatch } from 'firebase/firestore';

interface UserContextType {
  profile: UserProfile;
  updateProfile: (newProfile: Partial<UserProfile>) => Promise<void>;
  isLoggedIn: boolean;
  login: (name: string, email: string, phone: string) => void;
  loginWithGoogle: () => Promise<void>;
  logout: () => void;
  selectAddress: (id: string) => Promise<void>;
  addAddress: (address: Omit<Address, 'id'>) => Promise<void>;
  updateAddress: (id: string, address: Partial<Address>) => Promise<void>;
  deleteAddress: (id: string) => Promise<void>;
  addCard: (card: Omit<Card, 'id'>) => Promise<void>;
  updateCard: (id: string, card: Partial<Card>) => void;
  deleteCard: (id: string) => void;
  isAuthReady: boolean;
  getAllUsers: () => Promise<UserProfile[]>;
  setUserRole: (userId: string, role: 'user' | 'admin') => Promise<void>;
  blockUser: (userId: string) => Promise<void>;
  unblockUser: (userId: string) => Promise<void>;
  deleteUser: (userId: string) => Promise<void>;
  register: (name: string, email: string, phone: string, password: string) => Promise<void>;
  loginWithEmail: (email: string, password: string) => Promise<void>;
  sendVoucher: (userId: string | 'all', voucher: Omit<Voucher, 'id'>) => Promise<void>;
  collectVoucher: (voucher: Voucher) => Promise<void>;
  sendNotification: (userId: string, notification: Omit<AppNotification, 'id' | 'createdAt' | 'isRead'>) => Promise<void>;
  markNotificationAsRead: (notificationId: string) => Promise<void>;
  markAllNotificationsAsRead: () => Promise<void>;
  sendCoins: (userId: string, amount: number, reason: string) => Promise<void>;
  spendCoins: (amount: number, orderId: string) => Promise<void>;
  consumeVoucher: (voucherId: string) => Promise<void>;
}

export const SUPER_ADMIN_EMAIL = 'nguyenbaolong1205@gmail.com';

const defaultProfile: UserProfile = {
  name: '',
  email: '',
  phone: '',
  address: 'Thiết lập địa chỉ của bạn',
  addresses: [
    { id: '1', label: 'Nhà riêng', detail: '', type: 'home' },
    { id: '2', label: 'Công ty', detail: '', type: 'work' }
  ],
  selectedAddressId: '',
  vouchers: [],
  notifications: [],
  coins: 0,
  coinHistory: [],
  avatar: 'https://www.gravatar.com/avatar/00000000000000000000000000000000?d=mp&f=y',
  cards: [],
  role: 'user',
  walletBalance: 0,
  isBlocked: false
};

const UserContext = createContext<UserContextType | undefined>(undefined);

export const UserProvider = ({ children }: { children: ReactNode }) => {
  const [profile, setProfile] = useState<UserProfile>(defaultProfile);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [isAuthReady, setIsAuthReady] = useState(false);

  useEffect(() => {
    let unsubscribeUserDoc: (() => void) | null = null;

    const initAuth = async () => {
      try {
        await setPersistence(auth, browserSessionPersistence);
      } catch (e) {
        console.error('Persistence error:', e);
      }

      const demoProfile = sessionStorage.getItem('shopeefake_demo_profile');
      if (demoProfile) {
        try {
          const parsed = JSON.parse(demoProfile);
          setProfile(parsed);
          setIsLoggedIn(true);
          setIsAuthReady(true);
          return;
        } catch (e) {
          sessionStorage.removeItem('shopeefake_demo_profile');
        }
      }

      const unsubscribeAuth = onAuthStateChanged(auth, (user) => {
        if (unsubscribeUserDoc) {
          unsubscribeUserDoc();
          unsubscribeUserDoc = null;
        }

        if (user) {
          const userRef = doc(db, 'users', user.uid);
          unsubscribeUserDoc = onSnapshot(userRef, (userDoc) => {
            if (userDoc.exists()) {
              const data = userDoc.data() as UserProfile;
              if (data.isBlocked) {
                signOut(auth);
                setIsLoggedIn(false);
                setProfile(defaultProfile);
                alert('Tài khoản của bạn đã bị khoá. Vui lòng liên hệ quản trị viên.');
                return;
              }
              setProfile(data);
            } else {
              const newProfile: UserProfile = {
                ...defaultProfile,
                name: user.displayName || 'Người dùng',
                email: user.email || '',
                avatar: user.photoURL || defaultProfile.avatar,
                role: (user.email === SUPER_ADMIN_EMAIL) ? 'admin' : 'user'
              };
              setDoc(doc(db, 'users', user.uid), newProfile).catch(console.error);
              setProfile(newProfile);
            }
            setIsLoggedIn(true);
            setIsAuthReady(true);
          }, (error) => {
            console.error('User snapshot error:', error);
            setIsAuthReady(true);
          });
        } else {
          setIsLoggedIn(false);
          setProfile(defaultProfile);
          setIsAuthReady(true);
        }
      });

      return unsubscribeAuth;
    };

    let unsubscribeAuth: (() => void) | null = null;
    initAuth().then(unsub => {
      unsubscribeAuth = unsub;
    });

    return () => {
      if (unsubscribeAuth) unsubscribeAuth();
      if (unsubscribeUserDoc) unsubscribeUserDoc();
    };
  }, []);

  // Cleanup effect for address labels
  useEffect(() => {
    if (!isLoggedIn || !profile.addresses) return;

    const needsCleanup = profile.addresses.some(a => 
      a.label === 'Thêm địa chỉ Nhà' || a.label === 'Thêm địa chỉ Công ty'
    );

    if (needsCleanup) {
      const cleanedAddresses = profile.addresses.map(a => {
        if (a.label === 'Thêm địa chỉ Nhà') return { ...a, label: 'Nhà riêng' };
        if (a.label === 'Thêm địa chỉ Công ty') return { ...a, label: 'Công ty' };
        return a;
      });
      
      updateProfile({ addresses: cleanedAddresses });
    }
  }, [isLoggedIn, profile.addresses]);

  const updateProfile = async (newProfile: Partial<UserProfile>) => {
    // Update local state first for immediate UI feedback
    setProfile(prev => {
      const updated = { ...prev, ...newProfile };
      // Also update session storage if this is a demo session
      if (sessionStorage.getItem('shopeefake_demo_profile')) {
        sessionStorage.setItem('shopeefake_demo_profile', JSON.stringify(updated));
      }
      return updated;
    });

    // Persist to Firestore if logged in via Firebase
    if (auth.currentUser) {
      try {
        const userRef = doc(db, 'users', auth.currentUser.uid);
        await updateDoc(userRef, newProfile);
      } catch (e) {
        console.error('Error updating Firestore profile:', e);
      }
    }
  };

  const login = (name: string, email: string, phone: string) => {
    const role = (email === SUPER_ADMIN_EMAIL) ? 'admin' : 'user';
    const newProfile = { ...profile, name, email, phone, role };
    setProfile(newProfile);
    setIsLoggedIn(true);
    // Persist demo session to this tab only
    sessionStorage.setItem('shopeefake_demo_profile', JSON.stringify(newProfile));
  };

  const loginWithGoogle = async () => {
    const provider = new GoogleAuthProvider();
    const { getDoc, doc } = await import('firebase/firestore');
    try {
      await setPersistence(auth, browserSessionPersistence);
      const result = await signInWithPopup(auth, provider);

      // Immediate check if account is locked
      const userSnap = await getDoc(doc(db, 'users', result.user.uid));
      if (userSnap.exists()) {
        const userData = userSnap.data() as UserProfile;
        if (userData.isBlocked) {
          await signOut(auth);
          throw { code: 'auth/user-locked', message: 'Tài khoản của bạn đã bị khoá!' };
        }
      }
    } catch (error) {
      console.error('Google Sign-In Error:', error);
      throw error;
    }
  };

  const register = async (name: string, email: string, phone: string, password: string) => {
    const { createUserWithEmailAndPassword } = await import('firebase/auth');
    try {
      await setPersistence(auth, browserSessionPersistence);
      const userCredential = await createUserWithEmailAndPassword(auth, email, password);
      const user = userCredential.user;
      
      const newProfile: UserProfile = {
        ...defaultProfile,
        name,
        email,
        phone,
        role: (email === SUPER_ADMIN_EMAIL) ? 'admin' : 'user'
      };
      
      // Store in Firestore. Note: Storing password in Firestore is NOT secure, 
      // but done here per user request for admin visibility.
      await setDoc(doc(db, 'users', user.uid), {
        ...newProfile,
        password: password // SECURITY WARNING: Plain text password storage
      });
      
      setProfile(newProfile);
      setIsLoggedIn(true);
    } catch (error) {
      console.error('Registration Error:', error);
      throw error;
    }
  };

  const loginWithEmail = async (email: string, password: string) => {
    const { signInWithEmailAndPassword, setPersistence, signOut } = await import('firebase/auth');
    const { getDoc, doc } = await import('firebase/firestore');
    
    try {
      await setPersistence(auth, browserSessionPersistence);
      const result = await signInWithEmailAndPassword(auth, email, password);

      // Immediate check if account is locked
      const userSnap = await getDoc(doc(db, 'users', result.user.uid));
      if (userSnap.exists()) {
        const userData = userSnap.data() as UserProfile;
        if (userData.isBlocked) {
          await signOut(auth);
          throw { code: 'auth/user-locked', message: 'Tài khoản của bạn đã bị khoá!' };
        }
      }
      return result.user;
    } catch (error) {
      console.error('Login Error:', error);
      throw error;
    }
  };

  const getAllUsers = async (): Promise<UserProfile[]> => {
    const { collection, getDocs } = await import('firebase/firestore');
    const querySnapshot = await getDocs(collection(db, 'users'));
    const users: UserProfile[] = [];
    querySnapshot.forEach((doc) => {
      users.push({ ...doc.data(), id: doc.id } as UserProfile & { id: string });
    });
    return users;
  };

  const setUserRole = async (userId: string, role: 'user' | 'admin') => {
    const { doc, updateDoc } = await import('firebase/firestore');
    const userRef = doc(db, 'users', userId);
    await updateDoc(userRef, { role });
  };

  const blockUser = async (userId: string) => {
    const { doc, updateDoc } = await import('firebase/firestore');
    const userRef = doc(db, 'users', userId);
    await updateDoc(userRef, { isBlocked: true });
  };

  const unblockUser = async (userId: string) => {
    const { doc, updateDoc } = await import('firebase/firestore');
    const userRef = doc(db, 'users', userId);
    await updateDoc(userRef, { isBlocked: false });
  };

  const deleteUser = async (userId: string) => {
    const { doc, deleteDoc } = await import('firebase/firestore');
    await deleteDoc(doc(db, 'users', userId));
  };

  const sendVoucher = async (userId: string | 'all', voucherData: Omit<Voucher, 'id'>) => {
    const newVoucher = { ...voucherData, id: `vch-${Date.now()}` };
    const newNotification: AppNotification = {
      id: `ntf-${Date.now()}`,
      title: 'Bạn nhận được Voucher mới!',
      message: `Quản trị viên đã gửi cho bạn voucher: ${voucherData.title}. Hãy kiểm tra ví của mình ngay!`,
      createdAt: new Date().toISOString(),
      isRead: false,
      type: 'voucher',
      data: { voucherId: newVoucher.id }
    };
    
    if (userId === 'all') {
      const querySnapshot = await getDocs(collection(db, 'users'));
      
      // Use batches of 500 (Firestore limit)
      const batchSize = 500;
      for (let i = 0; i < querySnapshot.docs.length; i += batchSize) {
        const batch = writeBatch(db);
        const chunk = querySnapshot.docs.slice(i, i + batchSize);
        
        chunk.forEach(userDoc => {
          batch.update(userDoc.ref, {
            vouchers: arrayUnion(newVoucher),
            notifications: arrayUnion(newNotification)
          });
        });
        
        await batch.commit();
      }
    } else {
      const userRef = doc(db, 'users', userId);
      await updateDoc(userRef, {
        vouchers: arrayUnion(newVoucher),
        notifications: arrayUnion(newNotification)
      });
    }
  };

  const collectVoucher = async (voucher: Voucher) => {
    if (!auth.currentUser) return;
    
    // Check if user already has this voucher
    if (profile.vouchers.some(v => v.id === voucher.id)) {
      throw new Error('Bạn đã nhận voucher này rồi');
    }

    const { doc, updateDoc, arrayUnion } = await import('firebase/firestore');
    const userRef = doc(db, 'users', auth.currentUser.uid);
    
    await updateDoc(userRef, {
      vouchers: arrayUnion(voucher)
    });

    const newNotification: AppNotification = {
      id: `ntf-${Date.now()}`,
      title: 'Đã nhận Voucher!',
      message: `Bạn vừa nhận được voucher ${voucher.title} từ nhà hàng.`,
      createdAt: new Date().toISOString(),
      isRead: false,
      type: 'voucher',
      data: { voucherId: voucher.id }
    };

    await updateDoc(userRef, {
      notifications: arrayUnion(newNotification)
    });
  };

  const sendNotification = async (userId: string, notificationData: Omit<AppNotification, 'id' | 'createdAt' | 'isRead'>) => {
    const newNotification: AppNotification = {
      ...notificationData,
      id: `ntf-${Date.now()}`,
      createdAt: new Date().toISOString(),
      isRead: false
    };
    
    // In a real app, we would use a Cloud Function to send this
    // For now, we'll try to find the user document by ID if provided, or just skip if UID is not available
    if (userId) {
      const userRef = doc(db, 'users', userId);
      try {
        await updateDoc(userRef, {
          notifications: arrayUnion(newNotification)
        });
      } catch (e) {
        console.error('Error sending notification:', e);
      }
    }
  };

  const markNotificationAsRead = async (notificationId: string) => {
    if (!profile.notifications) return;
    
    // Using updateDoc directly if logged in through firebase
    if (auth.currentUser) {
      const updatedNotifications = profile.notifications.map(n => 
        n.id === notificationId ? { ...n, isRead: true } : n
      );
      const userRef = doc(db, 'users', auth.currentUser.uid);
      await updateDoc(userRef, {
        notifications: updatedNotifications
      });
      // Context will be updated by onAuthStateChanged listener or manually if needed
      setProfile(prev => ({
        ...prev,
        notifications: updatedNotifications
      }));
    } else {
      // Local session demo handle
      setProfile(prev => ({
        ...prev,
        notifications: prev.notifications?.map(n => 
          n.id === notificationId ? { ...n, isRead: true } : n
        )
      }));
    }
  };

  const markAllNotificationsAsRead = async () => {
    if (!profile.notifications || profile.notifications.length === 0) return;
    
    // Check if there are any unread notifications
    const hasUnread = profile.notifications.some(n => !n.isRead);
    if (!hasUnread) return;

    const updatedNotifications = profile.notifications.map(n => ({ ...n, isRead: true }));

    if (auth.currentUser) {
      try {
        const userRef = doc(db, 'users', auth.currentUser.uid);
        await updateDoc(userRef, {
          notifications: updatedNotifications
        });
        setProfile(prev => ({
          ...prev,
          notifications: updatedNotifications
        }));
      } catch (e) {
        console.error('Error marking all notifications as read:', e);
      }
    } else {
      setProfile(prev => ({
        ...prev,
        notifications: updatedNotifications
      }));
    }
  };

  const sendCoins = async (userId: string, amount: number, reason: string) => {
    const { doc, updateDoc, arrayUnion, increment } = await import('firebase/firestore');
    const userRef = doc(db, 'users', userId);
    
    const newTransaction = {
      id: `coin-${Date.now()}`,
      title: reason || 'Quà tặng từ ShopeeFake',
      date: new Date().toISOString(),
      amount: amount,
      type: 'earn'
    };

    const newNotification: AppNotification = {
      id: `ntf-${Date.now()}`,
      title: 'Bạn đã nhận được Shopee Xu!',
      message: `Bạn vừa nhận được ${amount.toLocaleString()} xu từ hệ thống. Lý do: ${reason}`,
      createdAt: new Date().toISOString(),
      isRead: false,
      type: 'system'
    };
    await updateDoc(userRef, {
      coins: increment(amount),
      coinHistory: arrayUnion(newTransaction),
      notifications: arrayUnion(newNotification)
    });
  };

  const spendCoins = async (amount: number, orderId: string) => {
    if (!profile || !auth.currentUser) return;
    
    const { doc, updateDoc, arrayUnion, increment } = await import('firebase/firestore');
    const userRef = doc(db, 'users', auth.currentUser.uid);
    
    const newTransaction = {
      id: `coin-spend-${Date.now()}`,
      title: `Thanh toán đơn hàng #${orderId}`,
      date: new Date().toISOString(),
      amount: -amount,
      type: 'spend'
    };

    await updateDoc(userRef, {
      coins: increment(-amount),
      coinHistory: arrayUnion(newTransaction)
    });
  };

  const consumeVoucher = async (voucherId: string) => {
    if (!profile || !auth.currentUser) return;
    
    const updatedVouchers = profile.vouchers.map(v => {
      if (v.id === voucherId) {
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

    await updateProfile({ vouchers: updatedVouchers });
  };

  const logout = async () => {
    sessionStorage.removeItem('shopeefake_demo_profile');
    await signOut(auth);
    setProfile(defaultProfile);
    setIsLoggedIn(false);
  };

  const selectAddress = async (id: string) => {
    const selected = profile.addresses.find(a => a.id === id);
    if (selected && selected.detail) {
      await updateProfile({
        selectedAddressId: id,
        address: selected.detail
      });
    }
  };

  const addAddress = async (address: Omit<Address, 'id'>) => {
    const newAddress = { ...address, id: Date.now().toString() };
    setProfile(prev => {
      const updatedProfile = {
        ...prev,
        addresses: [...prev.addresses, newAddress]
      };
      
      // Update local state is handled by setProfile
      // Then sync to Firestore if needed
      if (auth.currentUser) {
        const userRef = doc(db, 'users', auth.currentUser.uid);
        updateDoc(userRef, { addresses: updatedProfile.addresses }).catch(e => console.error(e));
      }
      
      if (sessionStorage.getItem('shopeefake_demo_profile')) {
        sessionStorage.setItem('shopeefake_demo_profile', JSON.stringify(updatedProfile));
      }
      
      return updatedProfile;
    });
  };

  const updateAddress = async (id: string, address: Partial<Address>) => {
    setProfile(prev => {
      const updatedAddresses = prev.addresses.map(a => a.id === id ? { ...a, ...address } : a);
      const updatedProfile = {
        ...prev,
        addresses: updatedAddresses
      };

      if (auth.currentUser) {
        const userRef = doc(db, 'users', auth.currentUser.uid);
        updateDoc(userRef, { addresses: updatedAddresses }).catch(e => console.error(e));
      }

      if (sessionStorage.getItem('shopeefake_demo_profile')) {
        sessionStorage.setItem('shopeefake_demo_profile', JSON.stringify(updatedProfile));
      }

      return updatedProfile;
    });
  };

  const deleteAddress = async (id: string) => {
    setProfile(prev => {
      const updatedAddresses = prev.addresses.filter(a => a.id !== id);
      const updatedProfile = {
        ...prev,
        addresses: updatedAddresses,
        // If the deleted address was the selected one, clear it
        selectedAddressId: prev.selectedAddressId === id ? '' : prev.selectedAddressId,
        address: prev.selectedAddressId === id ? defaultProfile.address : prev.address
      };

      if (auth.currentUser) {
        const userRef = doc(db, 'users', auth.currentUser.uid);
        updateDoc(userRef, { 
          addresses: updatedAddresses,
          selectedAddressId: updatedProfile.selectedAddressId,
          address: updatedProfile.address
        }).catch(e => console.error(e));
      }

      if (sessionStorage.getItem('shopeefake_demo_profile')) {
        sessionStorage.setItem('shopeefake_demo_profile', JSON.stringify(updatedProfile));
      }

      return updatedProfile;
    });
  };

  const addCard = async (card: Omit<Card, 'id'>) => {
    const newCard = { ...card, id: Date.now().toString() };
    await updateProfile({
      cards: [...profile.cards, newCard]
    });
  };

  const updateCard = (id: string, card: Partial<Card>) => {
    setProfile(prev => ({
      ...prev,
      cards: prev.cards.map(c => c.id === id ? { ...c, ...card } : c)
    }));
  };

  const deleteCard = (id: string) => {
    setProfile(prev => ({
      ...prev,
      cards: prev.cards.filter(c => c.id !== id)
    }));
  };

  return (
    <UserContext.Provider value={{ 
      profile, 
      updateProfile, 
      isLoggedIn, 
      login, 
      loginWithGoogle,
      register,
      loginWithEmail,
      logout,
      selectAddress,
      addAddress,
      updateAddress,
      deleteAddress,
      addCard,
      updateCard,
      deleteCard,
      isAuthReady,
      getAllUsers,
      setUserRole,
      blockUser,
      unblockUser,
      deleteUser,
      sendVoucher,
      collectVoucher,
      sendNotification,
      markNotificationAsRead,
      markAllNotificationsAsRead,
      sendCoins,
      spendCoins,
      consumeVoucher
    }}>
      {children}
    </UserContext.Provider>
  );
};

export const useUser = () => {
  const context = useContext(UserContext);
  if (context === undefined) {
    throw new Error('useUser must be used within a UserProvider');
  }
  return context;
};
