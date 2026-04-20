import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Plus, 
  Edit2, 
  Trash2, 
  ChevronRight, 
  Package, 
  Utensils, 
  Search,
  CheckCircle,
  Clock,
  Truck,
  XCircle,
  Unlock,
  Save,
  X,
  Users,
  Shield,
  User as UserIcon,
  Mail,
  Phone,
  Lock as LockIcon,
  DollarSign,
  TrendingUp,
  ShoppingBag,
  Store,
  MapPin,
  Gift,
  Ticket,
  Zap,
  MousePointer2,
  BarChart3,
  Calendar,
  Settings,
  Coins
} from 'lucide-react';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  Legend, 
  ResponsiveContainer,
  LineChart,
  Line
} from 'recharts';
import { 
  format, 
  startOfDay, 
  endOfDay, 
  startOfWeek, 
  endOfWeek, 
  startOfMonth, 
  endOfMonth, 
  startOfYear, 
  endOfYear,
  isSameDay,
  isSameWeek,
  isSameMonth,
  isSameYear,
  subDays,
  subMonths,
  eachDayOfInterval,
  isWithinInterval
} from 'date-fns';
import { useRestaurants } from '../context/RestaurantContext';
import { useOrders } from '../context/OrderContext';
import { useUser, SUPER_ADMIN_EMAIL } from '../context/UserContext';
import { Food, OrderStatus, UserProfile, RestaurantStatus, Voucher, Restaurant } from '../types';
import { db } from '../firebase';
import { doc, updateDoc } from 'firebase/firestore';

// Helper to normalize Vietnamese search
const removeAccents = (str: string) => {
  return str.normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'D')
    .toLowerCase();
};

