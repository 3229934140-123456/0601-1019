import React, { useState, useMemo } from 'react';
import { View, Text, Image, Button } from '@tarojs/components';
import Taro from '@tarojs/taro';
import classnames from 'classnames';
import { useCart } from '@/store/cart-context';
import { useUser } from '@/store/user-context';
import styles from './index.module.scss';

type DeliveryType = 'pickup' | 'takeaway';

const CheckoutPage: React.FC = () => {
  const { items, totalPrice, discountPrice, finalPrice, clearCart } = useCart();
  const { coupons, useCoupon, addOrder } = useUser();
  const [deliveryType, setDeliveryType] = useState<DeliveryType>('takeaway');
  const [selectedCoupon, setSelectedCoupon] = useState<string | null>(null);

  const availableCoupons = useMemo(() => {
    return coupons.filter(c => c.status === 'available');
  }, [coupons]);
  const storeName = '智慧便利店（中心店）';
  const storeAddr = '市中心广场1号';

  const handleDeliveryChange = (type: DeliveryType) => {
    setDeliveryType(type);
    console.log('[Checkout] delivery type', type);
  };

  const handleSelectCoupon = () => {
    Taro.showActionSheet({
      itemList: availableCoupons.map(c => `${c.name} - ${c.description}`),
      success: (res) => {
        setSelectedCoupon(availableCoupons[res.tapIndex].id);
        Taro.showToast({ title: '已选择优惠券', icon: 'success' });
      }
    });
  };

  const handleSubmit = () => {
    if (items.length === 0) {
      Taro.showToast({ title: '购物车是空的', icon: 'none' });
      return;
    }

    console.log('[Checkout] submit order', {
      items,
      deliveryType,
      couponId: selectedCoupon
    });

    Taro.showModal({
      title: '确认支付',
      content: `订单金额：¥${actualFinalPrice.toFixed(2)}`,
      success: (res) => {
        if (res.confirm) {
          Taro.showLoading({ title: '支付中...' });
          setTimeout(() => {
            Taro.hideLoading();

            if (selectedCoupon) {
              useCoupon(selectedCoupon);
            }

            const orderId = `ORD${Date.now()}`;
            addOrder({
              id: orderId,
              orderNo: orderId,
              items: [...items],
              totalPrice,
              discountPrice: discountPrice + couponDiscount,
              finalPrice: actualFinalPrice,
              deliveryType,
              status: 'completed',
              createTime: new Date().toLocaleString(),
              couponId: selectedCoupon || undefined
            });

            clearCart();
            Taro.showToast({ title: '支付成功', icon: 'success' });
            setTimeout(() => {
              Taro.redirectTo({
                url: `/pages/order-detail/index?orderId=${orderId}`
              });
            }, 1500);
          }, 1500);
        }
      }
    });
  };

  const selectedCouponData = useMemo(() => {
    if (!selectedCoupon) return null;
    return availableCoupons.find(c => c.id === selectedCoupon) || null;
  }, [selectedCoupon, availableCoupons]);

  const couponDiscount = selectedCouponData?.discountValue || 0;
  const actualFinalPrice = Math.max(0, finalPrice - couponDiscount);

  return (
    <View className={styles.page}>
      {/* 配送方式 */}
      <View className={styles.section}>
        <Text className={styles.sectionTitle}>取货方式</Text>
        <View className={styles.deliveryOptions}>
          <View
            className={classnames(
              styles.deliveryOption,
              deliveryType === 'takeaway' && styles.active
            )}
            onClick={() => handleDeliveryChange('takeaway')}
          >
            <Text className={styles.deliveryIcon}>🛒</Text>
            <Text className={styles.deliveryName}>店内带走</Text>
            <Text className={styles.deliveryDesc}>扫码结算，直接带走</Text>
          </View>
          <View
            className={classnames(
              styles.deliveryOption,
              deliveryType === 'pickup' && styles.active
            )}
            onClick={() => handleDeliveryChange('pickup')}
          >
            <Text className={styles.deliveryIcon}>📦</Text>
            <Text className={styles.deliveryName}>门店自提</Text>
            <Text className={styles.deliveryDesc}>预约时间到店取</Text>
          </View>
        </View>

        <View className={styles.storeInfo}>
          <View>
            <Text className={styles.storeName}>
              🏪 {storeName}
            </Text>
            <Text className={styles.storeAddr}>{storeAddr}</Text>
          </View>
        </View>
      </View>

      {/* 商品列表 */}
      <View className={styles.section}>
        <Text className={styles.sectionTitle}>商品清单 ({items.reduce((s, i) => s + i.quantity, 0)}件)</Text>
        <View className={styles.goodsList}>
          {items.map(item => (
            <View key={item.product.id} className={styles.goodsItem}>
              <Image
                className={styles.goodsImage}
                src={item.product.image}
                mode="aspectFill"
              />
              <View className={styles.goodsInfo}>
                <Text className={styles.goodsName}>{item.product.name}</Text>
                <Text className={styles.goodsSpec}>{item.product.spec}</Text>
              </View>
              <View className={styles.goodsPrice}>
                <Text className={styles.priceValue}>¥{item.product.price.toFixed(2)}</Text>
                <Text className={styles.quantity}>x{item.quantity}</Text>
              </View>
            </View>
          ))}
        </View>
      </View>

      {/* 优惠券 */}
      <View className={styles.section} onClick={handleSelectCoupon}>
        <View className={styles.couponRow}>
          <View className={styles.couponLeft}>
            <Text className={styles.couponIcon}>🎫</Text>
            <Text className={styles.couponText}>优惠券</Text>
          </View>
          <View className={styles.couponRight}>
            {selectedCoupon ? (
              <Text className={styles.couponDiscount}>-¥{couponDiscount.toFixed(2)}</Text>
            ) : (
              <Text style={{ fontSize: '24rpx', color: '#86909C' }}>
                {availableCoupons.length}张可用
              </Text>
            )}
            <Text className={styles.arrowIcon}>›</Text>
          </View>
        </View>
      </View>

      {/* 价格明细 */}
      <View className={styles.section}>
        <Text className={styles.sectionTitle}>价格明细</Text>
        <View className={styles.priceDetail}>
          <View className={styles.priceRow}>
            <Text className={styles.priceLabel}>商品总价</Text>
            <Text className={styles.priceAmount}>¥{totalPrice.toFixed(2)}</Text>
          </View>
          <View className={styles.priceRow}>
            <Text className={styles.priceLabel}>满减优惠</Text>
            <Text className={classnames(styles.priceAmount, styles.discountAmount)}>
              -¥{discountPrice.toFixed(2)}
            </Text>
          </View>
          {couponDiscount > 0 && (
            <View className={styles.priceRow}>
              <Text className={styles.priceLabel}>优惠券</Text>
              <Text className={classnames(styles.priceAmount, styles.discountAmount)}>
                -¥{couponDiscount.toFixed(2)}
              </Text>
            </View>
          )}
          <View className={styles.divider}></View>
          <View className={styles.totalRow}>
            <Text className={styles.totalLabel}>实付：</Text>
            <Text className={styles.totalPrice}>¥{actualFinalPrice.toFixed(2)}</Text>
          </View>
        </View>
      </View>

      {/* 底部结算栏 */}
      <View className={styles.bottomBar}>
        <View className={styles.totalSection}>
          <Text className={styles.totalText}>合计：</Text>
          <Text className={styles.totalSymbol}>¥</Text>
          <Text className={styles.totalValue}>{actualFinalPrice.toFixed(2)}</Text>
        </View>
        <Button className={styles.submitButton} onClick={handleSubmit}>
          提交订单
        </Button>
      </View>
    </View>
  );
};

export default CheckoutPage;
