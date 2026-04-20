import React from 'react';
import { Link } from 'react-router-dom';
import { Facebook, Instagram, Twitter, Youtube, Mail, Phone, MapPin, ShoppingBag } from 'lucide-react';

const Footer = () => {
  const currentYear = new Date().getFullYear();

  const footerSections = [
    {
      title: 'Về ShopeeFake',
      links: [
        { name: 'Giới thiệu', path: '#' },
        { name: 'Tuyển dụng', path: '#' },
        { name: 'Chính sách bảo mật', path: '#' },
        { name: 'Điều khoản dịch vụ', path: '#' },
        { name: 'Liên hệ', path: '#' },
      ],
    },
    {
      title: 'Hợp tác',
      links: [
        { name: 'Đăng ký nhà hàng', path: '#' },
        { name: 'Đăng ký tài xế', path: '#' },
        { name: 'Trung tâm hỗ trợ', path: '#' },
        { name: 'ShopeeFake Blog', path: '#' },
      ],
    },
    {
      title: 'Tải ứng dụng',
      links: [
        { name: 'iOS App Store', path: '#' },
        { name: 'Google Play Store', path: '#' },
        { name: 'AppGallery', path: '#' },
      ],
    },
  ];

  return (
    <footer className="bg-white border-t border-gray-100 pt-16 pb-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12 mb-16">
          {/* Brand Section */}
          <div className="space-y-6">
            <Link to="/home" className="flex items-center gap-2">
              <div className="w-10 h-10 bg-[#FF5722] rounded-xl flex items-center justify-center shadow-lg shadow-orange-200">
                <ShoppingBag className="text-white" size={24} />
              </div>
              <span className="text-2xl font-black tracking-tighter text-gray-900">
                Shopee<span className="text-[#FF5722]">Fake</span>
              </span>
            </Link>
            <p className="text-gray-500 text-sm leading-relaxed">
              Dịch vụ giao đồ ăn nhanh chóng, tiện lợi và uy tín hàng đầu Việt Nam. Khám phá hàng ngàn món ngon mỗi ngày.
            </p>
            <div className="flex items-center gap-4">
              <a href="#" className="w-10 h-10 bg-gray-50 rounded-full flex items-center justify-center text-gray-400 hover:bg-[#FF5722] hover:text-white transition-all">
                <Facebook size={20} />
              </a>
              <a href="#" className="w-10 h-10 bg-gray-50 rounded-full flex items-center justify-center text-gray-400 hover:bg-[#FF5722] hover:text-white transition-all">
                <Instagram size={20} />
              </a>
              <a href="#" className="w-10 h-10 bg-gray-50 rounded-full flex items-center justify-center text-gray-400 hover:bg-[#FF5722] hover:text-white transition-all">
                <Twitter size={20} />
              </a>
              <a href="#" className="w-10 h-10 bg-gray-50 rounded-full flex items-center justify-center text-gray-400 hover:bg-[#FF5722] hover:text-white transition-all">
                <Youtube size={20} />
              </a>
            </div>
          </div>

          {/* Navigation Sections */}
          {footerSections.map((section) => (
            <div key={section.title}>
              <h3 className="text-gray-900 font-bold mb-6">{section.title}</h3>
              <ul className="space-y-4">
                {section.links.map((link) => (
                  <li key={link.name}>
                    <a href={link.path} className="text-gray-500 text-sm hover:text-[#FF5722] transition-colors">
                      {link.name}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        {/* Contact Info */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 py-8 border-t border-gray-100 mb-8">
          <div className="flex items-center gap-4 text-gray-600">
            <div className="w-10 h-10 bg-orange-50 rounded-full flex items-center justify-center text-[#FF5722]">
              <Phone size={20} />
            </div>
            <div>
              <p className="text-xs text-gray-400 uppercase font-bold tracking-wider">Hotline</p>
              <p className="text-sm font-bold">1900 1234</p>
            </div>
          </div>
          <div className="flex items-center gap-4 text-gray-600">
            <div className="w-10 h-10 bg-orange-50 rounded-full flex items-center justify-center text-[#FF5722]">
              <Mail size={20} />
            </div>
            <div>
              <p className="text-xs text-gray-400 uppercase font-bold tracking-wider">Email</p>
              <p className="text-sm font-bold">support@shopeefake.vn</p>
            </div>
          </div>
          <div className="flex items-center gap-4 text-gray-600">
            <div className="w-10 h-10 bg-orange-50 rounded-full flex items-center justify-center text-[#FF5722]">
              <MapPin size={20} />
            </div>
            <div>
              <p className="text-xs text-gray-400 uppercase font-bold tracking-wider">Địa chỉ</p>
              <p className="text-sm font-bold">Quận 1, TP. Hồ Chí Minh</p>
            </div>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="pt-8 border-t border-gray-100 flex flex-col md:flex-row justify-between items-center gap-4">
          <p className="text-gray-400 text-xs">
            © {currentYear} ShopeeFake. Tất cả quyền được bảo lưu.
          </p>
          <div className="flex items-center gap-6">
            <a href="#" className="text-gray-400 text-xs hover:text-gray-600">Chính sách bảo mật</a>
            <a href="#" className="text-gray-400 text-xs hover:text-gray-600">Điều khoản sử dụng</a>
            <a href="#" className="text-gray-400 text-xs hover:text-gray-600">Quy chế hoạt động</a>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
