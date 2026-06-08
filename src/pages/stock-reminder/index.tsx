import React, { useMemo } from 'react';
import { View, Text, ScrollView, Image, Button } from '@tarojs/components';
import Taro from '@tarojs/taro';
import classnames from 'classnames';
import { useUser } from '@/store/user-context';
import { products } from '@/data/products';
import EmptyState from '@/components/EmptyState';
import styles from './index.module.scss';

const StockReminderPage: React.FC = () => {
  const { stockReminders, addStockReminder, removeStockReminder, hasStockReminder } = useUser();

  const outOfStockProducts = useMemo(() => {
    return products.filter(p => p.stock <= 0);
  }, []);

  const subscribedProducts = useMemo(() => {
    return stockReminders
      .map(id => products.find(p => p.id === id))
      .filter((p): p is typeof products[0] => p !== undefined);
  }, [stockReminders]);

  const handleSubscribe = (productId: string) => {
    addStockReminder(productId);
    Taro.showToast({ title: '已订阅到货提醒', icon: 'success' });
  };

  const handleUnsubscribe = (productId: string) => {
    removeStockReminder(productId);
    Taro.showToast({ title: '已取消提醒', icon: 'success' });
  };

  const handleGoShopping = () => {
    Taro.switchTab({ url: '/pages/index/index' });
  };

  return (
    <ScrollView className={styles.page} scrollY>
      {/* 订阅的提醒列表 */}
      <View className={styles.section}>
        <Text className={styles.sectionTitle}>我的提醒</Text>
        {subscribedProducts.length > 0 ? (
          <View className={styles.productList}>
            {subscribedProducts.map(product => (
              <View key={product.id} className={styles.productCard}>
                <Image className={styles.productImage} src={product.image} mode="aspectFill" />
                <View className={styles.productInfo}>
                  <Text className={styles.productName}>{product.name}</Text>
                  <Text className={styles.productSpec}>{product.spec}</Text>
                  <View className={styles.priceRow}>
                    <Text className={styles.price}>¥{product.price.toFixed(2)}</Text>
                    <Text className={styles.stockStatus}>暂无库存</Text>
                  </View>
                  <View className={styles.reminderBadge}>
                    <Text className={styles.reminderText}>🔔 到货通知中</Text>
                  </View>
                </View>
                <Button
                  className={classnames(styles.actionBtn, styles.unsubscribeBtn)}
                  onClick={() => handleUnsubscribe(product.id)}
                >
                  取消提醒
                </Button>
              </View>
            ))}
          </View>
        ) : (
          <View className={styles.emptyTip}>
            <Text className={styles.emptyTipText}>暂无订阅提醒</Text>
          </View>
        )}
      </View>

      {/* 缺货商品列表 */}
      <View className={styles.section}>
        <Text className={styles.sectionTitle}>缺货商品</Text>
        {outOfStockProducts.length > 0 ? (
          <View className={styles.productList}>
            {outOfStockProducts.map(product => {
              const subscribed = hasStockReminder(product.id);
              return (
                <View key={product.id} className={styles.productCard}>
                  <Image className={styles.productImage} src={product.image} mode="aspectFill" />
                  <View className={styles.productInfo}>
                    <Text className={styles.productName}>{product.name}</Text>
                    <Text className={styles.productSpec}>{product.spec}</Text>
                    <View className={styles.priceRow}>
                      <Text className={styles.price}>¥{product.price.toFixed(2)}</Text>
                      <Text className={styles.stockStatus}>暂无库存</Text>
                    </View>
                  </View>
                  <Button
                    className={classnames(
                      styles.actionBtn,
                      subscribed ? styles.subscribedBtn : styles.subscribeBtn
                    )}
                    onClick={() => subscribed ? handleUnsubscribe(product.id) : handleSubscribe(product.id)}
                  >
                    {subscribed ? '已订阅' : '订阅提醒'}
                  </Button>
                </View>
              );
            })}
          </View>
        ) : (
          <View className={styles.emptyWrapper}>
            <EmptyState
              icon="📦"
              title="暂无缺货商品"
              description="所有商品库存充足"
              buttonText="去逛逛"
              onButtonClick={handleGoShopping}
            />
          </View>
        )}
      </View>
    </ScrollView>
  );
};

export default StockReminderPage;
