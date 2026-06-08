import React from 'react';
import { View, Text, ScrollView, Button } from '@tarojs/components';
import Taro from '@tarojs/taro';
import { useCart } from '@/store/cart-context';
import CartItem from '@/components/CartItem';
import EmptyState from '@/components/EmptyState';
import { formatPrice } from '@/utils/format';
import styles from './index.module.scss';

const CartPage: React.FC = () => {
  const {
    items,
    totalPrice,
    discountPrice,
    finalPrice,
    addItem,
    removeItem,
    updateQuantity
  } = useCart();

  const handleIncrease = (productId: string) => {
    const item = items.find(i => i.product.id === productId);
    if (item) {
      updateQuantity(productId, item.quantity + 1);
    }
  };

  const handleDecrease = (productId: string) => {
    const item = items.find(i => i.product.id === productId);
    if (item && item.quantity > 1) {
      updateQuantity(productId, item.quantity - 1);
    }
  };

  const handleRemove = (productId: string) => {
    Taro.showModal({
      title: '提示',
      content: '确定删除该商品吗？',
      success: (res) => {
        if (res.confirm) {
          removeItem(productId);
        }
      }
    });
  };

  const handleScan = () => {
    console.log('[Cart] scan');
    Taro.navigateTo({ url: '/pages/scan/index' });
  };

  const handleCoupon = () => {
    Taro.navigateTo({ url: '/pages/coupons/index' });
  };

  const handleCheckout = () => {
    if (items.length === 0) {
      Taro.showToast({ title: '购物车是空的', icon: 'none' });
      return;
    }
    console.log('[Cart] checkout');
    Taro.navigateTo({ url: '/pages/checkout/index' });
  };

  const handleGoShopping = () => {
    Taro.switchTab({ url: '/pages/index/index' });
  };

  const nearExpiryCount = items.filter(i => i.product.isNearExpiry).length;

  return (
    <View className={styles.page}>
      {/* 顶部栏 */}
      <View className={styles.header}>
        <Text className={styles.headerTitle}>购物车({items.length})</Text>
        <Button className={styles.scanButton} onClick={handleScan}>
          📷 扫码加购
        </Button>
      </View>

      {items.length > 0 ? (
        <>
          {/* 满减提示 */}
          {discountPrice > 0 && (
            <View className={styles.promotionBar}>
              <Text className={styles.promotionText}>
                🎁 已享满减优惠 -¥{discountPrice.toFixed(2)}
              </Text>
              <Text className={styles.promotionTip}>
                再买¥{(Math.ceil(totalPrice / 20) * 20 - totalPrice).toFixed(2)}享更多优惠
              </Text>
            </View>
          )}

          {/* 优惠券入口 */}
          <View className={styles.couponBar} onClick={handleCoupon}>
            <View className={styles.couponInfo}>
              <Text className={styles.couponIcon}>🎫</Text>
              <Text className={styles.couponText}>优惠券</Text>
            </View>
            <View style={{ display: 'flex', alignItems: 'center', gap: '8rpx' }}>
              <Text className={styles.couponCount}>3张可用</Text>
              <Text className={styles.couponArrow}>›</Text>
            </View>
          </View>

          {/* 商品列表 */}
          <ScrollView className={styles.cartList} scrollY>
            {items.map(item => (
              <CartItem
                key={item.product.id}
                item={item}
                onIncrease={handleIncrease}
                onDecrease={handleDecrease}
                onRemove={handleRemove}
              />
            ))}
          </ScrollView>

          {/* 结算栏 */}
          <View className={styles.settlementBar}>
            <View className={styles.priceSection}>
              <View className={styles.totalPriceRow}>
                <Text className={styles.totalLabel}>合计：</Text>
                <Text className={styles.priceSymbol}>¥</Text>
                <Text className={styles.priceValue}>{finalPrice.toFixed(2)}</Text>
              </View>
              {discountPrice > 0 && (
                <Text className={styles.discountRow}>
                  已优惠 ¥{discountPrice.toFixed(2)}
                </Text>
              )}
            </View>
            <Button
              className={styles.settleButton}
              onClick={handleCheckout}
              disabled={items.length === 0}
            >
              去结算({items.reduce((s, i) => s + i.quantity, 0)})
            </Button>
          </View>
        </>
      ) : (
        <View className={styles.emptyWrapper}>
          <EmptyState
            icon="🛒"
            title="购物车是空的"
            description="去逛逛，添加心仪的商品吧"
            buttonText="去购物"
            onButtonClick={handleGoShopping}
          />
        </View>
      )}
    </View>
  );
};

export default CartPage;
