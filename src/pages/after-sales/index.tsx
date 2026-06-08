import React, { useState, useEffect } from 'react';
import { View, Text, Button, ScrollView, Textarea } from '@tarojs/components';
import Taro, { useRouter } from '@tarojs/taro';
import classnames from 'classnames';
import { useUser } from '@/store/user-context';
import { products } from '@/data/products';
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
  const { afterSales, addAfterSale } = useUser();

  const [activeTab, setActiveTab] = useState<TabType>(type === 'refund' ? 'apply' : 'record');
  const [selectedReason, setSelectedReason] = useState<RefundReason | ''>('');
  const [description, setDescription] = useState('');
  const [currentOrderId, setCurrentOrderId] = useState(orderId || '');
  const [currentOrderNo] = useState(orderId || 'ORD20260608001');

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
    Taro.showToast({ title: '选择订单功能开发中', icon: 'none' });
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
    if (!currentOrderId) {
      Taro.showToast({ title: '请选择订单', icon: 'none' });
      return;
    }

    const afterSaleItem = {
      id: `AS${Date.now()}`,
      orderId: currentOrderId,
      orderNo: currentOrderNo,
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

  const mockOrderItem = {
    product: products[0],
    quantity: 2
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
                <Text className={styles.orderPreviewNo}>
                  {currentOrderId ? `订单号：${currentOrderNo}` : '请选择要售后的订单'}
                </Text>
                {currentOrderId && (
                  <View className={styles.orderPreviewItem}>
                    <Text className={styles.orderPreviewName}>{mockOrderItem.product.name}</Text>
                    <Text className={styles.orderPreviewQty}>x{mockOrderItem.quantity}</Text>
                  </View>
                )}
              </View>
              <Text className={styles.selectorArrow}>›</Text>
            </View>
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
            <Button className={styles.submitBtn} onClick={handleSubmit}>
              提交申请
            </Button>
          </View>
        </ScrollView>
      )}
    </View>
  );
};

export default AfterSalesPage;
