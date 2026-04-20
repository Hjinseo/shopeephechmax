import React, { useState } from 'react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import { Search, ShoppingBag, User, Heart, ClipboardList, LogOut, Menu, X, ShieldCheck, Bell, Gift } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useUser } from '../context/UserContext';
import { motion, AnimatePresence } from 'motion/react';

const Navbar = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { totalItems } = useCart();
  const { isLoggedIn, profile, logout } = useUser();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isProfileOpen, setIsProfileOpen] = useState(false);

  const cartCount = totalItems;

  const navLinks = [
    { name: 'Trang chủ', path: '/home', icon: null },
    { name: 'Khám phá', path: '/search', icon: null },
    { name: 'Đơn hàng', path: '/orders', icon: null, restricted: true },
    { name: 'Yêu thích', path: '/likes', icon: null, restricted: true },
  ];

  const handleLogout = () => {
    logout();
    navigate('/home');
    setIsProfileOpen(false);
  };

  return (
    <nav className="sticky top-0 z-50 bg-white border-b border-gray-100 shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          {/* Logo */}
          <div className="flex items-center">
            <Link to="/home" className="flex items-center gap-2">
              <div className="w-10 h-10 bg-[#FF5722] rounded-xl flex items-center justify-center shadow-lg shadow-orange-200">
                <ShoppingBag className="text-white" size={24} />
              </div>
              <span className="text-xl font-black tracking-tighter text-gray-900 hidden sm:block">
                Shopee<span className="text-[#FF5722]">Fake</span>
              </span>
            </Link>
          </div>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center gap-8">
            {navLinks.map((link) => (
              <Link
                key={link.path}
                to={link.path}
                className={`text-sm font-semibold transition-colors ${
                  location.pathname === link.path ? 'text-[#FF5722]' : 'text-gray-600 hover:text-[#FF5722]'
                }`}
              >
                {link.name}
              </Link>
            ))}
          </div>

          {/* Search Bar (Desktop) */}
          <div className="hidden lg:flex flex-1 max-w-md mx-8">
            <div className="relative w-full">
              <input
                type="text"
                placeholder="Tìm món ăn, nhà hàng..."
                className="w-full bg-gray-100 border-none rounded-full py-2 pl-10 pr-4 text-sm focus:ring-2 focus:ring-[#FF5722] transition-all"
                onClick={() => navigate('/search')}
                readOnly
              />
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
            </div>
          </div>

          {/* Actions */}
          <div className="flex items-center gap-4">
            <Link to="/notifications" className="relative p-2 text-gray-600 hover:text-[#FF5722] transition-colors hidden sm:block">
              <Bell size={24} />
              {(profile?.notifications?.filter(n => !n.isRead).length || 0) > 0 && (
                <span className="absolute top-0 right-0 bg-red-500 text-white text-[10px] font-bold w-5 h-5 rounded-full flex items-center justify-center border-2 border-white">
                  {profile?.notifications?.filter(n => !n.isRead).length}
                </span>
              )}
            </Link>

            <Link to="/cart" className="relative p-2 text-gray-600 hover:text-[#FF5722] transition-colors">
              <ShoppingBag size={24} />
              {cartCount > 0 && (
                <span className="absolute top-0 right-0 bg-[#FF5722] text-white text-[10px] font-bold w-5 h-5 rounded-full flex items-center justify-center border-2 border-white">
                  {cartCount}
                </span>
              )}
            </Link>

            {isLoggedIn ? (
              <div className="relative">
                <button
                  onClick={() => setIsProfileOpen(!isProfileOpen)}
                  className="flex items-center gap-2 p-1 rounded-full hover:bg-gray-100 transition-all"
                >
                  <div className="w-8 h-8 rounded-full bg-orange-100 flex items-center justify-center text-[#FF5722] font-bold">
                    {profile?.name?.charAt(0) || 'U'}
                  </div>
                  <span className="hidden sm:block text-sm font-medium text-gray-700">{profile?.name}</span>
                </button>

                <AnimatePresence>
                  {isProfileOpen && (
                    <>
                      <div className="fixed inset-0 z-10" onClick={() => setIsProfileOpen(false)} />
                      <motion.div
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: 10 }}
                        className="absolute right-0 mt-2 w-48 bg-white rounded-2xl shadow-xl border border-gray-100 py-2 z-20"
                      >
                        <Link
                          to="/profile"
                          className="flex items-center gap-3 px-4 py-2 text-sm text-gray-700 hover:bg-orange-50 hover:text-[#FF5722]"
                          onClick={() => setIsProfileOpen(false)}
                        >
                          <User size={18} />
                          Trang cá nhân
                        </Link>
                        {profile.role === 'admin' && (
                          <Link
                            to="/admin"
                            className="flex items-center gap-3 px-4 py-2 text-sm text-gray-700 hover:bg-orange-50 hover:text-[#FF5722]"
                            onClick={() => setIsProfileOpen(false)}
                          >
                            <ShieldCheck size={18} />
                            Quản trị viên
                          </Link>
                        )}
                        <Link
                          to="/vouchers"
                          className="flex items-center gap-3 px-4 py-2 text-sm text-gray-700 hover:bg-orange-50 hover:text-[#FF5722]"
                          onClick={() => setIsProfileOpen(false)}
                        >
                          <Gift size={18} />
                          Ví Voucher
                        </Link>
                        <Link
                          to="/notifications"
                          className="flex items-center gap-3 px-4 py-2 text-sm text-gray-700 hover:bg-orange-50 hover:text-[#FF5722]"
                          onClick={() => setIsProfileOpen(false)}
                        >
                          <Bell size={18} />
                          Thông báo
                          {(profile?.notifications?.filter(n => !n.isRead).length || 0) > 0 && (
                            <span className="ml-auto bg-red-500 text-white text-[10px] font-bold px-1.5 py-0.5 rounded-full">
                              {profile?.notifications?.filter(n => !n.isRead).length}
                            </span>
                          )}
                        </Link>
                        <Link
                          to="/orders"
                          className="flex items-center gap-3 px-4 py-2 text-sm text-gray-700 hover:bg-orange-50 hover:text-[#FF5722]"
                          onClick={() => setIsProfileOpen(false)}
                        >
                          <ClipboardList size={18} />
                          Đơn hàng của tôi
                        </Link>
                        <Link
                          to="/likes"
                          className="flex items-center gap-3 px-4 py-2 text-sm text-gray-700 hover:bg-orange-50 hover:text-[#FF5722]"
                          onClick={() => setIsProfileOpen(false)}
                        >
                          <Heart size={18} />
                          Yêu thích
                        </Link>
                        <div className="h-px bg-gray-100 my-1" />
                        <button
                          onClick={handleLogout}
                          className="w-full flex items-center gap-3 px-4 py-2 text-sm text-red-600 hover:bg-red-50"
                        >
                          <LogOut size={18} />
                          Đăng xuất
                        </button>
                      </motion.div>
                    </>
                  )}
                </AnimatePresence>
              </div>
            ) : (
              <Link
                to="/login"
                className="bg-[#FF5722] text-white px-6 py-2 rounded-full text-sm font-bold hover:bg-[#E64A19] transition-all shadow-lg shadow-orange-200"
              >
                Đăng nhập
              </Link>
            )}

            {/* Mobile Menu Button */}
            <button
              className="md:hidden p-2 text-gray-600"
              onClick={() => setIsMenuOpen(!isMenuOpen)}
            >
              {isMenuOpen ? <X size={24} /> : <Menu size={24} />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu */}
      <AnimatePresence>
        {isMenuOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="md:hidden bg-white border-t border-gray-100 overflow-hidden"
          >
            <div className="px-4 pt-2 pb-6 space-y-1">
              {navLinks.map((link) => (
                <Link
                  key={link.path}
                  to={link.path}
                  className="block px-3 py-3 text-base font-medium text-gray-700 hover:text-[#FF5722] hover:bg-orange-50 rounded-xl"
                  onClick={() => setIsMenuOpen(false)}
                >
                  {link.name}
                </Link>
              ))}
              <Link
                to="/notifications"
                className="flex items-center justify-between px-3 py-3 text-base font-medium text-gray-700 hover:text-[#FF5722] hover:bg-orange-50 rounded-xl"
                onClick={() => setIsMenuOpen(false)}
              >
                <span>Thông báo</span>
                {(profile?.notifications?.filter(n => !n.isRead).length || 0) > 0 && (
                  <span className="bg-red-500 text-white text-xs font-bold px-2 py-0.5 rounded-full">
                    {profile?.notifications?.filter(n => !n.isRead).length}
                  </span>
                )}
              </Link>
              {profile?.role === 'admin' && (
                <Link
                  to="/admin"
                  className="block px-3 py-3 text-base font-medium text-gray-700 hover:text-[#FF5722] hover:bg-orange-50 rounded-xl"
                  onClick={() => setIsMenuOpen(false)}
                >
                  Quản trị viên
                </Link>
              )}
              <div className="pt-4 border-t border-gray-100">
                <div className="relative w-full">
                  <input
                    type="text"
                    placeholder="Tìm món ăn, nhà hàng..."
                    className="w-full bg-gray-100 border-none rounded-xl py-3 pl-10 pr-4 text-sm"
                    onClick={() => {
                      navigate('/search');
                      setIsMenuOpen(false);
                    }}
                    readOnly
                  />
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  );
};

export default Navbar;
