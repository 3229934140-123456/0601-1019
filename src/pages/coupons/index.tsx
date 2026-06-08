import React, { useState } from 'react';
import { View, Text, Button, ScrollView } from '@tarojs/components';
import Taro from '@tarojs/taro';
import classnames from 'classnames';
import { useUser } from '@/store/user-context';
import { claimableCoupons } from '@/data/coupons';
import { Coupon } from '@/types';
import EmptyState from '@/components/EmptyState';
import styles from './index.module.scss';

type TabType = 'claimable' | 'available' | 'used' | 'expired';

const CouponsPage: React.FC = () => {
  const { coupons, receiveCoupon, useCoupon } = useUser();
  const [activeTab, setActiveTab] = useState<TabType>('claimable');

  const availableCount = coupons.filter(c => c.status === 'available').length;
  const usedCount = coupons.filter(c => c.status === 'used').length;
  const expiredCount = coupons.filter(c => c.status === 'expired').length;
  const claimableCount = claimableCoupons.filter(
    c => !coupons.some(uc => uc.id === c.id)
  ).length;

  const tabs = [
    { key: 'claimable' as const, label: '可领取', count: claimableCount },
    { key: 'available' as const, label: '可使用', count: availableCount },
    { key: 'used' as const, label: '已使用', count: usedCount },
    { key: 'expired' as const, label: '已过期', count: expiredCount }
  ];

  const getFilteredCoupons = (): Coupon[] => {
    if (activeTab === 'claimable') {
      return claimableCoupons.filter(c => !coupons.some(uc => uc.id === c.id));
    }
    return coupons.filter(c => c.status === activeTab);
  };

  const filteredCoupons = getFilteredCoupons();

  const handleReceive = (coupon: Coupon) => {
    console.log('[Coupons] receive coupon', coupon.id);
    receiveCoupon(coupon);
    Taro.showToast({ title: '领取成功', icon: 'success' });
  };

  const handleUseCoupon = (coupon: Coupon) => {
    if (coupon.status !== 'available') return;
    console.log('[Coupons] use coupon', coupon.id);
    Taro.showActionSheet({
      itemList: ['去分类页选购', '去购物车结算'],
      success: (res) => {
        if (res.tapIndex === 0) {
          Taro.switchTab({ url: '/pages/category/index' });
        } else if (res.tapIndex === 1) {
          Taro.switchTab({ url: '/pages/cart/index' });
        }
      }
    });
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

  const getButtonText = () => {
    if (activeTab === 'claimable') return '立即领取';
    if (activeTab === 'available') return '立即使用';
    if (activeTab === 'used') return '已使用';
    return '已过期';
  };

  const handleButtonClick = (coupon: Coupon) => {
    if (activeTab === 'claimable') {
      handleReceive(coupon);
    } else if (activeTab === 'available') {
      handleUseCoupon(coupon);
    }
  };

  const isButtonDisabled = () => {
    return activeTab === 'used' || activeTab === 'expired';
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
            const isDisabled = isButtonDisabled();

            return (
              <View
                key={coupon.id}
                className={classnames(
                  styles.couponCard,
                  isDisabled && styles.couponUsed,
                  activeTab === 'claimable' && styles.claimableCard
                )}
              >
                <View className={classnames(
                  styles.couponLeft,
                  activeTab === 'claimable' && styles.claimableLeft
                )}>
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
                        activeTab === 'claimable' && styles.receiveBtn,
                        (activeTab === 'used' || activeTab === 'expired') && styles.disabledBtn
                      )}
                      onClick={() => handleButtonClick(coupon)}
                      disabled={isDisabled}
                    >
                      {getButtonText()}
                    </Button>
                  </View>
                </View>

                {activeTab === 'used' && (
                  <View className={styles.couponMask}>✓</View>
                )}
                {activeTab === 'expired' && (
                  <View className={styles.couponMask}>✕</View>
                )}
              </View>
            );
          })
        ) : (
          <View className={styles.emptyWrapper}>
            <EmptyState
              icon="🎫"
              title={
                activeTab === 'claimable' ? '暂无可领取优惠券' :
                activeTab === 'available' ? '暂无可用优惠券' :
                activeTab === 'used' ? '暂无已使用优惠券' :
                '暂无已过期优惠券'
              }
              description={
                activeTab === 'claimable' ? '敬请期待更多优惠活动' :
                activeTab === 'available' ? '快去领券中心领取吧' : ''
              }
              buttonText={activeTab === 'available' ? '去领券' : undefined}
              onButtonClick={activeTab === 'available' ? () => setActiveTab('claimable') : undefined}
            />
          </View>
        )}
      </ScrollView>
    </View>
  );
};

export default CouponsPage;
