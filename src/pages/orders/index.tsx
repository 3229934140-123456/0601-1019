import React, { useState, useMemo } from 'react';
import { View, Text, ScrollView, Image, Button } from '@tarojs/components';
import Taro, { useRouter } from '@tarojs/taro';
import classnames from 'classnames';
import { useUser } from '@/store/user-context';
import EmptyState from '@/components/EmptyState';
import styles from './index.module.scss';

type TabType = 'all' | 'paid' | 'completed';

const OrdersPage: React.FC = () => {
  const router = useRouter();
  const { status = 'all' } = router.params;
  const { orders } = useUser();

  const [activeTab, setActiveTab] = useState<TabType>(status as TabType || 'all');

  const filteredOrders = useMemo(() => {
    switch (activeTab) {
      case 'paid':
        return orders.filter(o => o.status === 'paid');
      case 'completed':
        return orders.filter(o => o.status === 'completed');
      case 'all':
      default:
        return orders;
    }
  }, [orders, activeTab]);

  const tabs = [
    { key: 'all' as const, label: '全部' },
    { key: 'paid' as const, label: '待取货' },
    { key: 'completed' as const, label: '已完成' }
  ];

  const handleTabChange = (tab: TabType) => {
    setActiveTab(tab);
  };

  const handleOrderClick = (orderId: string) => {
    Taro.navigateTo({
      url: `/pages/order-detail/index?orderId=${orderId}`
    });
  };

  const handleGoShopping = () => {
    Taro.switchTab({ url: '/pages/index/index' });
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case 'pending': return '待支付';
      case 'paid': return '待取货';
      case 'completed': return '已完成';
      case 'refunded': return '已退款';
      default: return status;
    }
  };

  const getStatusClass = (status: string) => {
    switch (status) {
      case 'pending': return styles.statusPending;
      case 'paid': return styles.statusPaid;
      case 'completed': return styles.statusCompleted;
      case 'refunded': return styles.statusRefunded;
      default: return '';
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
            onClick={() => handleTabChange(tab.key)}
          >
            {tab.label}
          </View>
        ))}
      </View>

      {/* 订单列表 */}
      <ScrollView className={styles.orderList} scrollY>
        {filteredOrders.length > 0 ? (
          filteredOrders.map(order => (
            <View
              key={order.id}
              className={styles.orderCard}
              onClick={() => handleOrderClick(order.id)}
            >
              {/* 订单头部 */}
              <View className={styles.orderHeader}>
                <Text className={styles.orderNo}>订单号：{order.orderNo}</Text>
                <Text className={classnames(styles.orderStatus, getStatusClass(order.status))}>
                  {getStatusText(order.status)}
                </Text>
              </View>

              {/* 商品列表 */}
              <View className={styles.goodsList}>
                {order.items.slice(0, 3).map(item => (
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
                      <Text className={styles.price}>¥{item.product.price.toFixed(2)}</Text>
                      <Text className={styles.quantity}>x{item.quantity}</Text>
                    </View>
                  </View>
                ))}
                {order.items.length > 3 && (
                  <Text className={styles.moreGoods}>...共{order.items.length}件商品</Text>
                )}
              </View>

              {/* 订单底部 */}
              <View className={styles.orderFooter}>
                <Text className={styles.orderTime}>{order.createTime}</Text>
                <View className={styles.orderTotal}>
                  <Text className={styles.totalLabel}>实付：</Text>
                  <Text className={styles.totalPrice}>¥{order.finalPrice.toFixed(2)}</Text>
                </View>
              </View>

              {/* 操作按钮 */}
              {(order.status === 'paid' || order.status === 'completed') && (
                <View className={styles.orderActions}>
                  {order.status === 'paid' && (
                    <Button className={classnames(styles.actionBtn, styles.primaryBtn)}>
                      查看取货码
                    </Button>
                  )}
                  {order.status === 'completed' && (
                    <Button
                      className={classnames(styles.actionBtn, styles.secondaryBtn)}
                      onClick={(e) => {
                        e.stopPropagation();
                        Taro.navigateTo({
                          url: `/pages/after-sales/index?orderId=${order.id}&type=refund`
                        });
                      }}
                    >
                      申请售后
                    </Button>
                  )}
                  <Button
                    className={classnames(styles.actionBtn, styles.primaryBtn)}
                    onClick={(e) => {
                      e.stopPropagation();
                      Taro.navigateTo({
                        url: `/pages/order-detail/index?orderId=${order.id}`
                      });
                    }}
                  >
                    查看详情
                  </Button>
                </View>
              )}
            </View>
          ))
        ) : (
          <View className={styles.emptyWrapper}>
            <EmptyState
              icon="📦"
              title="暂无订单"
              description="快去选购心仪的商品吧"
              buttonText="去逛逛"
              onButtonClick={handleGoShopping}
            />
          </View>
        )}
      </ScrollView>
    </View>
  );
};

export default OrdersPage;