const AdminDashboard = () => {
  const { 
    restaurants, 
    addFood, 
    updateFood, 
    deleteFood, 
    updateRestaurantStatus, 
    updateRestaurantOrderMode,
    updateRestaurant,
    loading: resLoading 
  } = useRestaurants();
  const { orders, updateOrderStatus, loading: orderLoading } = useOrders();
  const { getAllUsers, setUserRole, blockUser, unblockUser, deleteUser, profile: adminProfile, sendVoucher, sendCoins } = useUser();
  const [activeTab, setActiveTab] = useState<'foods' | 'orders' | 'users' | 'revenue'>('foods');
  const [selectedRestaurantId, setSelectedRestaurantId] = useState('');
  const [isEditingFood, setIsEditingFood] = useState(false);
  const [isSendingVoucher, setIsSendingVoucher] = useState(false);
  const [isSendingCoins, setIsSendingCoins] = useState(false);
  const [coinTarget, setCoinTarget] = useState<string | null>(null);
  const [coinAmount, setCoinAmount] = useState<number>(0);
  const [coinReason, setCoinReason] = useState('Quà tặng từ ShopeeFake');
  const [voucherTarget, setVoucherTarget] = useState<string | 'all'>('all');
  const [voucherData, setVoucherData] = useState<Omit<Voucher, 'id'>>({
    title: '',
    description: '',
    minOrder: 0,
    expiryDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
    type: 'food',
    discountValue: 0,
    discountType: 'fixed',
    restaurantId: '',
    restaurantName: '',
    maxUsage: 1,
    usageCount: 0
  });
  const [users, setUsers] = useState<UserProfile[]>([]);
  const [loadingUsers, setLoadingUsers] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [cancellingOrderId, setCancellingOrderId] = useState<string | null>(null);
  const [cancelReason, setCancelReason] = useState('');
  const [isEditingRestaurant, setIsEditingRestaurant] = useState(false);
  const [editingRestaurant, setEditingRestaurant] = useState<Partial<Restaurant> | null>(null);
  const [isManagingVouchers, setIsManagingVouchers] = useState(false);
  const [managingUserId, setManagingUserId] = useState<string | null>(null);
  const [managingUserVouchers, setManagingUserVouchers] = useState<Voucher[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const { cancelOrder } = useOrders();

  const fetchUsers = async () => {
    setLoadingUsers(true);
    setError(null);
    try {
      const data = await getAllUsers();
      setUsers(data);
    } catch (err: any) {
      console.error('Error fetching users:', err);
      setError('Không thể tải danh sách người dùng. Vui lòng kiểm tra quyền hạn.');
    } finally {
      setLoadingUsers(false);
    }
  };

  useEffect(() => {
    if (activeTab === 'users') {
      fetchUsers();
    }
  }, [activeTab]);

  useEffect(() => {
    if (!resLoading && restaurants.length > 0 && !selectedRestaurantId) {
      setSelectedRestaurantId(restaurants[0].id);
    }
  }, [resLoading, restaurants, selectedRestaurantId]);
  const [editingFood, setEditingFood] = useState<Partial<Food> | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [orderStatusFilter, setOrderStatusFilter] = useState<OrderStatus | 'ALL'>('ALL');
  const [dateRange, setDateRange] = useState({
    start: format(subDays(new Date(), 7), 'yyyy-MM-dd'),
    end: format(new Date(), 'yyyy-MM-dd')
  });

  const removeAccents = (str: string) => {
    return str.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  };

  const filteredOrders = React.useMemo(() => {
    return orders.filter(order => {
      // Date filter
      const orderDate = new Date(order.createdAt);
      const start = new Date(dateRange.start);
      const end = new Date(dateRange.end);
      start.setHours(0, 0, 0, 0);
      end.setHours(23, 59, 59, 999);
      const isInRange = orderDate >= start && orderDate <= end;
      
      // Status filter
      const matchesFilter = orderStatusFilter === 'ALL' || 
        (orderStatusFilter === 'ORDERED' && ['ORDERED', 'PREPARING', 'DELIVERING'].includes(order.status) && activeTab === 'orders' ? true : order.status === orderStatusFilter);
      
      // Search filter
      const normalizedQuery = removeAccents(searchTerm);
      const normalizedId = removeAccents(order.id);
      const normalizedUser = removeAccents(order.userName || '');
      const normalizedPhone = removeAccents(order.userPhone || '');
      const matchesSearch = normalizedId.includes(normalizedQuery) || 
                          normalizedUser.includes(normalizedQuery) || 
                          normalizedPhone.includes(normalizedQuery);

      return isInRange && matchesFilter && matchesSearch;
    });
  }, [orders, dateRange, orderStatusFilter, searchTerm, activeTab]);

  const selectedRestaurant = restaurants.find(r => r.id === selectedRestaurantId);

  // --- Revenue Data Processing ---
  const revenueData = React.useMemo(() => {
    const deliveredOrders = orders.filter(o => o.status === 'DELIVERED');
    
    // Day (Last 7 days)
    const today = new Date();
    const last7Days = eachDayOfInterval({
      start: subDays(today, 6),
      end: today
    }).map(day => {
      const dayOrders = deliveredOrders.filter(o => isSameDay(new Date(o.createdAt), day));
      return {
        name: format(day, 'dd/MM'),
        date: format(day, 'dd/MM/yyyy'),
        revenue: dayOrders.reduce((sum, o) => sum + o.totalPrice, 0)
      };
    });

    // Month (Last 12 months for year view)
    const last12Months = Array.from({ length: 12 }).map((_, i) => {
      const monthDate = subMonths(today, 11 - i);
      const monthOrders = deliveredOrders.filter(o => isSameMonth(new Date(o.createdAt), monthDate));
      return {
        name: format(monthDate, 'MM/yy'),
        fullName: format(monthDate, 'MM/yyyy'),
        revenue: monthOrders.reduce((sum, o) => sum + o.totalPrice, 0)
      };
    });

    // Stats for overview
    const todayRevenue = deliveredOrders
      .filter(o => isSameDay(new Date(o.createdAt), today))
      .reduce((sum, o) => sum + o.totalPrice, 0);
      
    const weekRevenue = deliveredOrders
      .filter(o => isSameWeek(new Date(o.createdAt), today, { weekStartsOn: 1 }))
      .reduce((sum, o) => sum + o.totalPrice, 0);

    const monthRevenue = deliveredOrders
      .filter(o => isSameMonth(new Date(o.createdAt), today))
      .reduce((sum, o) => sum + o.totalPrice, 0);

    const yearRevenue = deliveredOrders
      .filter(o => isSameYear(new Date(o.createdAt), today))
      .reduce((sum, o) => sum + o.totalPrice, 0);

    return { 
      last7Days, 
      last12Months, 
      todayRevenue, 
      weekRevenue, 
      monthRevenue, 
      yearRevenue,
      currentDay: format(today, 'dd/MM/yyyy'),
      currentWeek: `Tuần ${format(today, 'w')} (${format(startOfWeek(today, { weekStartsOn: 1 }), 'dd/MM')} - ${format(endOfWeek(today, { weekStartsOn: 1 }), 'dd/MM')})`,
      currentMonth: format(today, 'MM/yyyy'),
      currentYear: format(today, 'yyyy')
    };
  }, [orders]);

  // --- Order Count Data Processing ---
  const orderStatsData = React.useMemo(() => {
    const today = new Date();
    
    // Day (Last 7 days)
    const last7Days = eachDayOfInterval({
      start: subDays(today, 6),
      end: today
    }).map(day => {
      const dayOrders = orders.filter(o => isSameDay(new Date(o.createdAt), day));
      return {
        name: format(day, 'dd/MM'),
        date: format(day, 'dd/MM/yyyy'),
        count: dayOrders.length
      };
    });

    // Month (Last 12 months)
    const last12Months = Array.from({ length: 12 }).map((_, i) => {
      const monthDate = subMonths(today, 11 - i);
      const monthOrders = orders.filter(o => isSameMonth(new Date(o.createdAt), monthDate));
      return {
        name: format(monthDate, 'MM/yy'),
        fullName: format(monthDate, 'MM/yyyy'),
        count: monthOrders.length
      };
    });

    // Stats for overview
    const todayCount = orders.filter(o => isSameDay(new Date(o.createdAt), today)).length;
    const weekCount = orders.filter(o => isSameWeek(new Date(o.createdAt), today, { weekStartsOn: 1 })).length;
    const monthCount = orders.filter(o => isSameMonth(new Date(o.createdAt), today)).length;
    const yearCount = orders.filter(o => isSameYear(new Date(o.createdAt), today)).length;

    return { 
      last7Days, 
      last12Months, 
      todayCount, 
      weekCount, 
      monthCount, 
      yearCount,
      currentDay: format(today, 'dd/MM/yyyy'),
      currentWeek: `Tuần ${format(today, 'w')} (${format(startOfWeek(today, { weekStartsOn: 1 }), 'dd/MM')} - ${format(endOfWeek(today, { weekStartsOn: 1 }), 'dd/MM')})`,
      currentMonth: format(today, 'MM/yyyy'),
      currentYear: format(today, 'yyyy')
    };
  }, [orders]);

  const stats = {
    totalOrders: orders.length,
    totalRevenue: orders
      .filter(o => o.status === 'DELIVERED')
      .reduce((sum, o) => sum + o.totalPrice, 0),
    activeOrders: orders.filter(o => ['ORDERED', 'PREPARING', 'DELIVERING'].includes(o.status)).length,
    cancelledOrders: orders.filter(o => o.status === 'CANCELLED').length
  };

  const filteredStats = React.useMemo(() => {
    return {
      totalOrders: filteredOrders.length,
      totalRevenue: filteredOrders
        .filter(o => o.status === 'DELIVERED')
        .reduce((sum, o) => sum + o.totalPrice, 0),
      activeOrders: filteredOrders.filter(o => ['ORDERED', 'PREPARING', 'DELIVERING'].includes(o.status)).length,
      cancelledOrders: filteredOrders.filter(o => o.status === 'CANCELLED').length
    };
  }, [filteredOrders]);

  const handleSaveRestaurant = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedRestaurantId || !editingRestaurant) return;
    
    try {
      await updateRestaurant(selectedRestaurantId, editingRestaurant);
      setIsEditingRestaurant(false);
    } catch (err) {
      alert('Không thể cập nhật thông tin nhà hàng.');
    }
  };

  if (resLoading || orderLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-orange-500"></div>
      </div>
    );
  }

  const handleSaveFood = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingFood || !selectedRestaurantId) return;

    if (editingFood.id) {
      updateFood(selectedRestaurantId, editingFood.id, editingFood);
    } else {
      addFood(selectedRestaurantId, editingFood as Omit<Food, 'id'>);
    }
    setIsEditingFood(false);
    setEditingFood(null);
  };

  const handleUpdateUserVouchers = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!managingUserId || isSubmitting) return;

    setIsSubmitting(true);
    try {
      const userRef = doc(db, 'users', managingUserId);
      await updateDoc(userRef, {
        vouchers: managingUserVouchers
      });
      setIsManagingVouchers(false);
      await fetchUsers();
      alert('Đã cập nhật danh sách voucher của người dùng thành công!');
    } catch (err) {
      console.error('Error updating user vouchers:', err);
      alert('Không thể cập nhật voucher. Vui lòng thử lại.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleSendVoucher = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmitting) return;
    
    setIsSubmitting(true);
    try {
      await sendVoucher(voucherTarget, voucherData);
      alert('Đã gửi voucher thành công!');
      setIsSendingVoucher(false);
    } catch (err) {
      console.error('Error sending voucher:', err);
      alert('Có lỗi xảy ra khi gửi voucher.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleSendCoins = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!coinTarget || coinAmount <= 0 || isSubmitting) return;
    
    setIsSubmitting(true);
    try {
      await sendCoins(coinTarget, coinAmount, coinReason);
      alert(`Đã gửi tặng ${coinAmount.toLocaleString()} Xu thành công!`);
      setIsSendingCoins(false);
      setCoinAmount(0);
      setCoinReason('Quà tặng từ ShopeeFake');
      await fetchUsers(); // Refresh to see updated coins if listed
    } catch (err) {
      console.error('Error sending coins:', err);
      alert('Có lỗi xảy ra khi gửi xu.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleCancelOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!cancellingOrderId || !cancelReason.trim()) return;
    
    try {
      await cancelOrder(cancellingOrderId, cancelReason);
      setCancellingOrderId(null);
      setCancelReason('');
      alert('Đã hủy đơn hàng thành công.');
    } catch (err) {
      alert('Có lỗi xảy ra khi hủy đơn hàng.');
    }
  };

  const getStatusIcon = (status: OrderStatus) => {
    switch (status) {
      case 'ORDERED': return <Clock className="w-4 h-4 text-blue-500" />;
      case 'PREPARING': return <Utensils className="w-4 h-4 text-orange-500" />;
      case 'DELIVERING': return <Truck className="w-4 h-4 text-purple-500" />;
      case 'DELIVERED': return <CheckCircle className="w-4 h-4 text-green-500" />;
      case 'CANCELLED': return <XCircle className="w-4 h-4 text-red-500" />;
    }
  };

  const getStatusText = (status: OrderStatus) => {
    switch (status) {
      case 'ORDERED': return 'Đã đặt';
      case 'PREPARING': return 'Đang chuẩn bị';
      case 'DELIVERING': return 'Đang giao';
      case 'DELIVERED': return 'Đã giao';
      case 'CANCELLED': return 'Đã hủy';
    }
  };

  return (
    <div className="max-w-7xl mx-auto p-4 sm:p-6 lg:p-8 pb-32">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-2xl sm:text-3xl font-black text-gray-900 tracking-tighter">
            Hệ thống <span className="text-[#FF5722]">Quản trị</span>
          </h1>
          <p className="text-sm text-gray-500 font-medium">Chào mừng, {adminProfile.name}</p>
        </div>
        <div className="flex bg-gray-100 p-1 rounded-2xl overflow-x-auto no-scrollbar">
          <button
            onClick={() => setActiveTab('foods')}
            className={`px-4 sm:px-6 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition-all whitespace-nowrap ${
              activeTab === 'foods' ? 'bg-white text-[#FF5722] shadow-sm' : 'text-gray-500 hover:text-gray-700'
            }`}
          >
            Món ăn
          </button>
          <button
            onClick={() => setActiveTab('orders')}
            className={`px-4 sm:px-6 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition-all whitespace-nowrap ${
              activeTab === 'orders' ? 'bg-white text-[#FF5722] shadow-sm' : 'text-gray-500 hover:text-gray-700'
            }`}
          >
            Đơn hàng
          </button>
          <button
            onClick={() => setActiveTab('users')}
            className={`px-4 sm:px-6 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition-all whitespace-nowrap ${
              activeTab === 'users' ? 'bg-white text-[#FF5722] shadow-sm' : 'text-gray-500 hover:text-gray-700'
            }`}
          >
            Người dùng
          </button>
          <button
            onClick={() => setActiveTab('revenue')}
            className={`px-4 sm:px-6 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition-all whitespace-nowrap ${
              activeTab === 'revenue' ? 'bg-white text-[#FF5722] shadow-sm' : 'text-gray-500 hover:text-gray-700'
            }`}
          >
            Thống kê
          </button>
        </div>
      </div>

      {/* Date Range Picker & Stats Overview - Only visible for Orders and Revenue tabs */}
      {(activeTab === 'orders' || activeTab === 'revenue') && (
        <>
          <div className="mb-8 p-6 bg-white rounded-[32px] border border-orange-100 shadow-sm shadow-orange-50">
            <div className="flex flex-col md:flex-row md:items-end gap-6">
              <div className="flex-1 space-y-2">
                <label className="text-xs font-black text-gray-400 uppercase tracking-widest flex items-center gap-2">
                  <Calendar size={14} className="text-[#FF5722]" /> Từ ngày
                </label>
                <input 
                  type="date"
                  value={dateRange.start}
                  onChange={(e) => setDateRange(prev => ({ ...prev, start: e.target.value }))}
                  className="w-full bg-gray-50 border border-gray-100 rounded-2xl p-4 font-bold focus:ring-2 focus:ring-[#FF5722] focus:border-transparent transition-all outline-none"
                />
              </div>
              <div className="flex-1 space-y-2">
                <label className="text-xs font-black text-gray-400 uppercase tracking-widest flex items-center gap-2">
                  <Calendar size={14} className="text-[#FF5722]" /> Đến ngày
                </label>
                <input 
                  type="date"
                  value={dateRange.end}
                  onChange={(e) => setDateRange(prev => ({ ...prev, end: e.target.value }))}
                  className="w-full bg-gray-50 border border-gray-100 rounded-2xl p-4 font-bold focus:ring-2 focus:ring-[#FF5722] focus:border-transparent transition-all outline-none"
                />
              </div>
              <div className="flex-shrink-0">
                <button 
                  onClick={() => setDateRange({
                    start: format(subDays(new Date(), 7), 'yyyy-MM-dd'),
                    end: format(new Date(), 'yyyy-MM-dd')
                  })}
                  className="px-6 py-4 bg-gray-100 text-gray-600 font-bold rounded-2xl hover:bg-gray-200 transition-all text-sm"
                >
                  Đặt lại
                </button>
              </div>
            </div>
          </div>

          <div className="mb-8">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-sm font-black text-gray-400 uppercase tracking-widest flex items-center gap-2">
                <TrendingUp size={16} className="text-[#FF5722]" /> Kết quả trong khoảng đã chọn
              </h2>
              <div className="text-[10px] font-bold text-gray-400 bg-white px-3 py-1 rounded-full border border-gray-100 shadow-sm">
                <span>{format(new Date(dateRange.start), 'dd/MM/yy')} - {format(new Date(dateRange.end), 'dd/MM/yy')}</span>
              </div>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="bg-white p-6 rounded-[32px] shadow-sm border border-gray-100 text-left">
                <div className="flex items-center gap-3 mb-2">
                  <div className="p-2 bg-blue-50 rounded-lg">
                    <ShoppingBag className="w-5 h-5 text-blue-500" />
                  </div>
                  <span className="text-xs font-bold text-gray-500 uppercase">Đơn hàng</span>
                </div>
                <p className="text-3xl font-black text-gray-900 tracking-tighter">{filteredStats.totalOrders}</p>
                <p className="text-[10px] text-gray-400 mt-1 font-bold">Số đơn trong kỳ</p>
              </div>

              <div className="bg-white p-6 rounded-[32px] shadow-sm border border-gray-100 text-left">
                <div className="flex items-center gap-3 mb-2">
                  <div className="p-2 bg-green-50 rounded-lg">
                    <DollarSign className="w-5 h-5 text-green-500" />
                  </div>
                  <span className="text-xs font-bold text-gray-500 uppercase">Doanh thu</span>
                </div>
                <p className="text-3xl font-black text-gray-900 tracking-tighter">{filteredStats.totalRevenue.toLocaleString()}đ</p>
                <p className="text-[10px] text-green-500 mt-1 font-bold">Thành công trong kỳ</p>
              </div>

              <div className="bg-white p-6 rounded-[32px] shadow-sm border border-gray-100 text-left">
                <div className="flex items-center gap-3 mb-2">
                  <div className="p-2 bg-orange-50 rounded-lg">
                    <TrendingUp className="w-5 h-5 text-orange-500" />
                  </div>
                  <span className="text-xs font-bold text-gray-500 uppercase">Đang xử lý</span>
                </div>
                <p className="text-3xl font-black text-gray-900 tracking-tighter">{filteredStats.activeOrders}</p>
                <p className="text-[10px] text-gray-400 mt-1 font-bold">Chờ/Đang giao</p>
              </div>

              <div className="bg-white p-6 rounded-[32px] shadow-sm border border-gray-100 text-left">
                <div className="flex items-center gap-3 mb-2">
                  <div className="p-2 bg-red-50 rounded-lg">
                    <XCircle className="w-5 h-5 text-red-500" />
                  </div>
                  <span className="text-xs font-bold text-gray-500 uppercase">Đã hủy</span>
                </div>
                <p className="text-3xl font-black text-gray-900 tracking-tighter">{filteredStats.cancelledOrders}</p>
                <p className="text-[10px] text-gray-400 mt-1 font-bold">Không thành công</p>
              </div>
            </div>
          </div>
        </>
      )}

      {activeTab === 'foods' ? (
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-100">
              <label className="block text-sm font-medium text-gray-700 mb-2">Chọn nhà hàng</label>
              <select
                value={selectedRestaurantId}
                onChange={(e) => setSelectedRestaurantId(e.target.value)}
                className="w-full p-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500"
              >
                {restaurants.map(r => (
                  <option key={r.id} value={r.id}>{r.name}</option>
                ))}
              </select>
            </div>
            <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-100 relative group">
              <label className="block text-sm font-medium text-gray-700 mb-2 flex items-center justify-between">
                Trạng thái nhà hàng
                <button
                  onClick={() => {
                    setEditingRestaurant(selectedRestaurant ? { ...selectedRestaurant } : null);
                    setIsEditingRestaurant(true);
                  }}
                  className="p-1 hover:bg-gray-100 rounded-lg text-gray-500 hover:text-orange-500 transition-colors"
                  title="Chỉnh sửa thông tin quán"
                >
                  <Settings className="w-4 h-4" />
                </button>
              </label>
              <select
                value={selectedRestaurant?.status || 'OPEN'}
                onChange={(e) => updateRestaurantStatus(selectedRestaurantId, e.target.value as RestaurantStatus)}
                className={`w-full p-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500 font-bold ${
                  selectedRestaurant?.status === 'OPEN' ? 'text-green-600 border-green-100 bg-green-50' :
                  selectedRestaurant?.status === 'BUSY' ? 'text-orange-600 border-orange-100 bg-orange-50' :
                  'text-red-600 border-red-100 bg-red-50'
                }`}
              >
                <option value="OPEN">Đang mở cửa</option>
                <option value="BUSY">Quán đang bận</option>
                <option value="CLOSED">Đã đóng cửa</option>
              </select>
            </div>
            <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-100">
              <label className="block text-sm font-black text-gray-400 uppercase tracking-widest mb-2">Nhận đơn hàng</label>
              <div className="flex p-1 bg-gray-50 rounded-xl">
                <button
                  onClick={() => updateRestaurantOrderMode(selectedRestaurantId, 'AUTO')}
                  className={`flex-1 flex items-center justify-center gap-2 py-2 rounded-lg text-xs font-bold transition-all ${
                    selectedRestaurant?.orderAcceptanceMode !== 'MANUAL' 
                      ? 'bg-orange-500 text-white shadow-lg shadow-orange-100' 
                      : 'text-gray-400 hover:text-gray-600'
                  }`}
                >
                  <Zap size={14} /> Tự động
                </button>
                <button
                  onClick={() => updateRestaurantOrderMode(selectedRestaurantId, 'MANUAL')}
                  className={`flex-1 flex items-center justify-center gap-2 py-2 rounded-lg text-xs font-bold transition-all ${
                    selectedRestaurant?.orderAcceptanceMode === 'MANUAL' 
                      ? 'bg-orange-500 text-white shadow-lg shadow-orange-100' 
                      : 'text-gray-400 hover:text-gray-600'
                  }`}
                >
                  <MousePointer2 size={14} /> Thủ công
                </button>
              </div>
            </div>
          </div>

          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <h2 className="text-lg font-black text-gray-900 uppercase tracking-widest">Thực đơn</h2>
            <div className="flex flex-1 md:max-w-md items-center gap-3">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-4 h-4" />
                <input
                  type="text"
                  placeholder="Tìm kiếm món ăn..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 bg-white border border-gray-100 rounded-xl text-sm focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                />
              </div>
              <button
                onClick={() => {
                  setEditingFood({ name: '', price: 0, description: '', image: '', categoryId: '1', available: true });
                  setIsEditingFood(true);
                }}
                className="flex items-center gap-2 bg-orange-500 text-white px-4 py-2 rounded-xl text-sm font-black hover:bg-orange-600 transition-all shadow-lg shadow-orange-100 uppercase tracking-widest active:scale-95"
              >
                <Plus className="w-4 h-4" /> Thêm món
              </button>
            </div>
          </div>

          <div className="grid gap-4">
            {selectedRestaurant?.menu
              .filter(food => {
                const normalizedQuery = removeAccents(searchTerm);
                const normalizedName = removeAccents(food.name);
                const normalizedDesc = removeAccents(food.description || '');
                return normalizedName.includes(normalizedQuery) || normalizedDesc.includes(normalizedQuery);
              })
              .map(food => (
              <div key={food.id} className={`bg-white p-4 rounded-xl shadow-sm border border-gray-100 flex items-center gap-4 ${food.available === false ? 'opacity-60 bg-gray-50' : ''}`}>
                <img src={food.image} alt={food.name} className="w-16 h-16 rounded-lg object-cover" />
                <div className="flex-grow">
                  <div className="flex items-center gap-2">
                    <h3 className="font-medium text-gray-900">{food.name}</h3>
                    {food.available === false && <span className="text-[10px] font-bold bg-red-100 text-red-600 px-2 py-0.5 rounded-full">TẮT</span>}
                    {food.isPromoActive && (
                      <span className="text-[10px] font-bold bg-orange-100 text-orange-600 px-2 py-0.5 rounded-full uppercase">KM</span>
                    )}
                    {food.isFlashSale && (
                      <span className="text-[10px] font-bold bg-[#FF5722] text-white px-2 py-0.5 rounded-full uppercase">Flash Sale</span>
                    )}
                  </div>
                  <div className="flex items-center gap-2">
                    {food.isFlashSale && food.flashSalePrice ? (
                       <>
                        <p className="text-sm font-bold text-[#FF5722]">{food.flashSalePrice.toLocaleString()}đ</p>
                        <p className="text-xs text-gray-400 line-through">{food.price.toLocaleString()}đ</p>
                        <p className="text-[10px] text-gray-400 ml-1">Đã bán: {food.flashSaleSoldCount || 0}/{food.flashSaleTotalCount || 0}</p>
                      </>
                    ) : food.isPromoActive && food.promoPrice ? (
                      <>
                        <p className="text-sm font-bold text-orange-600">{food.promoPrice.toLocaleString()}đ</p>
                        <p className="text-xs text-gray-400 line-through">{food.price.toLocaleString()}đ</p>
                      </>
                    ) : (
                      <p className="text-sm text-gray-500">{food.price.toLocaleString()}đ</p>
                    )}
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <div className="flex items-center gap-2 mr-2">
                    <span className="text-xs text-gray-400 font-bold">{food.available !== false ? 'Bật' : 'Tắt'}</span>
                    <button
                      onClick={() => updateFood(selectedRestaurantId, food.id, { available: food.available === false })}
                      className={`w-10 h-5 rounded-full relative transition-colors ${food.available !== false ? 'bg-orange-500' : 'bg-gray-300'}`}
                    >
                      <motion.div 
                        animate={{ x: food.available !== false ? 20 : 2 }}
                        className="absolute top-1 w-3 h-3 bg-white rounded-full shadow-sm"
                      />
                    </button>
                  </div>
                  <button
                    onClick={() => {
                      setEditingFood(food);
                      setIsEditingFood(true);
                    }}
                    className="p-2 text-blue-500 hover:bg-blue-50 rounded-lg transition-colors"
                  >
                    <Edit2 className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => {
                      if (window.confirm('Bạn có chắc chắn muốn xóa món này?')) {
                        deleteFood(selectedRestaurantId, food.id);
                      }
                    }}
                    className="p-2 text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      ) : activeTab === 'orders' ? (
        <div className="space-y-8 pb-12">
          {/* Order Overview Cards */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="group bg-white p-6 rounded-3xl shadow-sm border border-gray-50 hover:border-blue-100 transition-all"
            >
              <div className="flex items-center gap-3 mb-4">
                <div className="w-10 h-10 bg-blue-50 rounded-xl flex items-center justify-center text-blue-500 group-hover:scale-110 transition-transform">
                  <Package size={20} />
                </div>
                <div>
                  <span className="text-[10px] font-black text-gray-400 uppercase tracking-widest block">Hôm nay</span>
                  <span className="text-[9px] text-blue-400 font-bold">{orderStatsData.currentDay}</span>
                </div>
              </div>
              <p className="text-2xl font-black text-gray-900 tracking-tighter">{orderStatsData.todayCount} đơn</p>
            </motion.div>

            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              className="group bg-white p-6 rounded-3xl shadow-sm border border-gray-50 hover:border-orange-100 transition-all"
            >
              <div className="flex items-center gap-3 mb-4">
                <div className="w-10 h-10 bg-orange-50 rounded-xl flex items-center justify-center text-orange-500 group-hover:scale-110 transition-transform">
                  <TrendingUp size={20} />
                </div>
                <div>
                  <span className="text-[10px] font-black text-gray-400 uppercase tracking-widest block">Tuần này</span>
                  <span className="text-[9px] text-orange-400 font-bold">{orderStatsData.currentWeek}</span>
                </div>
              </div>
              <p className="text-2xl font-black text-gray-900 tracking-tighter">{orderStatsData.weekCount} đơn</p>
            </motion.div>

            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="group bg-white p-6 rounded-3xl shadow-sm border border-gray-50 hover:border-purple-100 transition-all"
            >
              <div className="flex items-center gap-3 mb-4">
                <div className="w-10 h-10 bg-purple-50 rounded-xl flex items-center justify-center text-purple-500 group-hover:scale-110 transition-transform">
                  <BarChart3 size={20} />
                </div>
                <div>
                  <span className="text-[10px] font-black text-gray-400 uppercase tracking-widest block">Tháng này</span>
                  <span className="text-[9px] text-purple-400 font-bold">Tháng {orderStatsData.currentMonth}</span>
                </div>
              </div>
              <p className="text-2xl font-black text-gray-900 tracking-tighter">{orderStatsData.monthCount} đơn</p>
            </motion.div>

            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
              className="group bg-white p-6 rounded-3xl shadow-sm border border-gray-50 hover:border-green-100 transition-all"
            >
              <div className="flex items-center gap-3 mb-4">
                <div className="w-10 h-10 bg-green-50 rounded-xl flex items-center justify-center text-green-500 group-hover:scale-110 transition-transform">
                  <CheckCircle size={20} />
                </div>
                <div>
                  <span className="text-[10px] font-black text-gray-400 uppercase tracking-widest block">Năm nay</span>
                  <span className="text-[9px] text-green-500 font-bold">Năm {orderStatsData.currentYear}</span>
                </div>
              </div>
              <p className="text-2xl font-black text-gray-900 tracking-tighter">{orderStatsData.yearCount} đơn</p>
            </motion.div>
          </div>

          {/* Simple Chart for Orders */}
          <div className="bg-white p-8 rounded-[40px] shadow-sm border border-gray-50 overflow-hidden">
            <h3 className="text-lg font-black text-gray-900 mb-8 uppercase tracking-widest border-l-4 border-orange-500 pl-4">Số lượng đơn hàng 7 ngày qua</h3>
            <div className="h-[200px] w-full min-w-0">
              <ResponsiveContainer width="99%" height="100%">
                <BarChart data={orderStatsData.last7Days}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#F1F5F9" />
                  <XAxis 
                    dataKey="name" 
                    axisLine={false} 
                    tickLine={false} 
                    tick={{ fill: '#94A3B8', fontSize: 12, fontWeight: 700 }}
                  />
                  <YAxis hide />
                  <Tooltip 
                    contentStyle={{ borderRadius: '16px', border: 'none', boxShadow: '0 20px 25px -5px rgb(0 0 0 / 0.1)', fontWeight: 900 }}
                    formatter={(value: number) => [value + ' đơn', 'Số lượng']}
                  />
                  <Bar dataKey="count" fill="#3B82F6" radius={[4, 4, 0, 0]} barSize={30} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Search and Filters */}
          <div className="flex flex-col md:flex-row gap-4">
            <div className="relative flex-grow">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input
                type="text"
                placeholder="Tìm kiếm mã đơn hàng..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-3 bg-white border border-gray-100 rounded-2xl focus:outline-none focus:ring-2 focus:ring-orange-500 shadow-sm"
              />
            </div>
            <select
              value={orderStatusFilter}
              onChange={(e) => setOrderStatusFilter(e.target.value as OrderStatus | 'ALL')}
              className="p-3 bg-white border border-gray-100 rounded-2xl focus:outline-none focus:ring-2 focus:ring-orange-500 text-sm font-bold shadow-sm"
            >
              <option value="ALL">Tất cả trạng thái</option>
              <option value="ORDERED">Đã đặt</option>
              <option value="PREPARING">Đang chuẩn bị</option>
              <option value="DELIVERING">Đang giao</option>
              <option value="DELIVERED">Đã giao</option>
              <option value="CANCELLED">Đã hủy</option>
            </select>
          </div>

          {/* Orders List */}
          <div className="grid gap-4">
            {filteredOrders.length > 0 ? (
              filteredOrders.map(order => (
                <div key={order.id} className="bg-white p-4 rounded-xl shadow-sm border border-gray-100">
                  <div className="flex items-center justify-between mb-3">
                    <div>
                      <span className="text-xs font-medium text-gray-400">#{order.id}</span>
                      <p className="text-sm text-gray-500">{new Date(order.createdAt).toLocaleString('vi-VN')}</p>
                      <div className="mt-2 space-y-0.5">
                        <p className="text-sm font-bold text-gray-900 flex items-center gap-2">
                          <UserIcon className="w-3.5 h-3.5 text-orange-500" />
                          Khách: {order.userName || 'N/A'}
                        </p>
                        <p className="text-xs text-gray-600 flex items-center gap-2">
                          <Phone className="w-3.5 h-3.5 text-gray-400" />
                          SĐT: {order.userPhone || 'N/A'}
                        </p>
                        <p className="text-xs text-gray-600 flex items-center gap-2">
                          <MapPin className="w-3.5 h-3.5 text-gray-400 flex-shrink-0" />
                          <span className="line-clamp-1">Đ/C: {order.userAddress || 'N/A'}</span>
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-1 bg-gray-50 px-2 py-1 rounded-full">
                      {getStatusIcon(order.status)}
                      <span className="text-xs font-medium">{getStatusText(order.status)}</span>
                    </div>
                  </div>

                  <div className="space-y-2 mb-4">
                    {order.items.map((item, idx) => (
                      <div key={idx} className="flex justify-between text-sm">
                        <span className="text-gray-600">{item.quantity}x {item.name}</span>
                        <span className="font-medium">{(item.price * item.quantity).toLocaleString()}đ</span>
                      </div>
                    ))}
                    <div className="pt-2 border-t border-dashed flex justify-between font-bold text-gray-900">
                      <span>Tổng cộng</span>
                      <span>{order.totalPrice.toLocaleString()}đ</span>
                    </div>
                    {order.status === 'CANCELLED' && order.cancelReason && (
                      <div className="mt-3 p-2 bg-red-50 border border-red-100 rounded-lg">
                        <p className="text-xs text-red-600 font-bold">Lý do hủy:</p>
                        <p className="text-xs text-gray-600 italic">"{order.cancelReason}"</p>
                      </div>
                    )}
                  </div>

                  <div className="flex gap-2">
                    <select
                      value={order.status}
                      onChange={(e) => {
                        const newStatus = e.target.value as OrderStatus;
                        if (newStatus === 'CANCELLED') {
                          setCancellingOrderId(order.id);
                        } else {
                          updateOrderStatus(order.id, newStatus);
                        }
                      }}
                      className="flex-grow p-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500"
                    >
                      <option value="ORDERED">Đã đặt</option>
                      <option value="PREPARING">Đang chuẩn bị</option>
                      <option value="DELIVERING">Đang giao</option>
                      <option value="DELIVERED">Đã giao</option>
                      <option value="CANCELLED">Hủy đơn</option>
                    </select>
                  </div>
                </div>
              ))
            ) : (
              <div className="text-center py-12">
                <Package className="w-12 h-12 text-gray-300 mx-auto mb-3" />
                <p className="text-gray-500">Không tìm thấy đơn hàng nào trong khoảng thời gian này</p>
              </div>
            )}
          </div>
        </div>
      ) : activeTab === 'revenue' ? (
        <div className="space-y-8 pb-12">
          {/* Dashboard Header Stats Info */}
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white p-6 rounded-[32px] border border-gray-100 shadow-sm">
            <div>
              <h2 className="text-xl font-black text-gray-900">Tổng quan doanh thu</h2>
              <p className="text-sm text-gray-500 font-medium">Báo cáo cập nhật đến: <span className="text-[#FF5722]">{revenueData.currentDay}</span></p>
            </div>
            <div className="flex items-center gap-2 text-xs font-bold text-gray-400 bg-gray-50 px-4 py-2 rounded-xl">
              <Calendar size={14} className="text-[#FF5722]" />
              <span>Chế độ: Theo thời gian thực</span>
            </div>
          </div>

          {/* Revenue Overview Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="group bg-white p-6 rounded-[32px] shadow-sm border border-gray-100 hover:border-[#FF5722]/30 transition-all"
            >
              <div className="flex items-center gap-3 mb-4">
                <div className="w-10 h-10 bg-blue-50 rounded-xl flex items-center justify-center text-blue-500 group-hover:scale-110 transition-transform">
                  <Calendar size={20} />
                </div>
                <div>
                  <span className="text-[10px] font-black text-gray-400 uppercase tracking-widest block">Hôm nay</span>
                  <span className="text-[9px] text-blue-400 font-bold">{revenueData.currentDay}</span>
                </div>
              </div>
              <p className="text-2xl font-black text-gray-900 tracking-tighter">{revenueData.todayRevenue.toLocaleString()}đ</p>
            </motion.div>

            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              className="group bg-white p-6 rounded-[32px] shadow-sm border border-gray-100 hover:border-[#FF5722]/30 transition-all"
            >
              <div className="flex items-center gap-3 mb-4">
                <div className="w-10 h-10 bg-orange-50 rounded-xl flex items-center justify-center text-orange-500 group-hover:scale-110 transition-transform">
                  <TrendingUp size={20} />
                </div>
                <div>
                  <span className="text-[10px] font-black text-gray-400 uppercase tracking-widest block">Tuần này</span>
                  <span className="text-[9px] text-orange-400 font-bold">{revenueData.currentWeek}</span>
                </div>
              </div>
              <p className="text-2xl font-black text-gray-900 tracking-tighter">{revenueData.weekRevenue.toLocaleString()}đ</p>
            </motion.div>

            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="group bg-white p-6 rounded-[32px] shadow-sm border border-gray-100 hover:border-[#FF5722]/30 transition-all"
            >
              <div className="flex items-center gap-3 mb-4">
                <div className="w-10 h-10 bg-purple-50 rounded-xl flex items-center justify-center text-purple-500 group-hover:scale-110 transition-transform">
                  <BarChart3 size={20} />
                </div>
                <div>
                  <span className="text-[10px] font-black text-gray-400 uppercase tracking-widest block">Tháng này</span>
                  <span className="text-[9px] text-purple-400 font-bold">Tháng {revenueData.currentMonth}</span>
                </div>
              </div>
              <p className="text-2xl font-black text-gray-900 tracking-tighter">{revenueData.monthRevenue.toLocaleString()}đ</p>
            </motion.div>

            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
              className="group bg-white p-6 rounded-[32px] shadow-sm border border-gray-100 hover:border-[#FF5722]/30 transition-all"
            >
              <div className="flex items-center gap-3 mb-4">
                <div className="w-10 h-10 bg-green-50 rounded-xl flex items-center justify-center text-green-500 group-hover:scale-110 transition-transform">
                  <DollarSign size={20} />
                </div>
                <div>
                  <span className="text-[10px] font-black text-gray-400 uppercase tracking-widest block">Năm nay</span>
                  <span className="text-[9px] text-green-500 font-bold">Năm {revenueData.currentYear}</span>
                </div>
              </div>
              <p className="text-2xl font-black text-gray-900 tracking-tighter">{revenueData.yearRevenue.toLocaleString()}đ</p>
            </motion.div>
          </div>

          {/* Charts */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            <div className="bg-white p-6 sm:p-8 rounded-[40px] shadow-sm border border-gray-100 overflow-hidden">
              <h3 className="text-base sm:text-lg font-black text-gray-900 mb-8 uppercase tracking-widest border-l-4 border-[#FF5722] pl-4">Doanh thu 7 ngày qua</h3>
              <div className="h-[250px] sm:h-[300px] w-full min-w-0">
                <ResponsiveContainer width="99%" height="100%">
                  <BarChart data={revenueData.last7Days}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#F1F5F9" />
                    <XAxis 
                      dataKey="name" 
                      axisLine={false} 
                      tickLine={false} 
                      tick={{ fill: '#94A3B8', fontSize: 12, fontWeight: 700 }}
                    />
                    <YAxis 
                      hide
                    />
                    <Tooltip 
                      contentStyle={{ 
                        borderRadius: '16px', 
                        border: 'none', 
                        boxShadow: '0 20px 25px -5px rgb(0 0 0 / 0.1)',
                        fontWeight: 900
                      }}
                      labelFormatter={(_, payload) => {
                        const item = payload[0]?.payload;
                        return item?.date || 'N/A';
                      }}
                      formatter={(value: number) => [value.toLocaleString() + 'đ', 'Doanh thu']}
                    />
                    <Bar 
                      dataKey="revenue" 
                      fill="#FF5722" 
                      radius={[8, 8, 0, 0]}
                      barSize={40}
                    />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="bg-white p-8 rounded-[40px] shadow-sm border border-gray-50 overflow-hidden">
              <h3 className="text-lg font-black text-gray-900 mb-8 uppercase tracking-widest border-l-4 border-purple-500 pl-4">Tăng trưởng 12 tháng</h3>
              <div className="h-[300px] w-full min-w-0">
                <ResponsiveContainer width="99%" height="100%">
                  <LineChart data={revenueData.last12Months}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#F1F5F9" />
                    <XAxis 
                      dataKey="name" 
                      axisLine={false} 
                      tickLine={false} 
                      tick={{ fill: '#94A3B8', fontSize: 12, fontWeight: 700 }}
                    />
                    <YAxis 
                      hide
                    />
                    <Tooltip 
                      contentStyle={{ 
                        borderRadius: '16px', 
                        border: 'none', 
                        boxShadow: '0 20px 25px -5px rgb(0 0 0 / 0.1)',
                        fontWeight: 900
                      }}
                      labelFormatter={(_, payload) => {
                        const item = payload[0]?.payload;
                        return item?.fullName || 'N/A';
                      }}
                      formatter={(value: number) => [value.toLocaleString() + 'đ', 'Doanh thu']}
                    />
                    <Line 
                      type="monotone" 
                      dataKey="revenue" 
                      stroke="#8B5CF6" 
                      strokeWidth={4}
                      dot={{ fill: '#8B5CF6', r: 6, strokeWidth: 2, stroke: '#fff' }}
                      activeDot={{ r: 8, strokeWidth: 0 }}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          <div className="flex flex-col md:flex-row gap-4 items-center">
            <div className="relative flex-grow w-full">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input
                type="text"
                placeholder="Tìm kiếm người dùng..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-2 bg-white border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-500"
              />
            </div>
            <button
              onClick={() => {
                setVoucherTarget('all');
                setIsSendingVoucher(true);
              }}
              className="w-full md:w-auto flex items-center justify-center gap-2 bg-purple-600 text-white px-4 py-2 rounded-xl text-sm font-bold shadow-lg shadow-purple-100 hover:bg-purple-700 transition-all active:scale-95"
            >
              <Ticket className="w-4 h-4" /> Gửi Voucher toàn bộ
            </button>
          </div>

          {loadingUsers ? (
            <div className="py-12 text-center">
              <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-orange-500 mx-auto"></div>
              <p className="mt-2 text-sm text-gray-500">Đang tải danh sách...</p>
            </div>
          ) : error ? (
            <div className="py-12 text-center bg-red-50 rounded-2xl border border-red-100">
              <XCircle className="w-12 h-12 text-red-500 mx-auto mb-3" />
              <p className="text-red-600 font-medium">{error}</p>
              <button 
                onClick={fetchUsers}
                className="mt-4 px-4 py-2 bg-red-600 text-white rounded-lg text-sm font-medium"
              >
                Thử lại
              </button>
            </div>
          ) : (
            <div className="grid gap-4">
              {users
                .filter(u => u.name.toLowerCase().includes(searchTerm.toLowerCase()) || u.email.toLowerCase().includes(searchTerm.toLowerCase()))
                .map(user => (
                <div key={(user as any).id} className="bg-white p-4 rounded-xl shadow-sm border border-gray-100 flex items-center gap-4">
                  <div className="w-12 h-12 rounded-full bg-gray-100 flex items-center justify-center overflow-hidden">
                    {user.avatar ? (
                      <img src={user.avatar} alt={user.name} className="w-full h-full object-cover" />
                    ) : (
                      <UserIcon className="w-6 h-6 text-gray-400" />
                    )}
                  </div>
                  <div className="flex-grow">
                    <div className="flex items-center gap-2">
                      <h3 className="font-medium text-gray-900">{user.name}</h3>
                      {user.role === 'admin' && (
                        <span className="bg-orange-100 text-orange-600 text-[10px] font-bold px-2 py-0.5 rounded-full flex items-center gap-1">
                          <Shield className="w-3 h-3" /> ADMIN
                        </span>
                      )}
                    </div>
                    <div className="flex flex-wrap gap-x-4 gap-y-1 mt-1">
                      <p className="text-xs text-gray-500 flex items-center gap-1">
                        <Mail className="w-3 h-3" /> {user.email}
                      </p>
                      {user.phone && (
                        <p className="text-xs text-gray-500 flex items-center gap-1">
                          <Phone className="w-3 h-3" /> {user.phone}
                        </p>
                      )}
                      {(user as any).password && (
                        <p className="text-xs text-orange-500 flex items-center gap-1 font-medium">
                          <LockIcon className="w-3 h-3" /> PW: {(user as any).password}
                        </p>
                      )}
                      <p className="text-xs text-yellow-600 flex items-center gap-1 font-bold">
                        <Coins className="w-3 h-3" /> {(user.coins || 0).toLocaleString()} Xu
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <select
                      value={user.role}
                      disabled={user.email === adminProfile.email || (adminProfile.email !== SUPER_ADMIN_EMAIL && user.role === 'admin')}
                      onChange={async (e) => {
                        const newRole = e.target.value as 'user' | 'admin';
                        
                        // Prevent sub-admins from demoting anyone
                        if (adminProfile.email !== SUPER_ADMIN_EMAIL && newRole === 'user' && user.role === 'admin') {
                          alert('Chỉ quản trị viên cấp cao mới có quyền hạ quyền của quản trị viên khác.');
                          return;
                        }

                        if (window.confirm(`Bạn có chắc muốn đổi quyền của ${user.name} thành ${newRole}?`)) {
                          try {
                            await setUserRole((user as any).id, newRole);
                            await fetchUsers();
                          } catch (err) {
                            alert('Không thể cập nhật quyền hạn. Vui lòng thử lại.');
                          }
                        }
                      }}
                      className="p-2 text-xs border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500 bg-gray-50 disabled:opacity-50"
                    >
                      <option value="user">Người dùng</option>
                      <option value="admin">Quản trị viên</option>
                    </select>
                    <button
                      disabled={user.email === adminProfile.email || (adminProfile.email !== SUPER_ADMIN_EMAIL && user.role === 'admin')}
                      onClick={async () => {
                        const action = user.isBlocked ? 'mở khoá' : 'khoá';
                        if (window.confirm(`Bạn có chắc muốn ${action} tài khoản ${user.name}?`)) {
                          try {
                            if (user.isBlocked) {
                              await unblockUser((user as any).id);
                            } else {
                              await blockUser((user as any).id);
                            }
                            await fetchUsers();
                          } catch (err) {
                            alert('Không thể thực hiện hành động. Vui lòng thử lại.');
                          }
                        }
                      }}
                      className={`p-2 rounded-lg transition-colors disabled:opacity-50 ${user.isBlocked ? 'text-red-500 bg-red-50 hover:bg-red-100' : 'text-gray-400 hover:bg-gray-50'}`}
                      title={user.isBlocked ? "Mở khoá tài khoản" : "Khoá tài khoản"}
                    >
                      {user.isBlocked ? <LockIcon className="w-4 h-4" /> : <Unlock className="w-4 h-4" />}
                    </button>
                    <button
                      disabled={user.email === adminProfile.email || (adminProfile.email !== SUPER_ADMIN_EMAIL && user.role === 'admin')}
                      onClick={async () => {
                        if (window.confirm(`Bạn có chắc chắn muốn xóa người dùng ${user.name}? Hành động này không thể hoàn tác.`)) {
                          try {
                            await deleteUser((user as any).id);
                            await fetchUsers();
                          } catch (err) {
                            alert('Không thể xóa người dùng. Vui lòng thử lại.');
                          }
                        }
                      }}
                      className="p-2 text-red-500 hover:bg-red-50 rounded-lg transition-colors disabled:opacity-50"
                      title="Xóa người dùng"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => {
                        setVoucherTarget((user as any).id);
                        setIsSendingVoucher(true);
                      }}
                      className="p-2 text-purple-500 hover:bg-purple-50 rounded-lg transition-colors"
                      title="Gửi Voucher"
                    >
                      <Ticket className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => {
                        setManagingUserId((user as any).id);
                        setManagingUserVouchers(user.vouchers || []);
                        setIsManagingVouchers(true);
                      }}
                      className="p-2 text-blue-500 hover:bg-blue-50 rounded-lg transition-colors"
                      title="Quản lý Voucher đã tặng"
                    >
                      <Settings className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => {
                        setCoinTarget((user as any).id);
                        setIsSendingCoins(true);
                      }}
                      className="p-2 text-yellow-500 hover:bg-yellow-50 rounded-lg transition-colors"
                      title="Tặng Xu"
                    >
                      <Coins className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Coin Gift Modal */}
      {isSendingCoins && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50 backdrop-blur-sm">
          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="bg-white rounded-[32px] w-full max-w-md overflow-hidden shadow-2xl"
          >
            <div className="p-6 border-b flex items-center justify-between">
              <h3 className="font-black text-xl text-gray-900 flex items-center gap-2">
                <Coins className="text-yellow-500" /> Tặng Shopee Xu
              </h3>
              <button onClick={() => setIsSendingCoins(false)} className="p-2 hover:bg-gray-50 rounded-full transition-colors">
                <X className="w-5 h-5 text-gray-400" />
              </button>
            </div>
            <form onSubmit={handleSendCoins} className="p-6 space-y-4">
              <div>
                <label className="block text-xs font-black text-gray-400 uppercase tracking-widest mb-1.5">Số lượng xu</label>
                <div className="relative">
                  <Coins className="absolute left-4 top-1/2 -translate-y-1/2 text-yellow-500" size={18} />
                  <input
                    type="number"
                    required
                    min="1"
                    placeholder="Ví dụ: 1000"
                    value={coinAmount}
                    onChange={(e) => setCoinAmount(Number(e.target.value))}
                    className="w-full pl-12 pr-4 py-4 bg-gray-50 border-none rounded-2xl focus:ring-2 focus:ring-yellow-500 font-black text-lg"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-black text-gray-400 uppercase tracking-widest mb-1.5">Lý do tặng</label>
                <textarea
                  required
                  placeholder="Ví dụ: Tri ân khách hàng, hoàn tiền..."
                  value={coinReason}
                  onChange={(e) => setCoinReason(e.target.value)}
                  className="w-full p-4 bg-gray-50 border-none rounded-2xl focus:ring-2 focus:ring-yellow-500 font-medium h-24 resize-none"
                />
              </div>
              <div className="pt-2 flex gap-3">
                <button
                  type="button"
                  onClick={() => setIsSendingCoins(false)}
                  className="flex-1 p-4 bg-gray-100 text-gray-600 font-bold rounded-2xl hover:bg-gray-200 transition-colors"
                >
                  Hủy
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="flex-[2] p-4 bg-yellow-500 text-white font-black rounded-2xl shadow-xl shadow-yellow-100 hover:bg-yellow-600 transition-all active:scale-95 disabled:opacity-50 disabled:bg-gray-400"
                >
                  {isSubmitting ? 'ĐANG GỬI...' : 'Xác nhận tặng ngay'}
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}

      {/* User Voucher Management Modal */}
      {isManagingVouchers && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50 backdrop-blur-sm">
          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="bg-white rounded-[40px] w-full max-w-4xl overflow-hidden shadow-2xl"
          >
            <div className="p-8 border-b flex items-center justify-between bg-blue-50/30">
              <div className="flex items-center gap-5">
                <div className="w-14 h-14 bg-white rounded-2xl flex items-center justify-center shadow-sm">
                  <Ticket className="text-blue-600" size={32} /> 
                </div>
                <div>
                  <h3 className="font-black text-2xl text-gray-900 tracking-tight">Quản lý Voucher Người dùng</h3>
                  <p className="text-sm text-blue-600 font-bold opacity-70">Chỉnh sửa giới hạn sử dụng các voucher đã cấp</p>
                </div>
              </div>
              <button 
                onClick={() => setIsManagingVouchers(false)} 
                className="w-12 h-12 bg-white hover:bg-red-50 hover:text-red-500 rounded-full transition-all flex items-center justify-center text-gray-400 shadow-sm"
              >
                <X size={24} />
              </button>
            </div>

            <form onSubmit={handleUpdateUserVouchers} className="p-8">
              <div className="max-h-[60vh] overflow-y-auto pr-2 space-y-4 no-scrollbar">
                {managingUserVouchers.length === 0 ? (
                  <div className="text-center py-12 text-gray-400">
                    <Ticket size={48} className="mx-auto mb-4 opacity-20" />
                    <p className="font-bold">Người dùng này chưa có voucher nào</p>
                  </div>
                ) : (
                  managingUserVouchers.map((v, index) => (
                    <div key={v.id} className="p-6 bg-gray-50 rounded-3xl border border-gray-100 group hover:border-blue-200 transition-all">
                      <div className="flex items-start justify-between gap-6">
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-1">
                            {v.restaurantId ? <Store size={14} className="text-orange-500" /> : <ShoppingBag size={14} className="text-purple-500" />}
                            <span className="text-[10px] font-black uppercase tracking-widest text-gray-400">
                              {v.restaurantId ? `Từ nhà hàng: ${v.restaurantName}` : 'Voucher Toàn sàn'}
                            </span>
                          </div>
                          <h4 className="font-black text-lg text-gray-900">{v.title}</h4>
                          <p className="text-xs text-gray-500 font-medium mb-4">{v.description}</p>
                          
                          <div className="grid grid-cols-2 gap-6">
                            <div>
                              <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1.5">Số lần đã dùng</label>
                              <input
                                type="number"
                                value={v.usageCount || 0}
                                onChange={(e) => {
                                  const newVal = Number(e.target.value);
                                  const updated = [...managingUserVouchers];
                                  updated[index] = { 
                                    ...v, 
                                    usageCount: newVal,
                                    isUsed: newVal >= (v.maxUsage || 1)
                                  };
                                  setManagingUserVouchers(updated);
                                }}
                                className="w-full p-3 bg-white border border-gray-100 rounded-xl focus:ring-2 focus:ring-blue-500 font-bold"
                              />
                            </div>
                            <div>
                              <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1.5">Giới hạn tối đa</label>
                              <input
                                type="number"
                                min="1"
                                value={v.maxUsage || 1}
                                onChange={(e) => {
                                  const newVal = Number(e.target.value);
                                  const updated = [...managingUserVouchers];
                                  updated[index] = { 
                                    ...v, 
                                    maxUsage: newVal,
                                    isUsed: (v.usageCount || 0) >= newVal
                                  };
                                  setManagingUserVouchers(updated);
                                }}
                                className="w-full p-3 bg-white border border-gray-100 rounded-xl focus:ring-2 focus:ring-blue-500 font-bold"
                              />
                            </div>
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => {
                            if (window.confirm('Xóa voucher này của người dùng?')) {
                              setManagingUserVouchers(managingUserVouchers.filter((_, i) => i !== index));
                            }
                          }}
                          className="p-3 text-gray-300 hover:text-red-500 hover:bg-red-50 rounded-xl transition-all"
                        >
                          <Trash2 size={20} />
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>

              <div className="pt-8 flex gap-4">
                <button
                  type="button"
                  onClick={() => setIsManagingVouchers(false)}
                  className="flex-1 py-5 bg-gray-50 text-gray-400 rounded-2xl font-black text-xs hover:bg-gray-100 transition-all"
                >
                  HỦY BỎ
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting || (managingUserVouchers.length === 0 && (users.find(u => (u as any).id === managingUserId)?.vouchers || []).length === 0)}
                  className="flex-[2] py-5 bg-blue-600 text-white rounded-2xl font-black text-xs shadow-2xl shadow-blue-100 hover:bg-blue-700 transition-all uppercase tracking-[0.2em] active:scale-95 disabled:opacity-50"
                >
                  {isSubmitting ? 'ĐANG LƯU...' : 'LƯU THAY ĐỔI'}
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}

      {/* Voucher Send Modal */}
      {isSendingVoucher && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50 backdrop-blur-sm">
          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="bg-white rounded-[40px] w-full max-w-5xl overflow-hidden shadow-2xl"
          >
            {/* Horizontal Header */}
            <div className="p-8 border-b flex items-center justify-between bg-purple-50/30">
              <div className="flex items-center gap-5">
                <div className="w-14 h-14 bg-white rounded-2xl flex items-center justify-center shadow-sm">
                  <Gift className="text-purple-600" size={32} /> 
                </div>
                <div>
                  <h3 className="font-black text-2xl text-gray-900 tracking-tight">
                    {voucherTarget === 'all' ? 'Chiến dịch Voucher Toàn sàn' : 'Tặng Voucher Tri ân'}
                  </h3>
                  <p className="text-sm text-purple-600 font-bold opacity-70">Cấu hình ưu đãi và gửi ngay tới người dùng</p>
                </div>
              </div>
              <button 
                onClick={() => setIsSendingVoucher(false)} 
                className="w-12 h-12 bg-white hover:bg-red-50 hover:text-red-500 rounded-full transition-all flex items-center justify-center text-gray-400 shadow-sm"
              >
                <X size={24} />
              </button>
            </div>

            <form onSubmit={handleSendVoucher} className="p-8">
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-x-12 gap-y-8">
                {/* Left Column: Basic Info & Scope */}
                <div className="space-y-6">
                  <div className="border-b border-gray-100 pb-2">
                    <h4 className="text-xs font-black text-purple-500 uppercase tracking-[0.2em] mb-1">1. Thông tin cơ bản</h4>
                  </div>
                  
                  <div className="flex items-center gap-4">
                    <label className="w-32 flex-shrink-0 text-[11px] font-black text-gray-400 uppercase tracking-widest">Tên voucher</label>
                    <input
                      type="text"
                      required
                      placeholder="Ví dụ: Tri ân khách hàng thân thiết"
                      value={voucherData.title}
                      onChange={(e) => setVoucherData(prev => ({ ...prev, title: e.target.value }))}
                      className="flex-1 p-4 bg-gray-50 border-2 border-transparent focus:border-purple-500 rounded-2xl focus:ring-0 transition-all font-bold"
                    />
                  </div>

                  <div className="flex items-start gap-4">
                    <label className="w-32 flex-shrink-0 text-[11px] font-black text-gray-400 uppercase tracking-widest mt-4">Mô tả</label>
                    <textarea
                      required
                      placeholder="Mô tả ưu đãi..."
                      value={voucherData.description}
                      onChange={(e) => setVoucherData(prev => ({ ...prev, description: e.target.value }))}
                      className="flex-1 p-4 bg-gray-50 border-2 border-transparent focus:border-purple-500 rounded-2xl focus:ring-0 transition-all font-medium h-24 resize-none"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-black text-gray-400 uppercase tracking-widest mb-4">Phạm vi hiệu lực</label>
                    <div className="grid grid-cols-2 gap-4">
                      <button
                        type="button"
                        onClick={() => setVoucherData(prev => ({ ...prev, restaurantId: undefined, restaurantName: undefined }))}
                        className={`p-4 rounded-2xl border-2 transition-all flex items-center justify-center gap-3 ${
                          !voucherData.restaurantId 
                            ? 'border-[#FF5722] bg-orange-50 text-[#FF5722] shadow-lg shadow-orange-100' 
                            : 'border-gray-50 bg-gray-50 text-gray-400'
                        }`}
                      >
                        <ShoppingBag size={20} />
                        <span className="text-xs font-black uppercase">Toàn Sàn</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          const firstRes = restaurants[0];
                          setVoucherData(prev => ({ ...prev, restaurantId: firstRes?.id, restaurantName: firstRes?.name }));
                        }}
                        className={`p-4 rounded-2xl border-2 transition-all flex items-center justify-center gap-3 ${
                          voucherData.restaurantId 
                            ? 'border-blue-500 bg-blue-50 text-blue-500 shadow-lg shadow-blue-100' 
                            : 'border-gray-50 bg-gray-50 text-gray-400'
                        }`}
                      >
                        <Store size={20} />
                        <span className="text-xs font-black uppercase">Nhà hàng</span>
                      </button>
                    </div>

                    <AnimatePresence>
                      {voucherData.restaurantId && (
                        <motion.div
                          initial={{ opacity: 0, scale: 0.95 }}
                          animate={{ opacity: 1, scale: 1 }}
                          exit={{ opacity: 0, scale: 0.95 }}
                          className="mt-4 p-4 bg-blue-50/30 rounded-2xl border border-blue-100"
                        >
                          <label className="block text-[10px] font-black text-blue-400 uppercase tracking-widest mb-2">Chọn nhà hàng chỉ định</label>
                          <select
                            value={voucherData.restaurantId || ''}
                            onChange={(e) => {
                              const resId = e.target.value;
                              const res = restaurants.find(r => r.id === resId);
                              setVoucherData(prev => ({ ...prev, restaurantId: resId, restaurantName: res ? res.name : undefined }));
                            }}
                            className="w-full p-3 bg-white border-2 border-transparent focus:border-blue-500 rounded-xl focus:ring-0 transition-all font-bold text-blue-600"
                          >
                            {restaurants.map(r => (
                              <option key={r.id} value={r.id}>{r.name}</option>
                            ))}
                          </select>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                </div>

                {/* Right Column: Values & Actions */}
                <div className="space-y-6">
                  <div className="border-b border-gray-100 pb-2">
                    <h4 className="text-xs font-black text-purple-500 uppercase tracking-[0.2em] mb-1">2. Giá trị & Điều kiện</h4>
                  </div>

                  <div className="flex items-center gap-4">
                    <label className="w-32 flex-shrink-0 text-[11px] font-black text-gray-400 uppercase tracking-widest">Giá trị giảm</label>
                    <div className="flex-1 flex gap-2">
                      <input
                        type="number"
                        required
                        value={voucherData.discountValue}
                        onChange={(e) => setVoucherData(prev => ({ ...prev, discountValue: Number(e.target.value) }))}
                        className="flex-1 p-4 bg-gray-50 border-2 border-transparent focus:border-purple-500 rounded-2xl focus:ring-0 transition-all font-black"
                      />
                      <select
                        value={voucherData.discountType}
                        onChange={(e) => setVoucherData(prev => ({ ...prev, discountType: e.target.value as 'fixed' | 'percentage' }))}
                        className="w-24 p-4 bg-gray-50 border-2 border-transparent focus:border-purple-500 rounded-2xl focus:ring-0 transition-all font-bold"
                      >
                        <option value="fixed">VNĐ</option>
                        <option value="percentage">%</option>
                      </select>
                    </div>
                  </div>

                  <div className="flex items-center gap-4">
                    <label className="w-32 flex-shrink-0 text-[11px] font-black text-gray-400 uppercase tracking-widest">Đơn từ</label>
                    <input
                      type="number"
                      required
                      value={voucherData.minOrder}
                      onChange={(e) => setVoucherData(prev => ({ ...prev, minOrder: Number(e.target.value) }))}
                      className="flex-1 p-4 bg-gray-50 border-2 border-transparent focus:border-purple-500 rounded-2xl focus:ring-0 transition-all font-black"
                    />
                  </div>

                  <div className="flex items-center gap-4">
                    <label className="w-32 flex-shrink-0 text-[11px] font-black text-gray-400 uppercase tracking-widest">Hết hạn</label>
                    <input
                      type="date"
                      required
                      value={voucherData.expiryDate}
                      onChange={(e) => setVoucherData(prev => ({ ...prev, expiryDate: e.target.value }))}
                      className="flex-1 p-4 bg-gray-50 border-2 border-transparent focus:border-purple-500 rounded-2xl focus:ring-0 transition-all font-bold h-[60px]"
                    />
                  </div>

                  <div className="flex items-center gap-4">
                    <label className="w-32 flex-shrink-0 text-[11px] font-black text-gray-400 uppercase tracking-widest">Phân loại</label>
                    <div className="flex-1 flex gap-3">
                      <button
                        type="button"
                        onClick={() => setVoucherData(prev => ({ ...prev, type: 'food' }))}
                        className={`flex-1 py-3 rounded-2xl text-[10px] font-black uppercase tracking-widest transition-all flex items-center justify-center gap-2 ${
                          voucherData.type === 'food' ? 'bg-purple-600 text-white' : 'bg-gray-100 text-gray-400'
                        }`}
                      >
                        <Utensils size={14} /> Đồ ăn
                      </button>
                      <button
                        type="button"
                        onClick={() => setVoucherData(prev => ({ ...prev, type: 'shipping' }))}
                        className={`flex-1 py-3 rounded-2xl text-[10px] font-black uppercase tracking-widest transition-all flex items-center justify-center gap-2 ${
                          voucherData.type === 'shipping' ? 'bg-purple-600 text-white' : 'bg-gray-100 text-gray-400'
                        }`}
                      >
                        <Truck size={14} /> Vận chuyển
                      </button>
                    </div>
                  </div>

                  <div className="flex items-center gap-4">
                    <label className="w-32 flex-shrink-0 text-[11px] font-black text-gray-400 uppercase tracking-widest">Số lượt dùng</label>
                    <input
                      type="number"
                      required
                      min="1"
                      value={voucherData.maxUsage}
                      onChange={(e) => setVoucherData(prev => ({ ...prev, maxUsage: Number(e.target.value) }))}
                      className="flex-1 p-4 bg-gray-50 border-2 border-transparent focus:border-purple-500 rounded-2xl focus:ring-0 transition-all font-black text-purple-600"
                    />
                  </div>

                  {/* Submit Actions */}
                  <div className="pt-8 flex gap-4">
                    <button
                      type="button"
                      onClick={() => setIsSendingVoucher(false)}
                      className="flex-1 py-5 bg-gray-50 text-gray-400 rounded-2xl font-black text-xs hover:bg-gray-100 transition-all"
                    >
                      HỦY BỎ
                    </button>
                    <button
                      type="submit"
                      disabled={isSubmitting}
                      className="flex-[2] py-5 bg-purple-600 text-white rounded-2xl font-black text-xs shadow-2xl shadow-purple-100 hover:bg-purple-700 transition-all uppercase tracking-[0.2em] active:scale-95 disabled:opacity-50 disabled:bg-gray-400"
                    >
                      {isSubmitting ? 'ĐANG GỬI...' : 'XÁC NHẬN GỬI'}
                    </button>
                  </div>
                </div>
              </div>
            </form>
          </motion.div>
        </div>
      )}

      {/* Restaurant Edit Modal */}
      {isEditingRestaurant && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50 backdrop-blur-sm">
          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="bg-white rounded-[32px] w-full max-w-lg overflow-hidden shadow-2xl"
          >
            <div className="p-6 border-b flex items-center justify-between bg-orange-50/50">
              <h3 className="font-black text-xl text-gray-900 flex items-center gap-2">
                <Settings className="text-orange-500" /> 
                Cài đặt nhà hàng
              </h3>
              <button onClick={() => setIsEditingRestaurant(false)} className="p-2 hover:bg-white rounded-full transition-colors shadow-sm">
                <X className="w-5 h-5 text-gray-400" />
              </button>
            </div>
            <form onSubmit={handleSaveRestaurant} className="p-6 space-y-4 max-h-[80vh] overflow-y-auto custom-scrollbar">
              <div className="grid grid-cols-2 gap-4">
                <div className="col-span-2">
                  <label className="block text-xs font-black text-gray-400 uppercase tracking-widest mb-1.5">Tên nhà hàng</label>
                  <input
                    type="text"
                    required
                    value={editingRestaurant?.name || ''}
                    onChange={(e) => setEditingRestaurant(prev => ({ ...prev, name: e.target.value }))}
                    className="w-full p-3 bg-gray-50 border-none rounded-2xl focus:ring-2 focus:ring-orange-500 font-medium"
                  />
                </div>
                <div className="col-span-2">
                  <label className="block text-xs font-black text-gray-400 uppercase tracking-widest mb-1.5">Địa chỉ</label>
                  <input
                    type="text"
                    required
                    value={editingRestaurant?.address || ''}
                    onChange={(e) => setEditingRestaurant(prev => ({ ...prev, address: e.target.value }))}
                    className="w-full p-3 bg-gray-50 border-none rounded-2xl focus:ring-2 focus:ring-orange-500 font-medium"
                  />
                </div>
                <div>
                  <label className="block text-xs font-black text-gray-400 uppercase tracking-widest mb-1.5">Thời gian mở cửa</label>
                  <input
                    type="text"
                    placeholder="VD: 07:00 - 22:00"
                    required
                    value={editingRestaurant?.openingHours || ''}
                    onChange={(e) => setEditingRestaurant(prev => ({ ...prev, openingHours: e.target.value }))}
                    className="w-full p-3 bg-gray-50 border-none rounded-2xl focus:ring-2 focus:ring-orange-500 font-medium"
                  />
                </div>
                <div>
                  <label className="block text-xs font-black text-gray-400 uppercase tracking-widest mb-1.5">Thời gian giao (phút)</label>
                  <input
                    type="text"
                    placeholder="VD: 15-25"
                    required
                    value={editingRestaurant?.deliveryTime || ''}
                    onChange={(e) => setEditingRestaurant(prev => ({ ...prev, deliveryTime: e.target.value }))}
                    className="w-full p-3 bg-gray-50 border-none rounded-2xl focus:ring-2 focus:ring-orange-500 font-medium"
                  />
                </div>
                <div className="col-span-2">
                  <label className="block text-xs font-black text-gray-400 uppercase tracking-widest mb-1.5">Ảnh bìa (URL)</label>
                  <input
                    type="text"
                    required
                    value={editingRestaurant?.image || ''}
                    onChange={(e) => setEditingRestaurant(prev => ({ ...prev, image: e.target.value }))}
                    className="w-full p-3 bg-gray-50 border-none rounded-2xl focus:ring-2 focus:ring-orange-500 font-medium"
                  />
                </div>
              </div>
              
              <div className="flex gap-3 pt-4 sticky bottom-0 bg-white">
                <button
                  type="button"
                  onClick={() => setIsEditingRestaurant(false)}
                  className="flex-1 py-4 bg-gray-100 text-gray-500 rounded-2xl font-black text-sm hover:bg-gray-200 transition-all uppercase tracking-widest"
                >
                  Hủy
                </button>
                <button
                  type="submit"
                  className="flex-1 py-4 bg-orange-500 text-white rounded-2xl font-black text-sm shadow-xl shadow-orange-100 hover:bg-orange-600 transition-all uppercase tracking-widest active:scale-95"
                >
                  Lưu thay đổi
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}

      {/* Food Edit Modal */}
      {isEditingFood && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="bg-white rounded-2xl w-full max-w-md overflow-hidden"
          >
            <div className="p-4 border-b flex items-center justify-between">
              <h3 className="font-bold text-lg">{editingFood?.id ? 'Sửa món ăn' : 'Thêm món ăn mới'}</h3>
              <button onClick={() => setIsEditingFood(false)} className="p-2 hover:bg-gray-100 rounded-full">
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleSaveFood} className="p-4 space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Tên món</label>
                <input
                  type="text"
                  required
                  value={editingFood?.name || ''}
                  onChange={(e) => setEditingFood(prev => ({ ...prev, name: e.target.value }))}
                  className="w-full p-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Giá (VNĐ)</label>
                <input
                  type="number"
                  required
                  value={editingFood?.price || ''}
                  onChange={(e) => setEditingFood(prev => ({ ...prev, price: Number(e.target.value) }))}
                  className="w-full p-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500"
                />
              </div>
              <div className="flex items-center gap-4 p-3 bg-orange-50 rounded-xl border border-orange-100">
                <div className="flex-grow">
                  <label className="block text-sm font-bold text-orange-900 mb-1">Giá khuyến mãi (VNĐ)</label>
                  <input
                    type="number"
                    value={editingFood?.promoPrice || ''}
                    placeholder="Để trống nếu không KM"
                    onChange={(e) => setEditingFood(prev => ({ ...prev, promoPrice: e.target.value ? Number(e.target.value) : undefined }))}
                    className="w-full p-2 border border-orange-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500 bg-white"
                  />
                </div>
                <div className="flex flex-col items-center gap-1 min-w-[64px]">
                  <span className="text-[10px] font-bold text-orange-600 uppercase">Bật KM</span>
                  <button
                    type="button"
                    onClick={() => setEditingFood(prev => ({ ...prev, isPromoActive: !prev?.isPromoActive }))}
                    className={`w-10 h-5 rounded-full relative transition-colors ${editingFood?.isPromoActive ? 'bg-orange-500' : 'bg-gray-300'}`}
                  >
                    <motion.div 
                      animate={{ x: editingFood?.isPromoActive ? 20 : 2 }}
                      className="absolute top-1 w-3 h-3 bg-white rounded-full shadow-sm"
                    />
                  </button>
                </div>
              </div>
              <div className="p-3 bg-[#FF5722]/5 rounded-xl border border-orange-100 space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Zap className="w-4 h-4 text-[#FF5722]" />
                    <span className="text-sm font-bold text-[#FF5722] uppercase tracking-wider">Cài đặt Flash Sale</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setEditingFood(prev => ({ ...prev, isFlashSale: !prev?.isFlashSale }))}
                    className={`w-10 h-5 rounded-full relative transition-colors ${editingFood?.isFlashSale ? 'bg-[#FF5722]' : 'bg-gray-300'}`}
                  >
                    <motion.div 
                      animate={{ x: editingFood?.isFlashSale ? 20 : 2 }}
                      className="absolute top-1 w-3 h-3 bg-white rounded-full shadow-sm"
                    />
                  </button>
                </div>

                {editingFood?.isFlashSale && (
                  <div className="grid grid-cols-2 gap-3 animate-in fade-in slide-in-from-top-2">
                    <div className="col-span-2">
                      <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1">Giá Flash Sale (VNĐ)</label>
                      <input
                        type="number"
                        required
                        value={editingFood?.flashSalePrice || ''}
                        onChange={(e) => setEditingFood(prev => ({ ...prev, flashSalePrice: Number(e.target.value) }))}
                        className="w-full p-2 border border-orange-200 rounded-lg focus:ring-2 focus:ring-[#FF5722] bg-white text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1">Số lượng sale</label>
                      <input
                        type="number"
                        required
                        value={editingFood?.flashSaleTotalCount || ''}
                        onChange={(e) => setEditingFood(prev => ({ ...prev, flashSaleTotalCount: Number(e.target.value) }))}
                        className="w-full p-2 border border-orange-200 rounded-lg focus:ring-2 focus:ring-[#FF5722] bg-white text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1">Đã bán (ảo)</label>
                      <input
                        type="number"
                        value={editingFood?.flashSaleSoldCount || 0}
                        onChange={(e) => setEditingFood(prev => ({ ...prev, flashSaleSoldCount: Number(e.target.value) }))}
                        className="w-full p-2 border border-orange-200 rounded-lg focus:ring-2 focus:ring-[#FF5722] bg-white text-sm"
                      />
                    </div>
                  </div>
                )}
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Mô tả</label>
                <textarea
                  value={editingFood?.description || ''}
                  onChange={(e) => setEditingFood(prev => ({ ...prev, description: e.target.value }))}
                  className="w-full p-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500 h-24"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Link hình ảnh</label>
                <input
                  type="text"
                  required
                  value={editingFood?.image || ''}
                  onChange={(e) => setEditingFood(prev => ({ ...prev, image: e.target.value }))}
                  className="w-full p-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500"
                />
              </div>
              <div className="flex gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setIsEditingFood(false)}
                  className="flex-grow py-3 border border-gray-200 rounded-xl font-medium hover:bg-gray-50 transition-colors"
                >
                  Hủy
                </button>
                <button
                  type="submit"
                  className="flex-grow py-3 bg-orange-500 text-white rounded-xl font-medium hover:bg-orange-600 transition-colors flex items-center justify-center gap-2"
                >
                  <Save className="w-4 h-4" /> Lưu lại
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}

      {/* Order Cancel Modal */}
      {cancellingOrderId && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50 backdrop-blur-sm">
          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="bg-white rounded-[32px] w-full max-w-md overflow-hidden shadow-2xl"
          >
            <div className="p-6 border-b flex items-center justify-between">
              <h3 className="font-black text-xl text-gray-900 flex items-center gap-2">
                <XCircle className="text-red-500" /> Lý do hủy đơn hàng
              </h3>
              <button onClick={() => setCancellingOrderId(null)} className="p-2 hover:bg-gray-50 rounded-full transition-colors">
                <X className="w-5 h-5 text-gray-400" />
              </button>
            </div>
            <form onSubmit={handleCancelOrder} className="p-6 space-y-4">
              <div>
                <p className="text-sm text-gray-500 mb-4 font-bold">
                  Vui lòng cung cấp lý do hủy đơn hàng #{cancellingOrderId}. Thông tin này sẽ được gửi đến khách hàng.
                </p>
                <label className="block text-xs font-black text-gray-400 uppercase tracking-widest mb-1.5">Lý do hủy</label>
                <textarea
                  required
                  placeholder="Ví dụ: Nhà hàng đang bảo trì, hết nguyên liệu, v.v."
                  value={cancelReason}
                  onChange={(e) => setCancelReason(e.target.value)}
                  className="w-full p-3 bg-gray-50 border-none rounded-2xl focus:ring-2 focus:ring-red-500 font-medium h-32 resize-none"
                />
              </div>
              
              <div className="flex gap-3 pt-4">
                <button
                  type="button"
                  onClick={() => setCancellingOrderId(null)}
                  className="flex-1 py-4 bg-gray-100 text-gray-500 rounded-2xl font-black text-sm hover:bg-gray-200 transition-all uppercase tracking-widest"
                >
                  Bỏ qua
                </button>
                <button
                  type="submit"
                  className="flex-1 py-4 bg-red-600 text-white rounded-2xl font-black text-sm shadow-xl shadow-red-100 hover:bg-red-700 transition-all uppercase tracking-widest active:scale-95"
                >
                  Xác nhận hủy
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}
    </div>
  );
};

export default AdminDashboard;
