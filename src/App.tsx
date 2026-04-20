import React from 'react';
import { BrowserRouter as Router, Routes, Route, useNavigate, useLocation, Navigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'motion/react';
import { Home, ClipboardList, Heart, Bell, User, Search, ShoppingBag } from 'lucide-react';

// Contexts
import { CartProvider, useCart } from './context/CartContext';
import { OrderProvider } from './context/OrderContext';
import { FavoriteProvider } from './context/FavoriteContext';
import { UserProvider, useUser } from './context/UserContext';
import { RestaurantProvider } from './context/RestaurantContext';

// Screens
import SplashScreen from './screens/SplashScreen';
import LoginScreen from './screens/LoginScreen';
import HomeScreen from './screens/HomeScreen';
import RestaurantScreen from './screens/RestaurantScreen';
import FoodDetailScreen from './screens/FoodDetailScreen';
import CartScreen from './screens/CartScreen';
import OrderTrackingScreen from './screens/OrderTrackingScreen';
import ProfileScreen from './screens/ProfileScreen';
import LikesScreen from './screens/LikesScreen';
import NotificationsScreen from './screens/NotificationsScreen';
import NotificationDetailScreen from './screens/NotificationDetailScreen';
import ReviewScreen from './screens/ReviewScreen';
import SearchScreen from './screens/SearchScreen';
import RegisterScreen from './screens/RegisterScreen';
import AddressScreen from './screens/AddressScreen';
import VoucherScreen from './screens/VoucherScreen';
import CoinScreen from './screens/CoinScreen';
import PaymentScreen from './screens/PaymentScreen';
import CardsScreen from './screens/CardsScreen';
import AddCardScreen from './screens/AddCardScreen';
import HelpCenterScreen from './screens/HelpCenterScreen';
import AdminDashboard from './screens/AdminDashboard';
import Navbar from './components/Navbar';
import Footer from './components/Footer';

const ProtectedRoute = ({ children, adminOnly = false }: { children: React.ReactNode, adminOnly?: boolean }) => {
  const { isLoggedIn, profile, isAuthReady } = useUser();
  const location = useLocation();

  if (!isAuthReady) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-orange-500"></div>
      </div>
    );
  }

  if (!isLoggedIn) {
    return <Navigate to="/login" state={{ from: location.pathname }} replace />;
  }

  if (adminOnly && profile.role !== 'admin') {
    return <Navigate to="/home" replace />;
  }

  return <>{children}</>;
};

const AppContent = () => {
  const location = useLocation();
  const hideNavFooter = ['/', '/login', '/register', '/splash'].includes(location.pathname);

  return (
    <div className="min-h-screen bg-[#F8F9FA] flex flex-col">
      {!hideNavFooter && <Navbar />}
      <main className="flex-grow">
        <AnimatePresence mode="wait">
          <Routes location={location}>
            <Route path="/" element={<SplashScreen />} />
            <Route path="/login" element={<LoginScreen />} />
            <Route path="/register" element={<RegisterScreen />} />
            <Route path="/home" element={<HomeScreen />} />
            <Route path="/restaurant/:id" element={<RestaurantScreen />} />
            <Route path="/restaurant/:resId/food/:foodId" element={<FoodDetailScreen />} />
            <Route path="/food/:foodId" element={<FoodDetailScreen />} />
            <Route path="/cart" element={<ProtectedRoute><CartScreen /></ProtectedRoute>} />
            <Route path="/orders" element={<ProtectedRoute><OrderTrackingScreen /></ProtectedRoute>} />
            <Route path="/profile" element={<ProfileScreen />} />
            <Route path="/search" element={<SearchScreen />} />
            <Route path="/likes" element={<ProtectedRoute><LikesScreen /></ProtectedRoute>} />
            <Route path="/notifications" element={<ProtectedRoute><NotificationsScreen /></ProtectedRoute>} />
            <Route path="/notification/:id" element={<ProtectedRoute><NotificationDetailScreen /></ProtectedRoute>} />
            <Route path="/review/:orderId" element={<ProtectedRoute><ReviewScreen /></ProtectedRoute>} />
            <Route path="/address" element={<ProtectedRoute><AddressScreen /></ProtectedRoute>} />
            <Route path="/vouchers" element={<ProtectedRoute><VoucherScreen /></ProtectedRoute>} />
            <Route path="/coins" element={<ProtectedRoute><CoinScreen /></ProtectedRoute>} />
            <Route path="/payment" element={<ProtectedRoute><PaymentScreen /></ProtectedRoute>} />
            <Route path="/cards" element={<ProtectedRoute><CardsScreen /></ProtectedRoute>} />
            <Route path="/add-card" element={<ProtectedRoute><AddCardScreen /></ProtectedRoute>} />
            <Route path="/edit-card/:id" element={<ProtectedRoute><AddCardScreen /></ProtectedRoute>} />
            <Route path="/help" element={<ProtectedRoute><HelpCenterScreen /></ProtectedRoute>} />
            <Route path="/admin" element={<ProtectedRoute adminOnly><AdminDashboard /></ProtectedRoute>} />
            <Route path="*" element={<Navigate to="/home" replace />} />
          </Routes>
        </AnimatePresence>
      </main>
      {!hideNavFooter && <Footer />}
    </div>
  );
};

import { ErrorBoundary } from './components/ErrorBoundary';

export default function App() {
  return (
    <ErrorBoundary>
      <UserProvider>
        <RestaurantProvider>
          <CartProvider>
            <OrderProvider>
              <FavoriteProvider>
                <Router>
                  <AppContent />
                </Router>
              </FavoriteProvider>
            </OrderProvider>
          </CartProvider>
        </RestaurantProvider>
      </UserProvider>
    </ErrorBoundary>
  );
}
