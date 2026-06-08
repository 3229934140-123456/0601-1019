import { Coupon } from '@/types';

export const claimableCoupons: Coupon[] = [
  {
    id: 'claim1',
    name: '新人专享券',
    type: 'cash',
    value: 10,
    threshold: 0,
    expiryDate: '2026-12-31',
    status: 'available',
    description: '新用户专享，无门槛立减10元'
  },
  {
    id: 'claim2',
    name: '满30减5元券',
    type: 'fullReduce',
    value: 5,
    threshold: 30,
    expiryDate: '2026-07-15',
    status: 'available',
    description: '全场通用，满30元减5元'
  },
  {
    id: 'claim3',
    name: '零食满20减3',
    type: 'fullReduce',
    value: 3,
    threshold: 20,
    expiryDate: '2026-06-30',
    status: 'available',
    description: '零食类商品专享'
  },
  {
    id: 'claim4',
    name: '饮料8折券',
    type: 'discount',
    value: 0.8,
    threshold: 0,
    expiryDate: '2026-07-31',
    status: 'available',
    description: '饮料类商品专享8折'
  },
  {
    id: 'claim5',
    name: '会员专享满50减10',
    type: 'fullReduce',
    value: 10,
    threshold: 50,
    expiryDate: '2026-08-31',
    status: 'available',
    description: '会员专享，全场满50减10'
  }
];

export const coupons: Coupon[] = [
  {
    id: 'c1',
    name: '满30减5',
    type: 'fullReduce',
    value: 5,
    threshold: 30,
    expiryDate: '2026-07-15',
    status: 'available',
    description: '全场通用，满30元减5元'
  },
  {
    id: 'c2',
    name: '新用户专享券',
    type: 'cash',
    value: 10,
    threshold: 0,
    expiryDate: '2026-12-31',
    status: 'available',
    description: '新用户专享，无门槛立减10元'
  },
  {
    id: 'c3',
    name: '饮料类8折券',
    type: 'discount',
    value: 0.8,
    threshold: 0,
    expiryDate: '2026-06-30',
    status: 'available',
    description: '饮料类商品专享8折'
  },
  {
    id: 'c4',
    name: '满50减10',
    type: 'fullReduce',
    value: 10,
    threshold: 50,
    expiryDate: '2026-05-01',
    status: 'expired',
    description: '全场通用，满50元减10元'
  },
  {
    id: 'c5',
    name: '零食满20减3',
    type: 'fullReduce',
    value: 3,
    threshold: 20,
    expiryDate: '2026-04-15',
    status: 'used',
    description: '零食类商品专享'
  }
];

export const getAvailableCoupons = (): Coupon[] => {
  return coupons.filter(c => c.status === 'available');
};

export const getCouponById = (id: string): Coupon | undefined => {
  return coupons.find(c => c.id === id);
};
