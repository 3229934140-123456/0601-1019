import React, { useState, useMemo } from 'react';
import { View, Text, ScrollView, Button } from '@tarojs/components';
import Taro from '@tarojs/taro';
import { useUser } from '@/store/user-context';
import { UserInfo } from '@/types';
import styles from './index.module.scss';

const mockUser: UserInfo = {
  id: '1',
  nickname: '便利店达人',
  phone: '138****8888',
  level: 3,
  levelName: '黄金会员',
  points: 2580,
  totalSpent: 1280.5,
  couponCount: 0,
  favoriteCount: 0
};

const orderTabs = [
  { key: 'pending', icon: '💳', text: '待付款', count: 0 },
  { key: 'paid', icon: '📦', text: '待取货', count: 1 },
  { key: 'completed', icon: '✅', text: '已完成', count: 0 },
  { key: 'refund', icon: '↩️', text: '退款/售后', count: 0 }
];

const bottomMenuItems = [
  { id: 'address', icon: '📍', text: '收货地址' },
  { id: 'feedback', icon: '💬', text: '意见反馈' },
  { id: 'settings', icon: '⚙️', text: '设置' },
  { id: 'service', icon: '�‍💼', text: '联系客服' }
];

const MinePage: React.FC = () => {
  const [user] = useState<UserInfo>(mockUser);
  const { favorites, coupons, stockReminders } = useUser();

  const availableCouponCount = useMemo(() => {
    return coupons.filter(c => c.status === 'available').length;
  }, [coupons]);

  const menuItems = useMemo(() => [
    { id: 'favorites', icon: '❤️', text: '我的收藏', badge: `${favorites.length}件` },
    { id: 'coupons', icon: '🎫', text: '优惠券', badge: `${availableCouponCount}张可用` },
    { id: 'reminder', icon: '🔔', text: '补货提醒', badge: `${stockReminders.length}件` },
    { id: 'after-sales', icon: '�️', text: '售后服务', badge: '' }
  ], [favorites.length, availableCouponCount, stockReminders.length]);

  const handleOrderClick = (key: string) => {
    console.log('[Mine] order click', key);
    let status = 'all';
    if (key === 'paid') status = 'paid';
    if (key === 'completed') status = 'completed';
    if (key === 'refund') {
      Taro.navigateTo({ url: '/pages/after-sales/index' });
      return;
    }
    Taro.navigateTo({ url: `/pages/orders/index?status=${status}` });
  };

  const handleMenuClick = (id: string) => {
    console.log('[Mine] menu click', id);
    switch (id) {
      case 'favorites':
        Taro.navigateTo({ url: '/pages/favorites/index' });
        break;
      case 'coupons':
        Taro.navigateTo({ url: '/pages/coupons/index' });
        break;
      case 'reminder':
        Taro.navigateTo({ url: '/pages/stock-reminder/index' });
        break;
      case 'after-sales':
        Taro.navigateTo({ url: '/pages/after-sales/index' });
        break;
      default:
        Taro.showToast({ title: '功能开发中', icon: 'none' });
    }
  };

  const handleAllOrders = () => {
    Taro.navigateTo({ url: '/pages/orders/index?status=all' });
  };

  const handleMember = () => {
    Taro.showToast({ title: '会员中心', icon: 'none' });
  };

  return (
    <ScrollView className={styles.page} scrollY>
      {/* 顶部用户信息 */}
      <View className={styles.header}>
        <View className={styles.userInfo}>
          <View className={styles.avatar}>
          </View>
          <View className={styles.userDetails}>
            <Text className={styles.nickname}>{user.nickname}</Text>
            <View className={styles.levelBadge}>
              <Text className={styles.levelIcon}>👑</Text>
              <Text>{user.levelName}</Text>
            </View>
          </View>
        </View>

        <View className={styles.statsRow}>
          <View className={styles.statItem}>
            <Text className={styles.statValue}>{user.points}</Text>
            <Text className={styles.statLabel}>积分</Text>
          </View>
          <View className={styles.statItem}>
            <Text className={styles.statValue}>{availableCouponCount}</Text>
            <Text className={styles.statLabel}>优惠券</Text>
          </View>
          <View className={styles.statItem}>
            <Text className={styles.statValue}>{favorites.length}</Text>
            <Text className={styles.statLabel}>收藏</Text>
          </View>
        </View>
      </View>

      {/* 我的订单 */}
      <View className={styles.card}>
        <View className={styles.cardHeader}>
          <Text className={styles.cardTitle}>我的订单</Text>
          <View className={styles.cardMore} onClick={handleAllOrders}>
            全部订单
            <Text>›</Text>
          </View>
        </View>
        <View className={styles.orderTabs}>
          {orderTabs.map(tab => (
            <View
              key={tab.key}
              className={styles.orderTab}
              onClick={() => handleOrderClick(tab.key)}
            >
              <View className={styles.orderTabIcon}>
                {tab.icon}
                {tab.count > 0 && (
                  <View className={styles.orderTabBadge}>{tab.count}</View>
                )}
              </View>
              <Text className={styles.orderTabText}>{tab.text}</Text>
            </View>
          ))}
        </View>
      </View>

      {/* 会员权益卡片 */}
      <View className={styles.card}>
        <View className={styles.cardHeader}>
          <Text className={styles.cardTitle}>会员权益</Text>
          <View className={styles.cardMore} onClick={handleMember}>
            查看详情
            <Text>›</Text>
          </View>
        </View>
        <View className={styles.memberBenefits}>
          <View className={styles.benefitItem}>
            <Text className={styles.benefitIcon}>💰</Text>
            <Text className={styles.benefitText}>专属折扣</Text>
          </View>
          <View className={styles.benefitItem}>
            <Text className={styles.benefitIcon}>🎁</Text>
            <Text className={styles.benefitText}>生日礼包</Text>
          </View>
          <View className={styles.benefitItem}>
            <Text className={styles.benefitIcon}>⚡</Text>
            <Text className={styles.benefitText}>积分加倍</Text>
          </View>
          <View className={styles.benefitItem}>
            <Text className={styles.benefitIcon}>🎫</Text>
            <Text className={styles.benefitText}>专属优惠券</Text>
          </View>
        </View>
      </View>

      {/* 功能菜单 - 第一组 */}
      <View className={styles.menuList}>
        {menuItems.map(item => (
          <View
            key={item.id}
            className={styles.menuItem}
            onClick={() => handleMenuClick(item.id)}
          >
            <Text className={styles.menuIcon}>{item.icon}</Text>
            <Text className={styles.menuText}>{item.text}</Text>
            {item.badge && (
              <Text className={styles.menuBadge}>{item.badge}</Text>
            )}
            <Text className={styles.menuArrow}>›</Text>
          </View>
        ))}
      </View>

      {/* 功能菜单 - 第二组 */}
      <View className={styles.menuList}>
        {bottomMenuItems.map(item => (
          <View
            key={item.id}
            className={styles.menuItem}
            onClick={() => handleMenuClick(item.id)}
          >
            <Text className={styles.menuIcon}>{item.icon}</Text>
            <Text className={styles.menuText}>{item.text}</Text>
            <Text className={styles.menuArrow}>›</Text>
          </View>
        ))}
      </View>
    </ScrollView>
  );
};

export default MinePage;
