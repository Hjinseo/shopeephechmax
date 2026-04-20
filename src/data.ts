import { Restaurant, Category } from './types';

export const CATEGORIES: Category[] = [
  { id: '1', name: 'Pizza', icon: '🍕' },
  { id: '2', name: 'Burger', icon: '🍔' },
  { id: '3', name: 'Trà sữa', icon: '🧋' },
  { id: '4', name: 'Cơm', icon: '🍚' },
  { id: '5', name: 'Fast Food', icon: '🍟' },
  { id: '6', name: 'Bún/Phở', icon: '🍜' },
  { id: '7', name: 'Gà rán', icon: '🍗' },
  { id: '8', name: 'Ăn vặt', icon: '🍿' },
  { id: '9', name: 'Sinh tố', icon: '🥤' },
  { id: '10', name: 'Nước ép', icon: '🍹' },
];

export const RESTAURANTS: Restaurant[] = [
  {
    id: 'res-1',
    name: 'Pizza 4P\'s - Bến Thành',
    image: 'https://images.unsplash.com/photo-1513104890138-7c749659a591?auto=format&fit=crop&w=800&q=80',
    rating: 4.8,
    reviewCount: 1250,
    distance: '1.2 km',
    deliveryTime: '25-30 min',
    categories: ['Pizza', 'Italian'],
    address: '8 Thủ Khoa Huân, Phường Bến Thành, Quận 1, TP. HCM',
    openingHours: '10:00 - 23:00',
    status: 'OPEN',
    orderAcceptanceMode: 'AUTO',
    menu: [
      { id: 'f1', name: 'Margherita Pizza', price: 150000, image: 'https://images.unsplash.com/photo-1574071318508-1cdbad80ad38?auto=format&fit=crop&w=400&q=80', description: 'Classic tomato and mozzarella with fresh basil and olive oil.', categoryId: '1' },
      { id: 'f2', name: 'Burrata Pizza', price: 250000, image: 'https://images.unsplash.com/photo-1541745537411-b8046dc6d66c?auto=format&fit=crop&w=400&q=80', description: 'Fresh burrata cheese on top of our signature tomato sauce base.', categoryId: '1' },
      { id: 'f11', name: 'Pepperoni Pizza', price: 180000, image: 'https://images.unsplash.com/photo-1628840042765-356cda07504e?auto=format&fit=crop&w=400&q=80', description: 'Double pepperoni with extra mozzarella cheese.', categoryId: '1', isFlashSale: true, flashSalePrice: 129000, flashSaleSoldCount: 28, flashSaleTotalCount: 50 },
      { id: 'f12', name: 'Seafood Pizza', price: 220000, image: 'https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?auto=format&fit=crop&w=400&q=80', description: 'Fresh shrimp, squid, and clams with white sauce.', categoryId: '1' },
      { id: 'f23', name: 'Pizza 4 Cheese', price: 195000, image: 'https://images.unsplash.com/photo-1513104890138-7c749659a591?auto=format&fit=crop&w=400&q=80', description: 'A blend of mozzarella, parmesan, gorgonzola, and ricotta cheese.', categoryId: '1' },
      { id: 'f28', name: 'Pasta Carbonara', price: 165000, image: 'https://images.unsplash.com/photo-1612874742237-6526221588e3?auto=format&fit=crop&w=400&q=80', description: 'Creamy pasta with pancetta, egg yolk, and parmesan cheese.', categoryId: '1' },
    ],
    reviews: [
      { id: 'r1', userName: 'Nguyễn Văn A', userAvatar: 'https://picsum.photos/seed/user1/100/100', rating: 5, comment: 'Pizza rất ngon, phô mai tươi và đế bánh giòn.', createdAt: '2024-03-20T10:00:00Z', images: ['https://images.unsplash.com/photo-1513104890138-7c749659a591?auto=format&fit=crop&w=400&q=80'] },
      { id: 'r2', userName: 'Trần Thị B', userAvatar: 'https://picsum.photos/seed/user2/100/100', rating: 4, comment: 'Không gian đẹp, phục vụ nhiệt tình nhưng hơi đông vào cuối tuần.', createdAt: '2024-03-18T15:30:00Z' },
    ]
  },
  {
    id: 'res-2',
    name: 'The Coffee House',
    image: 'https://images.unsplash.com/photo-1509042239860-f550ce710b93?auto=format&fit=crop&w=800&q=80',
    rating: 4.5,
    reviewCount: 850,
    distance: '0.8 km',
    deliveryTime: '15-20 min',
    categories: ['Trà sữa', 'Coffee'],
    address: '141 Nguyễn Thái Học, Phường Cầu Ông Lãnh, Quận 1, TP. HCM',
    openingHours: '07:00 - 22:30',
    status: 'OPEN',
    orderAcceptanceMode: 'AUTO',
    menu: [
      { id: 'f3', name: 'Trà Đào Cam Sả', price: 55000, image: 'https://images.unsplash.com/photo-1556679343-c7306c1976bc?auto=format&fit=crop&w=400&q=80', description: 'Signature peach tea with fresh orange and lemongrass.', categoryId: '3', isFlashSale: true, flashSalePrice: 39000, flashSaleSoldCount: 82, flashSaleTotalCount: 150 },
      { id: 'f4', name: 'Cà Phê Sữa Đá', price: 35000, image: 'https://images.unsplash.com/photo-1461023058943-07fcbe16d735?auto=format&fit=crop&w=400&q=80', description: 'Traditional Vietnamese coffee with condensed milk and ice.', categoryId: '3' },
      { id: 'f13', name: 'Trà Sữa Trân Châu', price: 45000, image: 'https://images.unsplash.com/photo-1576092768241-dec231879fc3?auto=format&fit=crop&w=400&q=80', description: 'Classic milk tea with chewy black pearls.', categoryId: '3' },
      { id: 'f14', name: 'Matcha Latte', price: 60000, image: 'https://images.unsplash.com/photo-1515823662972-da6a2e4d3002?auto=format&fit=crop&w=400&q=80', description: 'Premium Japanese matcha with steamed milk.', categoryId: '3' },
      { id: 'f24', name: 'Trà Sữa Matcha', price: 50000, image: 'https://images.unsplash.com/photo-1594631252845-29fc4586c562?auto=format&fit=crop&w=400&q=80', description: 'Creamy milk tea with premium matcha powder and pearls.', categoryId: '3' },
      { id: 'f33', name: 'Trà Đen Váng Sữa', price: 48000, image: 'https://images.unsplash.com/photo-1576092768241-dec231879fc3?auto=format&fit=crop&w=400&q=80', description: 'Black tea topped with a thick layer of salty cream cheese.', categoryId: '3' },
      { id: 'f34', name: 'Hồng Trà Sữa', price: 42000, image: 'https://images.unsplash.com/photo-1576092768241-dec231879fc3?auto=format&fit=crop&w=400&q=80', description: 'Classic black milk tea with a rich and smooth taste.', categoryId: '3' },
      { id: 'f29', name: 'Bánh Mì Que Hải Phòng', price: 25000, image: 'https://images.unsplash.com/photo-1509722747041-619f382b83bc?auto=format&fit=crop&w=400&q=80', description: 'Crispy breadsticks with pate and chili sauce.', categoryId: '3' },
    ],
    reviews: [
      { id: 'r3', userName: 'Lê Văn C', userAvatar: 'https://picsum.photos/seed/user3/100/100', rating: 5, comment: 'Trà đào cam sả vẫn là chân ái, vị rất thanh.', createdAt: '2024-03-21T08:00:00Z' },
    ]
  },
  {
    id: 'res-3',
    name: 'Cơm Tấm Bụi Sài Gòn',
    image: 'https://images.unsplash.com/photo-1588633146137-0ce6203814b8?auto=format&fit=crop&w=800&q=80',
    rating: 4.6,
    reviewCount: 2100,
    distance: '2.5 km',
    deliveryTime: '20-25 min',
    categories: ['Cơm', 'Vietnamese'],
    address: '100 Thạch Thị Thanh, Phường Tân Định, Quận 1, TP. HCM',
    openingHours: '06:30 - 21:00',
    status: 'OPEN',
    orderAcceptanceMode: 'AUTO',
    menu: [
      { id: 'f5', name: 'Cơm Tấm Sườn Bì Chả', price: 65000, image: 'https://images.unsplash.com/photo-1567033132214-6b458992782d?auto=format&fit=crop&w=400&q=80', description: 'Broken rice with grilled pork chop, shredded pork skin, and egg meatloaf.', categoryId: '4' },
      { id: 'f6', name: 'Cơm Tấm Đùi Gà', price: 75000, image: 'https://images.unsplash.com/photo-1604908176997-125f25cc6f3d?auto=format&fit=crop&w=400&q=80', description: 'Broken rice with crispy fried chicken leg.', categoryId: '4' },
      { id: 'f15', name: 'Cơm Tấm Ba Chỉ Nướng', price: 70000, image: 'https://images.unsplash.com/photo-1567033132214-6b458992782d?auto=format&fit=crop&w=400&q=80', description: 'Broken rice with honey-glazed grilled pork belly.', categoryId: '4' },
      { id: 'f16', name: 'Cơm Tấm Chả Cá', price: 55000, image: 'https://images.unsplash.com/photo-1599487488170-d11ec9c172f0?auto=format&fit=crop&w=400&q=80', description: 'Broken rice with fried fish cake and sweet chili sauce.', categoryId: '4' },
      { id: 'f25', name: 'Cơm Gà Hải Nam', price: 80000, image: 'https://images.unsplash.com/photo-1598515214211-89d3c73ae83b?auto=format&fit=crop&w=400&q=80', description: 'Poached chicken with seasoned rice and ginger dipping sauce.', categoryId: '4' },
      { id: 'f30', name: 'Cơm Tấm Sườn Đặc Biệt', price: 85000, image: 'https://images.unsplash.com/photo-1567033132214-6b458992782d?auto=format&fit=crop&w=400&q=80', description: 'Special broken rice with extra toppings and grilled pork.', categoryId: '4', isFlashSale: true, flashSalePrice: 49000, flashSaleSoldCount: 120, flashSaleTotalCount: 200 },
    ],
    reviews: [
      { id: 'r4', userName: 'Phạm Văn D', userAvatar: 'https://picsum.photos/seed/user4/100/100', rating: 4, comment: 'Sườn nướng thơm, cơm dẻo, nước mắm ngon.', createdAt: '2024-03-19T12:00:00Z' },
    ]
  },
  {
    id: 'res-4',
    name: 'Burger King - Phạm Hồng Thái',
    image: 'https://images.unsplash.com/photo-1571091718767-18b5b1457add?auto=format&fit=crop&w=800&q=80',
    rating: 4.3,
    reviewCount: 450,
    distance: '1.5 km',
    deliveryTime: '20-30 min',
    categories: ['Burger', 'Fast Food'],
    address: '26-28 Phạm Hồng Thái, Phường Bến Thành, Quận 1, TP. HCM',
    openingHours: '09:00 - 22:00',
    status: 'OPEN',
    orderAcceptanceMode: 'AUTO',
    menu: [
      { id: 'f17', name: 'Whopper Burger', price: 95000, image: 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=400&q=80', description: 'Our signature flame-grilled beef patty with fresh toppings.', categoryId: '2', isFlashSale: true, flashSalePrice: 99000, flashSaleSoldCount: 45, flashSaleTotalCount: 100 },
      { id: 'f18', name: 'Cheese Burger', price: 65000, image: 'https://images.unsplash.com/photo-1550547660-d9450f859349?auto=format&fit=crop&w=400&q=80', description: 'Classic beef patty with melted cheese and pickles.', categoryId: '2' },
      { id: 'f19', name: 'Chicken Burger', price: 75000, image: 'https://images.unsplash.com/photo-1513185158878-8d8c182b01f1?auto=format&fit=crop&w=400&q=80', description: 'Crispy chicken fillet with lettuce and mayo.', categoryId: '2' },
      { id: 'f26', name: 'Double Cheese Burger', price: 115000, image: 'https://images.unsplash.com/photo-1594212699903-ec8a3eca50f5?auto=format&fit=crop&w=400&q=80', description: 'Two beef patties with double melted cheese and secret sauce.', categoryId: '2' },
      { id: 'f31', name: 'Onion Rings', price: 45000, image: 'https://images.unsplash.com/photo-1639024471283-03518883511d?auto=format&fit=crop&w=400&q=80', description: 'Crispy golden fried onion rings with dipping sauce.', categoryId: '5' },
    ],
    reviews: [
      { id: 'r5', userName: 'Hoàng Văn E', userAvatar: 'https://picsum.photos/seed/user5/100/100', rating: 4, comment: 'Burger ngon, phục vụ nhanh.', createdAt: '2024-03-22T11:00:00Z' },
    ]
  },
  {
    id: 'res-5',
    name: 'Phở Hùng - Nguyễn Trãi',
    image: 'https://images.unsplash.com/photo-1582878826629-29b7ad1cdc43?auto=format&fit=crop&w=800&q=80',
    rating: 4.7,
    reviewCount: 3200,
    distance: '3.0 km',
    deliveryTime: '25-35 min',
    categories: ['Bún/Phở', 'Vietnamese'],
    address: '243 Nguyễn Trãi, Phường Nguyễn Cư Trinh, Quận 1, TP. HCM',
    openingHours: '06:00 - 03:00',
    status: 'OPEN',
    orderAcceptanceMode: 'AUTO',
    menu: [
      { id: 'f20', name: 'Phở Bò Tái Nạm', price: 85000, image: 'https://images.unsplash.com/photo-1582878826629-29b7ad1cdc43?auto=format&fit=crop&w=400&q=80', description: 'Traditional beef noodle soup with rare beef and brisket.', categoryId: '6' },
      { id: 'f21', name: 'Phở Gà', price: 75000, image: 'https://images.unsplash.com/photo-1618449840665-9ed506d73a34?auto=format&fit=crop&w=400&q=80', description: 'Chicken noodle soup with clear broth and fresh herbs.', categoryId: '6' },
      { id: 'f22', name: 'Bún Bò Huế', price: 90000, image: 'https://images.unsplash.com/photo-1624300629298-e9de39c13be5?auto=format&fit=crop&w=400&q=80', description: 'Spicy beef noodle soup from Central Vietnam.', categoryId: '6' },
      { id: 'f27', name: 'Bún Chả Hà Nội', price: 95000, image: 'https://images.unsplash.com/photo-1562607311-48906696c340?auto=format&fit=crop&w=400&q=80', description: 'Grilled pork patties and belly served with vermicelli and fresh herbs.', categoryId: '6' },
      { id: 'f32', name: 'Bún Thịt Nướng', price: 75000, image: 'https://images.unsplash.com/photo-1562607311-48906696c340?auto=format&fit=crop&w=400&q=80', description: 'Grilled pork served with vermicelli, fresh vegetables, and fish sauce.', categoryId: '6' },
    ],
    reviews: [
      { id: 'r6', userName: 'Đỗ Thị F', userAvatar: 'https://picsum.photos/seed/user6/100/100', rating: 5, comment: 'Nước lèo đậm đà, thịt bò tươi.', createdAt: '2024-03-23T07:00:00Z' },
    ]
  },
  {
    id: 'res-6',
    name: 'Juice & Smoothie Garden',
    image: 'https://images.unsplash.com/photo-1551024709-8f23befc6f87?auto=format&fit=crop&w=800&q=80',
    rating: 4.9,
    reviewCount: 520,
    distance: '1.0 km',
    deliveryTime: '15-25 min',
    categories: ['Sinh tố', 'Nước ép'],
    address: '42 Lý Tự Trọng, Phường Bến Nghé, Quận 1, TP. HCM',
    openingHours: '08:00 - 21:00',
    status: 'OPEN',
    orderAcceptanceMode: 'AUTO',
    menu: [
      { id: 'f35', name: 'Sinh Tố Bơ Sáp', price: 65000, image: 'https://images.unsplash.com/photo-1525385133335-842822916523?auto=format&fit=crop&w=400&q=80', description: 'Creamy avocado smoothie made with premium Dak Lak avocados.', categoryId: '9' },
      { id: 'f36', name: 'Sinh Tố Xoài Cát', price: 55000, image: 'https://images.unsplash.com/photo-1537640538966-79f369b41e8f?auto=format&fit=crop&w=400&q=80', description: 'Sweet and refreshing mango smoothie from fresh Cat mangoes.', categoryId: '9' },
      { id: 'f37', name: 'Nước Ép Cam Tươi', price: 45000, image: 'https://images.unsplash.com/photo-1613478223719-2ab802602423?auto=format&fit=crop&w=400&q=80', description: 'Freshly squeezed orange juice, rich in Vitamin C.', categoryId: '10' },
      { id: 'f38', name: 'Nước Ép Dưa Hấu', price: 40000, image: 'https://images.unsplash.com/photo-1595981267035-7b04ca84a82d?auto=format&fit=crop&w=400&q=80', description: 'Refreshing cold-pressed watermelon juice.', categoryId: '10' },
      { id: 'f39', name: 'Sinh Tố Dâu Tây', price: 60000, image: 'https://images.unsplash.com/photo-1589733901241-5e391270dd91?auto=format&fit=crop&w=400&q=80', description: 'Fresh strawberry smoothie with a touch of condensed milk.', categoryId: '9' },
      { id: 'f40', name: 'Nước Ép Táo Xanh', price: 50000, image: 'https://images.unsplash.com/photo-1567306226416-28f0efdc88ce?auto=format&fit=crop&w=400&q=80', description: 'Crisp and tart green apple juice.', categoryId: '10' },
    ],
    reviews: [
      { id: 'r7', userName: 'Trần Văn G', userAvatar: 'https://picsum.photos/seed/user7/100/100', rating: 5, comment: 'Sinh tố bơ rất béo và ngon, không quá ngọt.', createdAt: '2024-03-22T09:00:00Z' },
    ]
  },
  {
    id: 'res-7',
    name: 'Gà Rán Popeyes - Nguyễn Thị Minh Khai',
    image: 'https://images.unsplash.com/photo-1626645738196-c2a7c87a8f58?auto=format&fit=crop&w=800&q=80',
    rating: 4.4,
    reviewCount: 1500,
    distance: '1.8 km',
    deliveryTime: '20-30 min',
    categories: ['Gà rán', 'Fast Food'],
    address: '58 Nguyễn Thị Minh Khai, Phường Đa Kao, Quận 1, TP. HCM',
    openingHours: '10:00 - 22:00',
    status: 'OPEN',
    orderAcceptanceMode: 'AUTO',
    menu: [
      { id: 'f41', name: 'Combo Gà Giòn Cay', price: 129000, image: 'https://images.unsplash.com/photo-1626645738196-c2a7c87a8f58?auto=format&fit=crop&w=400&q=80', description: '2 pieces of spicy fried chicken with fries and a drink.', categoryId: '7' },
      { id: 'f42', name: 'Gà Tắm Nước Mắm', price: 45000, image: 'https://images.unsplash.com/photo-1569058242253-92a9c71f9867?auto=format&fit=crop&w=400&q=80', description: 'Fried chicken glazed with savory fish sauce.', categoryId: '7' },
      { id: 'f43', name: 'Khoai Tây Chiên Cajun', price: 35000, image: 'https://images.unsplash.com/photo-1573080496219-bb080dd4f877?auto=format&fit=crop&w=400&q=80', description: 'Crispy fries seasoned with signature Cajun spices.', categoryId: '5' },
      { id: 'f44', name: 'Burger Tôm', price: 55000, image: 'https://images.unsplash.com/photo-1525059696034-4967a8e1dca2?auto=format&fit=crop&w=400&q=80', description: 'Crispy shrimp patty with lettuce and tartar sauce.', categoryId: '2' },
    ],
    reviews: [
      { id: 'r8', userName: 'Lê Thị H', userAvatar: 'https://picsum.photos/seed/user8/100/100', rating: 4, comment: 'Gà giòn, vị cay vừa phải.', createdAt: '2024-03-21T18:00:00Z' },
    ]
  },
  {
    id: 'res-8',
    name: 'Bánh Mì Huỳnh Hoa',
    image: 'https://images.unsplash.com/photo-1626132646529-500637532537?auto=format&fit=crop&w=800&q=80',
    rating: 4.8,
    reviewCount: 5000,
    distance: '1.5 km',
    deliveryTime: '30-45 min',
    categories: ['Bánh mì', 'Vietnamese'],
    address: '26 Lê Thị Riêng, Phường Phạm Ngũ Lão, Quận 1, TP. HCM',
    openingHours: '14:00 - 23:00',
    status: 'OPEN',
    orderAcceptanceMode: 'AUTO',
    menu: [
      { id: 'f45', name: 'Bánh Mì Đặc Biệt', price: 65000, image: 'https://images.unsplash.com/photo-1626132646529-500637532537?auto=format&fit=crop&w=400&q=80', description: 'Famous banh mi with multiple layers of cold cuts, pate, and butter.', categoryId: '8' },
      { id: 'f46', name: 'Bánh Mì Thịt Nướng', price: 45000, image: 'https://images.unsplash.com/photo-1509722747041-619f382b83bc?auto=format&fit=crop&w=400&q=80', description: 'Banh mi with charcoal-grilled pork and pickled vegetables.', categoryId: '8' },
      { id: 'f47', name: 'Bánh Mì Xíu Mại', price: 40000, image: 'https://images.unsplash.com/photo-1599487488170-d11ec9c172f0?auto=format&fit=crop&w=400&q=80', description: 'Banh mi with meatballs in tomato sauce.', categoryId: '8' },
    ],
    reviews: [
      { id: 'r9', userName: 'Nguyễn Văn I', userAvatar: 'https://picsum.photos/seed/user9/100/100', rating: 5, comment: 'Đắt xắt ra miếng, pate cực phẩm.', createdAt: '2024-03-23T16:00:00Z' },
    ]
  }
];

export const FLASHSALE_ITEMS = [
  {
    id: 'fs-1',
    name: 'Whopper Burger Combo',
    originalPrice: 155000,
    salePrice: 99000,
    image: 'https://images.unsplash.com/photo-1594212699903-ec8a3eca50f5?auto=format&fit=crop&w=400&q=80',
    soldCount: 45,
    totalCount: 100,
    restaurantId: 'res-4',
    foodId: 'f17'
  },
  {
    id: 'fs-2',
    name: 'Trà Đào Cam Sả Lớn',
    originalPrice: 65000,
    salePrice: 39000,
    image: 'https://images.unsplash.com/photo-1556679343-c7306c1976bc?auto=format&fit=crop&w=400&q=80',
    soldCount: 82,
    totalCount: 150,
    restaurantId: 'res-2',
    foodId: 'f3'
  },
  {
    id: 'fs-3',
    name: 'Cơm Tấm Sườn Đặc Biệt',
    originalPrice: 85000,
    salePrice: 49000,
    image: 'https://images.unsplash.com/photo-1567033132214-6b458992782d?auto=format&fit=crop&w=400&q=80',
    soldCount: 120,
    totalCount: 200,
    restaurantId: 'res-3',
    foodId: 'f30'
  },
  {
    id: 'fs-4',
    name: 'Pizza Pepperoni Size M',
    originalPrice: 180000,
    salePrice: 129000,
    image: 'https://images.unsplash.com/photo-1628840042765-356cda07504e?auto=format&fit=crop&w=400&q=80',
    soldCount: 28,
    totalCount: 50,
    restaurantId: 'res-1',
    foodId: 'f11'
  }
];

export const BANNERS = [
  'https://images.unsplash.com/photo-1504674900247-0877df9cc836?auto=format&fit=crop&w=800&q=80',
  'https://images.unsplash.com/photo-1498837167922-ddd27525d352?auto=format&fit=crop&w=800&q=80',
  'https://images.unsplash.com/photo-1476224203421-9ac39bcb3327?auto=format&fit=crop&w=800&q=80',
];

export const TRENDING_SEARCHES = ['Cơm tấm', 'Bánh mì', 'Phở', 'Gà rán', 'Trà sữa', 'Bún bò', 'Sinh tố bơ', 'Nước ép cam', 'Trà đào'];
