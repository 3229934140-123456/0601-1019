import { Product } from '@/types';

export const products: Product[] = [
  {
    id: '1',
    name: '可口可乐',
    price: 3.5,
    originalPrice: 4.0,
    image: 'https://picsum.photos/id/292/300/300',
    category: '饮料',
    categoryId: 'cat1',
    barcode: '6901234567890',
    spec: '330ml/罐',
    shelfLife: '12个月',
    stock: 120,
    isNearExpiry: false,
    sales: 568,
    description: '经典可口可乐，畅爽解渴'
  },
  {
    id: '2',
    name: '农夫山泉矿泉水',
    price: 2.0,
    image: 'https://picsum.photos/id/292/300/300',
    category: '饮料',
    categoryId: 'cat1',
    barcode: '6901234567891',
    spec: '550ml/瓶',
    shelfLife: '24个月',
    stock: 200,
    isNearExpiry: false,
    sales: 1024,
    description: '天然矿泉水，健康饮水'
  },
  {
    id: '3',
    name: '康师傅红烧牛肉面',
    price: 5.5,
    originalPrice: 6.5,
    image: 'https://picsum.photos/id/292/300/300',
    category: '方便食品',
    categoryId: 'cat2',
    barcode: '6901234567892',
    spec: '105g/袋',
    shelfLife: '6个月',
    stock: 80,
    isNearExpiry: true,
    expiryDays: 15,
    discount: '第2件半价',
    sales: 423,
    description: '经典红烧牛肉味，美味方便'
  },
  {
    id: '4',
    name: '乐事薯片原味',
    price: 7.5,
    image: 'https://picsum.photos/id/292/300/300',
    category: '零食',
    categoryId: 'cat3',
    barcode: '6901234567893',
    spec: '75g/袋',
    shelfLife: '9个月',
    stock: 45,
    isNearExpiry: false,
    sales: 678,
    description: '经典原味薯片，香脆可口'
  },
  {
    id: '5',
    name: '伊利纯牛奶',
    price: 4.5,
    originalPrice: 5.0,
    image: 'https://picsum.photos/id/225/300/300',
    category: '乳品',
    categoryId: 'cat4',
    barcode: '6901234567894',
    spec: '250ml/盒',
    shelfLife: '45天',
    stock: 60,
    isNearExpiry: true,
    expiryDays: 7,
    discount: '买一送一',
    sales: 321,
    description: '纯牛奶，营养健康'
  },
  {
    id: '6',
    name: '旺旺雪饼',
    price: 8.0,
    image: 'https://picsum.photos/id/292/300/300',
    category: '零食',
    categoryId: 'cat3',
    barcode: '6901234567895',
    spec: '84g/袋',
    shelfLife: '8个月',
    stock: 90,
    isNearExpiry: false,
    sales: 256,
    description: '经典雪饼，酥脆香甜'
  },
  {
    id: '7',
    name: '士力架巧克力',
    price: 6.0,
    image: 'https://picsum.photos/id/225/300/300',
    category: '零食',
    categoryId: 'cat3',
    barcode: '6901234567896',
    spec: '51g/条',
    shelfLife: '12个月',
    stock: 75,
    isNearExpiry: false,
    sales: 445,
    description: '巧克力花生夹心，能量满满'
  },
  {
    id: '8',
    name: '统一老坛酸菜牛肉面',
    price: 5.0,
    image: 'https://picsum.photos/id/292/300/300',
    category: '方便食品',
    categoryId: 'cat2',
    barcode: '6901234567897',
    spec: '120g/桶',
    shelfLife: '6个月',
    stock: 100,
    isNearExpiry: false,
    sales: 389,
    description: '正宗老坛酸菜，酸爽过瘾'
  },
  {
    id: '9',
    name: '喜之郎果冻',
    price: 4.5,
    image: 'https://picsum.photos/id/225/300/300',
    category: '零食',
    categoryId: 'cat3',
    barcode: '6901234567898',
    spec: '200g/袋',
    shelfLife: '12个月',
    stock: 0,
    isNearExpiry: false,
    sales: 178,
    description: '多种口味果冻，Q弹爽口'
  },
  {
    id: '10',
    name: '蒙牛酸奶',
    price: 5.5,
    originalPrice: 6.5,
    image: 'https://picsum.photos/id/225/300/300',
    category: '乳品',
    categoryId: 'cat4',
    barcode: '6901234567899',
    spec: '200g/杯',
    shelfLife: '21天',
    stock: 30,
    isNearExpiry: true,
    expiryDays: 5,
    discount: '限时8折',
    sales: 234,
    description: '原味酸奶，助力消化'
  },
  {
    id: '11',
    name: '奥利奥饼干',
    price: 9.9,
    image: 'https://picsum.photos/id/225/300/300',
    category: '零食',
    categoryId: 'cat3',
    barcode: '6901234567900',
    spec: '116g/盒',
    shelfLife: '12个月',
    stock: 55,
    isNearExpiry: false,
    sales: 567,
    description: '经典巧克力夹心饼干'
  },
  {
    id: '12',
    name: '雀巢咖啡',
    price: 12.0,
    originalPrice: 15.0,
    image: 'https://picsum.photos/id/292/300/300',
    category: '饮料',
    categoryId: 'cat1',
    barcode: '6901234567901',
    spec: '268ml/瓶',
    shelfLife: '12个月',
    stock: 40,
    isNearExpiry: false,
    sales: 312,
    description: '即饮咖啡，提神醒脑'
  }
];

export const getProductById = (id: string): Product | undefined => {
  return products.find(p => p.id === id);
};

export const getProductsByCategory = (categoryId: string): Product[] => {
  return products.filter(p => p.categoryId === categoryId);
};

export const getNearExpiryProducts = (): Product[] => {
  return products.filter(p => p.isNearExpiry);
};

export const searchProducts = (keyword: string): Product[] => {
  return products.filter(p =>
    p.name.includes(keyword) || p.category.includes(keyword)
  );
};

export const getHotProducts = (): Product[] => {
  return [...products].sort((a, b) => (b.sales || 0) - (a.sales || 0)).slice(0, 8);
};
