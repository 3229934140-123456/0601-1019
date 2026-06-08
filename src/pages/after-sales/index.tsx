import React, { useState, useEffect, useMemo } from 'react';
import { View, Text, Button, ScrollView, Textarea, Image } from '@tarojs/components';
import Taro, { useRouter } from '@tarojs/taro';
import classnames from 'classnames';
import { useUser } from '@/store/user-context';
import { Order } from '@/types';
import styles from './index.module.scss';

type TabType = 'record' | 'apply';
type RefundReason = '质量问题' | '不想要了' | '商品错发' | '商品过期' | '其他原因';

const refundReasons: RefundReason[] = [
  '质量问题',
  '不想要了',
  '商品错发',
  '商品过期',
  '其他原因'
];

const AfterSalesPage: React.FC = () => {
  const router = useRouter();
  const { orderId, type } = router.params;
  const { afterSales, addAfterSale, orders } = useUser();

  const getInitialTab = (): TabType => {
    if (type === 'refund') return 'apply';
    if (router.params.tab === 'record') return 'record';
    if (router.params.tab === 'apply') return 'apply';
    return 'record';
  };

  const [activeTab, setActiveTab] = useState<TabType>(getInitialTab());
  const [selectedReason, setSelectedReason] = useState<RefundReason | ''>('');
  const [description, setDescription] = useState('');
  const [currentOrderId, setCurrentOrderId] = useState(orderId || '');
  const [showOrderPicker, setShowOrderPicker] = useState(false);

  const refundableOrders = useMemo(() => {
    return orders.filter(o => o.status === 'paid' || o.status === 'completed');
  }, [orders]);

  const selectedOrder = useMemo(() => {
    if (!currentOrderId) return null;
    return orders.find(o => o.id === currentOrderId) || null;
  }, [currentOrderId, orders]);

  const hasPendingRefund = useMemo(() => {
    if (!currentOrderId) return false;
    return afterSales.some(
      a => a.orderId === currentOrderId && (a.status === 'pending' || a.status === 'processing')
    );
  }, [currentOrderId, afterSales]);

  useEffect(() => {
    if (orderId) {
      setCurrentOrderId(orderId);
    }
  }, [orderId]);

  const handleTabChange = (tab: TabType) => {
    setActiveTab(tab);
  };

  const handleSelectReason = (reason: RefundReason) => {
    setSelectedReason(reason);
  };

  const handleSelectOrder = () => {
    if (refundableOrders.length === 0) {
      Taro.showToast({ title: '暂无可退款的订单', icon: 'none' });
      return;
    }
    setShowOrderPicker(true);
  };

  const handlePickOrder = (order: Order) => {
    const hasPending = afterSales.some(
      a => a.orderId === order.id && (a.status === 'pending' || a.status === 'processing')
    );
    if (hasPending) {
      Taro.showToast({ title: '该订单已有售后申请处理中', icon: 'none' });
      return;
    }
    setCurrentOrderId(order.id);
    setShowOrderPicker(false);
  };

  const handleCancelPick = () => {
    setShowOrderPicker(false);
  };

  const handleSubmit = () => {
    if (!selectedReason) {
      Taro.showToast({ title: '请选择退款原因', icon: 'none' });
      return;
    }
    if (!description.trim()) {
      Taro.showToast({ title: '请填写退款说明', icon: 'none' });
      return;
    }
    if (!currentOrderId || !selectedOrder) {
      Taro.showToast({ title: '请选择订单', icon: 'none' });
      return;
    }
    if (hasPendingRefund) {
      Taro.showToast({ title: '该订单已有售后申请处理中', icon: 'none' });
      return;
    }

    const afterSaleItem = {
      id: `AS${Date.now()}`,
      orderId: currentOrderId,
      orderNo: selectedOrder.orderNo,
      reason: selectedReason,
      description: description.trim(),
      status: 'pending' as const,
      createTime: new Date().toLocaleString()
    };

    addAfterSale(afterSaleItem);
    Taro.showToast({ title: '提交成功', icon: 'success' });

    setTimeout(() => {
      setActiveTab('record');
      setSelectedReason('');
      setDescription('');
    }, 1000);
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case 'pending': return '处理中';
      case 'processing': return '处理中';
      case 'completed': return '已完成';
      case 'rejected': return '已拒绝';
      default: return '处理中';
    }
  };

  const getStatusClass = (status: string) => {
    switch (status) {
      case 'pending':
      case 'processing':
        return styles.statusPending;
      case 'completed':
        return styles.statusSuccess;
      case 'rejected':
        return styles.statusRejected;
      default:
        return styles.statusPending;
    }
  };

  return (
    <View className={styles.page}>
      {/* 标签栏 */}
      <View className={styles.tabs}>
        <View
          className={classnames(styles.tab, activeTab === 'record' && styles.active)}
          onClick={() => handleTabChange('record')}
        >
          售后记录
        </View>
        <View
          className={classnames(styles.tab, activeTab === 'apply' && styles.active)}
          onClick={() => handleTabChange('apply')}
        >
          申请售后
        </View>
      </View>

      {/* 售后记录列表 */}
      {activeTab === 'record' && (
        <ScrollView className={styles.recordList} scrollY>
          {afterSales.length > 0 ? (
            afterSales.map(item => (
              <View key={item.id} className={styles.recordCard}>
                <View className={styles.recordHeader}>
                  <Text className={styles.recordOrderNo}>订单号：{item.orderNo}</Text>
                  <Text className={classnames(styles.statusBadge, getStatusClass(item.status))}>
                    {getStatusText(item.status)}
                  </Text>
                </View>

                <View className={styles.recordContent}>
                  <Text className={styles.recordReason}>退款原因：{item.reason}</Text>
                  <Text className={styles.recordDesc}>{item.description}</Text>
                </View>

                <View className={styles.recordFooter}>
                  <Text className={styles.recordTime}>申请时间：{item.createTime}</Text>
                </View>
              </View>
            ))
          ) : (
            <View className={styles.emptyRecord}>
              <Text className={styles.emptyIcon}>📋</Text>
              <Text className={styles.emptyText}>暂无售后记录</Text>
              <Button className={styles.emptyBtn} onClick={() => setActiveTab('apply')}>
                申请售后
              </Button>
            </View>
          )}
        </ScrollView>
      )}

      {/* 申请售后 */}
      {activeTab === 'apply' && (
        <ScrollView className={styles.applyForm} scrollY>
          {/* 选择订单 */}
          <View className={styles.formSection}>
            <Text className={styles.sectionTitle}>选择订单</Text>
            <View className={styles.orderSelector} onClick={handleSelectOrder}>
              <View className={styles.orderPreview}>
                {selectedOrder ? (
                  <>
                    <Text className={styles.orderPreviewNo}>订单号：{selectedOrder.orderNo}</Text>
                    {selectedOrder.items.slice(0, 2).map(item => (
                      <View key={item.product.id} className={styles.orderPreviewItem}>
                        <Text className={styles.orderPreviewName}>{item.product.name}</Text>
                        <Text className={styles.orderPreviewQty}>x{item.quantity}</Text>
                      </View>
                    ))}
                    {selectedOrder.items.length > 2 && (
                      <Text className={styles.orderMore}>...共{selectedOrder.items.length}件商品</Text>
                    )}
                    <Text className={styles.orderAmount}>
                      实付金额：¥{selectedOrder.finalPrice.toFixed(2)}
                    </Text>
                  </>
                ) : (
                  <Text className={styles.orderPlaceholder}>请选择要售后的订单</Text>
                )}
              </View>
              <Text className={styles.selectorArrow}>›</Text>
            </View>
            {hasPendingRefund && (
              <Text className={styles.refundTip}>该订单已有售后申请处理中</Text>
            )}
          </View>

          {/* 退款原因 */}
          <View className={styles.formSection}>
            <Text className={styles.sectionTitle}>退款原因</Text>
            <View className={styles.reasonList}>
              {refundReasons.map(reason => (
                <View
                  key={reason}
                  className={classnames(
                    styles.reasonItem,
                    selectedReason === reason && styles.reasonItemActive
                  )}
                  onClick={() => handleSelectReason(reason)}
                >
                  <Text className={styles.reasonText}>{reason}</Text>
                  {selectedReason === reason && (
                    <Text className={styles.reasonCheck}>✓</Text>
                  )}
                </View>
              ))}
            </View>
          </View>

          {/* 退款说明 */}
          <View className={styles.formSection}>
            <Text className={styles.sectionTitle}>退款说明</Text>
            <Textarea
              className={styles.descTextarea}
              placeholder="请详细描述您的问题，以便我们更好地为您处理..."
              value={description}
              onInput={(e) => setDescription(e.detail.value)}
              maxlength={500}
            />
            <Text className={styles.charCount}>{description.length}/500</Text>
          </View>

          {/* 提交按钮 */}
          <View className={styles.submitSection}>
            <Button
              className={classnames(styles.submitBtn, hasPendingRefund && styles.submitBtnDisabled)}
              onClick={handleSubmit}
              disabled={hasPendingRefund}
            >
              {hasPendingRefund ? '已有售后申请' : '提交申请'}
            </Button>
          </View>
        </ScrollView>
      )}

      {/* 订单选择弹窗 */}
      {showOrderPicker && (
        <View className={styles.orderPickerModal}>
          <View className={styles.orderPickerContent}>
            <View className={styles.pickerHeader}>
              <Text className={styles.pickerTitle}>选择订单</Text>
              <Text className={styles.pickerClose} onClick={handleCancelPick}>×</Text>
            </View>
            <ScrollView className={styles.pickerList} scrollY>
              {refundableOrders.length > 0 ? (
                refundableOrders.map(order => {
                  const hasPending = afterSales.some(
                    a => a.orderId === order.id && (a.status === 'pending' || a.status === 'processing')
                  );
                  return (
                    <View
                      key={order.id}
                      className={classnames(
                        styles.pickerItem,
                        currentOrderId === order.id && styles.pickerItemSelected,
                        hasPending && styles.pickerItemDisabled
                      )}
                      onClick={() => !hasPending && handlePickOrder(order)}
                    >
                      <View className={styles.pickerItemHeader}>
                        <Text className={styles.pickerOrderNo}>{order.orderNo}</Text>
                        <Text className={styles.pickerAmount}>¥{order.finalPrice.toFixed(2)}</Text>
                      </View>
                      <View className={styles.pickerItemGoods}>
                        {order.items.slice(0, 3).map(item => (
                          <Image
                            key={item.product.id}
                            className={styles.pickerGoodsImg}
                            src={item.product.image}
                            mode="aspectFill"
                          />
                        ))}
                        {order.items.length > 3 && (
                          <Text className={styles.pickerMore}>+{order.items.length - 3}</Text>
                        )}
                      </View>
                      {hasPending && (
                        <Text className={styles.pickerItemTip}>售后处理中</Text>
                      )}
                    </View>
                  );
                })
              ) : (
                <View className={styles.emptyPicker}>
                  <Text className={styles.emptyPickerText}>暂无可退款的订单</Text>
                </View>
              )}
            </ScrollView>
          </View>
        </View>
      )}
    </View>
  );
};

export default AfterSalesPage;
