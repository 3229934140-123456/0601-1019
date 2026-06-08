import { Category, BannerItem } from '@/types';

export const categories: Category[] = [
  { id: 'cat1', name: '饮料' },
  { id: 'cat2', name: '方便食品' },
  { id: 'cat3', name: '零食' },
  { id: 'cat4', name: '乳品' },
  { id: 'cat5', name: '日用' },
  { id: 'cat6', name: '熟食' },
  { id: 'cat7', name: '生鲜' },
  { id: 'cat8', name: '其他' }
];

export const banners: BannerItem[] = [
  {
    id: 'b1',
    image: 'https://picsum.photos/id/292/750/400',
    title: '新会员首单立减10元',
    link: '/pages/coupons/index'
  },
  {
    id: 'b2',
    image: 'https://picsum.photos/id/225/750/400',
    title: '临期特惠 低至5折',
    link: '/pages/index/index'
  },
  {
    id: 'b3',
    image: 'https://picsum.photos/id/326/750/400',
    title: '满30减5 限时领取'
  }
];
