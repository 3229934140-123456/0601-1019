export interface Product {
  id: string;
  name: string;
  price: number;
  originalPrice?: number;
  image: string;
  category: string;
  categoryId: string;
  barcode: string;
  spec: string;
  shelfLife: string;
  productionDate?: string;
  stock: number;
  isNearExpiry?: boolean;
  expiryDays?: number;
  discount?: string;
  description?: string;
  sales?: number;
}

export interface Category {
  id: string;
  name: string;
  icon?: string;
  subCategories?: string[];
}

export interface CartItem {
  product: Product;
  quantity: number;
}

export interface Coupon {
  id: string;
  name: string;
  type: 'discount' | 'fullReduce' | 'cash';
  value: number;
  threshold?: number;
  expiryDate: string;
  status: 'available' | 'used' | 'expired';
  description: string;
}

export interface Order {
  id: string;
  orderNo: string;
  items: CartItem[];
  totalPrice: number;
  discountPrice: number;
  finalPrice: number;
  status: 'pending' | 'paid' | 'completed' | 'refunded';
  createTime: string;
  payTime?: string;
  deliveryType: 'pickup' | 'takeaway';
  storeName: string;
  couponId?: string;
}

export interface UserInfo {
  id: string;
  nickname: string;
  avatar?: string;
  phone: string;
  level: number;
  levelName: string;
  points: number;
  totalSpent: number;
  couponCount: number;
  favoriteCount: number;
}

export interface BannerItem {
  id: string;
  image: string;
  title?: string;
  link?: string;
}
