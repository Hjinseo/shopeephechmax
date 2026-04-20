import { Gift, Package, Info } from 'lucide-react';

export const NOTIFICATIONS = [
  {
    id: '1',
    icon: Gift,
    title: 'Voucher 50% sắp hết hạn!',
    description: 'Đừng bỏ lỡ cơ hội giảm giá 50% cho đơn hàng tiếp theo. Áp dụng cho mọi quán ăn.',
    time: '10 phút trước',
    type: 'promo' as const
  },
  {
    id: '2',
    icon: Package,
    title: 'Đơn hàng đã hoàn tất',
    description: 'Đơn hàng từ "Phở Hùng" đã được giao thành công. Chúc bạn ngon miệng!',
    time: '1 giờ trước',
    type: 'order' as const
  },
  {
    id: '3',
    icon: Info,
    title: 'Cập nhật tính năng mới',
    description: 'Chúng tôi vừa cập nhật giao diện mới giúp bạn tìm kiếm quán ăn nhanh hơn. Khám phá ngay!',
    time: 'Hôm qua',
    type: 'info' as const
  },
  {
    id: '4',
    icon: Gift,
    title: 'Quà tặng cho bạn mới',
    description: 'Nhập mã BANMOI để nhận ngay 30k cho đơn hàng đầu tiên. Chào mừng bạn đến với ứng dụng!',
    time: '2 ngày trước',
    type: 'promo' as const
  }
];
