import React, { useState } from 'react';
import { View, Text, Button, ScrollView } from '@tarojs/components';
import Taro from '@tarojs/taro';
import classnames from 'classnames';
import { coupons } from '@/data/coupons';
import { Coupon } from '@/types';
import EmptyState from '@/components/EmptyState';
import styles from './index.module.scss';

type TabType = 'available' | 'used' | 'expired';

const CouponsPage: React.FC = () => {
  const [activeTab, setActiveTab] = useState<TabType>('available');

  const tabs = [
    { key: 'available' as const, label: '可使用', count: coupons.filter(c => c.status === 'available').length },
    { key: 'used' as const, label: '已使用', count: coupons.filter(c => c.status === 'used').length },
    { key: 'expired' as const, label: '已过期', count: coupons.filter(c => c.status === 'expired').length }
  ];

  const filteredCoupons = coupons.filter(c => c.status === activeTab);

  const handleUseCoupon = (coupon: Coupon) => {
    if (coupon.status !== 'available') return;
    console.log('[Coupons] use coupon', coupon.id);
    Taro.showToast({ title: '去使用', icon: 'none' });
    Taro.switchTab({ url: '/pages/index/index' });
  };

  const handleReceive = () => {
    Taro.showToast({ title: '领取成功', icon: 'success' });
  };

  const formatCouponValue = (coupon: Coupon) => {
    switch (coupon.type) {
      case 'fullReduce':
        return { amount: coupon.value, unit: '元', condition: `满${coupon.threshold}可用` };
      case 'discount':
        return { amount: coupon.value * 10, unit: '折', condition: '无门槛' };
      case 'cash':
        return { amount: coupon.value, unit: '元', condition: '无门槛' };
      default:
        return { amount: coupon.value, unit: '元', condition: '' };
    }
  };

  return (
    <View className={styles.page}>
      {/* 标签栏 */}
      <View className={styles.tabs}>
        {tabs.map(tab => (
          <View
            key={tab.key}
            className={classnames(styles.tab, activeTab === tab.key && styles.active)}
            onClick={() => setActiveTab(tab.key)}
          >
            {tab.label}({tab.count})
          </View>
        ))}
      </View>

      {/* 优惠券列表 */}
      <ScrollView className={styles.couponList} scrollY>
        {filteredCoupons.length > 0 ? (
          filteredCoupons.map(coupon => {
            const { amount, unit, condition } = formatCouponValue(coupon);
            const isDisabled = coupon.status !== 'available';

            return (
              <View
                key={coupon.id}
                className={classnames(
                  styles.couponCard,
                  isDisabled && styles.couponUsed
                )}
              >
                <View className={styles.couponLeft}>
                  {coupon.type === 'discount' ? (
                    <Text className={styles.couponAmount}>{amount}</Text>
                  ) : (
                    <>
                      <Text className={styles.couponUnit}>¥</Text>
                      <Text className={styles.couponAmount}>{amount}</Text>
                    </>
                  )}
                  <Text className={styles.couponUnit}>{unit}</Text>
                  <Text className={styles.couponCondition}>{condition}</Text>
                </View>

                <View className={styles.couponRight}>
                  <View>
                    <Text className={styles.couponName}>{coupon.name}</Text>
                    <Text className={styles.couponDesc}>{coupon.description}</Text>
                  </View>
                  <View className={styles.couponBottom}>
                    <Text className={styles.couponExpiry}>
                      有效期至 {coupon.expiryDate}
                    </Text>
                    <Button
                      className={classnames(
                        styles.couponBtn,
                        coupon.status === 'used' && styles.used,
                        coupon.status === 'expired' && styles.expired
                      )}
                      onClick={() => handleUseCoupon(coupon)}
                      disabled={isDisabled}
                    >
                      {coupon.status === 'available' ? '立即使用' : coupon.status === 'used' ? '已使用' : '已过期'}
                    </Button>
                  </View>
                </View>

                {coupon.status === 'used' && (
                  <View className={styles.couponMask}>✓</View>
                )}
                {coupon.status === 'expired' && (
                  <View className={styles.couponMask}>✕</View>
                )}
              </View>
            );
          })
        ) : (
          <View className={styles.emptyWrapper}>
            <EmptyState
              icon="🎫"
              title={activeTab === 'available' ? '暂无可用优惠券' : activeTab === 'used' ? '暂无已使用优惠券' : '暂无已过期优惠券'}
              description={activeTab === 'available' ? '快去领取优惠券吧' : ''}
              buttonText={activeTab === 'available' ? '去领券' : undefined}
              onButtonClick={activeTab === 'available' ? handleReceive : undefined}
            />
          </View>
        )}
      </ScrollView>
    </View>
  );
};

export default CouponsPage;
