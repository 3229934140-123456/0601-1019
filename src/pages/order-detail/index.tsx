import React, { useState } from 'react';
import { View, Text, Image, Button, ScrollView } from '@tarojs/components';
import Taro, { useRouter } from '@tarojs/taro';
import { products } from '@/data/products';
import { CartItem } from '@/types';
import styles from './index.module.scss';

const OrderDetailPage: React.FC = () => {
  const router = useRouter();
  const { orderId } = router.params;

  const mockOrderItems: CartItem[] = products.slice(0, 3).map(p => ({
    product: p,
    quantity: Math.floor(Math.random() * 3) + 1
  }));

  const totalPrice = mockOrderItems.reduce(
    (sum, item) => sum + item.product.price * item.quantity,
    0
  );
  const discountPrice = totalPrice >= 30 ? 5 : 0;
  const finalPrice = totalPrice - discountPrice;

  const [orderStatus] = useState('paid');

  const handleRefund = () => {
    Taro.showModal({
      title: '申请退款',
      content: '确定要申请退款吗？',
      success: (res) => {
        if (res.confirm) {
          Taro.showToast({ title: '退款申请已提交', icon: 'success' });
        }
      }
    });
  };

  const handleReview = () => {
    Taro.showToast({ title: '评价功能开发中', icon: 'none' });
  };

  const handleReceipt = () => {
    Taro.showToast({ title: '电子小票已保存', icon: 'success' });
  };

  const handleBack = () => {
    Taro.switchTab({ url: '/pages/mine/index' });
  };

  const statusConfig = {
    pending: { icon: '💳', title: '待支付', desc: '请尽快完成支付' },
    paid: { icon: '✅', title: '支付成功', desc: '请到店取货或等待配送' },
    completed: { icon: '🎉', title: '已完成', desc: '感谢您的惠顾' },
    refunded: { icon: '↩️', title: '已退款', desc: '退款已退回原账户' }
  };

  const status = statusConfig[orderStatus as keyof typeof statusConfig] || statusConfig.paid;

  return (
    <ScrollView className={styles.page} scrollY>
      {/* 状态头部 */}
      <View className={styles.statusHeader}>
        <Text className={styles.statusIcon}>{status.icon}</Text>
        <Text className={styles.statusTitle}>{status.title}</Text>
        <Text className={styles.statusDesc}>{status.desc}</Text>
      </View>

      {/* 门店和配送信息 */}
      <View className={styles.section}>
        <View className={styles.storeInfo}>
          <Text className={styles.storeIcon}>🏪</Text>
          <Text className={styles.storeName}>智慧便利店（中心店）</Text>
        </View>
        <View className={styles.deliveryInfo}>
          <View className={styles.infoRow}>
            <Text className={styles.infoLabel}>取货方式</Text>
            <Text className={styles.infoValue}>店内带走</Text>
          </View>
          <View className={styles.infoRow}>
            <Text className={styles.infoLabel}>门店地址</Text>
            <Text className={styles.infoValue}>市中心广场1号</Text>
          </View>
        </View>
      </View>

      {/* 商品列表 */}
      <View className={styles.section}>
        <Text className={styles.sectionTitle}>商品清单</Text>
        <View className={styles.goodsList}>
          {mockOrderItems.map(item => (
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
            <Text className={styles.discountAmount}>-¥{discountPrice.toFixed(2)}</Text>
          </View>
          <View className={styles.divider}></View>
          <View className={styles.totalRow}>
            <Text className={styles.totalLabel}>实付金额：</Text>
            <Text className={styles.totalPrice}>¥{finalPrice.toFixed(2)}</Text>
          </View>
        </View>
      </View>

      {/* 电子小票 */}
      <View className={styles.receiptSection}>
        <View className={styles.receiptTitle}>
          <Text>电子小票</Text>
          <Text style={{ fontSize: '24rpx', color: '#FF6B35' }} onClick={handleReceipt}>
            保存小票 ›
          </Text>
        </View>
        <View className={styles.receiptContent}>
          <View className={styles.receiptLine}>
            <Text>订单号</Text>
            <Text>{orderId || 'ORD20260608001'}</Text>
          </View>
          <View className={styles.receiptLine}>
            <Text>下单时间</Text>
            <Text>2026-06-08 14:30:25</Text>
          </View>
          <View className={styles.receiptLine}>
            <Text>支付时间</Text>
            <Text>2026-06-08 14:30:58</Text>
          </View>
          <View className={styles.receiptLine}>
            <Text>支付方式</Text>
            <Text>微信支付</Text>
          </View>
          <View className={styles.receiptLine}>
            <Text>收银员</Text>
            <Text>自助收银</Text>
          </View>
        </View>
      </View>

      {/* 订单信息 */}
      <View className={styles.section}>
        <Text className={styles.sectionTitle}>订单信息</Text>
        <View className={styles.orderInfo}>
          <View className={styles.orderRow}>
            <Text className={styles.orderLabel}>订单编号</Text>
            <Text className={styles.orderValue}>{orderId || 'ORD20260608001'}</Text>
          </View>
          <View className={styles.orderRow}>
            <Text className={styles.orderLabel}>下单时间</Text>
            <Text className={styles.orderValue}>2026-06-08 14:30:25</Text>
          </View>
          <View className={styles.orderRow}>
            <Text className={styles.orderLabel}>会员等级</Text>
            <Text className={styles.orderValue}>黄金会员</Text>
          </View>
          <View className={styles.orderRow}>
            <Text className={styles.orderLabel}>获得积分</Text>
            <Text className={styles.orderValue}>{Math.floor(finalPrice)}积分</Text>
          </View>
        </View>
      </View>

      {/* 底部操作按钮 */}
      <View className={styles.actionButtons}>
        {orderStatus === 'paid' && (
          <>
            <Button className={`${styles.actionBtn} ${styles.secondaryBtn}`} onClick={handleRefund}>
              申请退款
            </Button>
            <Button className={`${styles.actionBtn} ${styles.primaryBtn}`} onClick={handleReview}>
              评价订单
            </Button>
          </>
        )}
        {orderStatus === 'completed' && (
          <>
            <Button className={`${styles.actionBtn} ${styles.secondaryBtn}`} onClick={handleRefund}>
              申请售后
            </Button>
            <Button className={`${styles.actionBtn} ${styles.primaryBtn}`} onClick={handleReview}>
              再来一单
            </Button>
          </>
        )}
      </View>
    </ScrollView>
  );
};

export default OrderDetailPage;
