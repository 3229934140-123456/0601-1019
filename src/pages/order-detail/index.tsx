import React, { useState, useEffect } from 'react';
import { View, Text, Image, Button, ScrollView, Textarea } from '@tarojs/components';
import Taro, { useRouter } from '@tarojs/taro';
import classnames from 'classnames';
import { useUser } from '@/store/user-context';
import { products } from '@/data/products';
import { CartItem } from '@/types';
import styles from './index.module.scss';

const OrderDetailPage: React.FC = () => {
  const router = useRouter();
  const { orderId } = router.params;
  const { orders, hasReview, getReview, addReview, afterSales } = useUser();

  const [showReviewModal, setShowReviewModal] = useState(false);
  const [rating, setRating] = useState(5);
  const [reviewContent, setReviewContent] = useState('');
  const [isReviewed, setIsReviewed] = useState(false);
  const [reviewData, setReviewData] = useState<{ rating: number; content: string; time: string } | null>(null);

  const order = orders.find(o => o.id === orderId);

  const orderItems = order?.items || products.slice(0, 2).map(p => ({
    product: p,
    quantity: 1
  }));

  const totalPrice = order?.totalPrice || orderItems.reduce(
    (sum, item) => sum + item.product.price * item.quantity,
    0
  );
  const discountPrice = order?.discountPrice || (totalPrice >= 30 ? 5 : 0);
  const finalPrice = order?.finalPrice || (totalPrice - discountPrice);
  const orderStatus = order?.status || 'completed';
  const orderNo = order?.orderNo || orderId || 'ORD20260608001';
  const createTime = order?.createTime || '2026-06-08 14:30:00';
  const deliveryType = order?.deliveryType || 'takeaway';

  const oid = orderId || 'ORD20260608001';
  const orderAfterSales = afterSales.filter(a => a.orderId === oid);
  const hasPendingRefund = orderAfterSales.some(
    a => a.status === 'pending' || a.status === 'processing'
  );
  const latestAfterSale = orderAfterSales.length > 0 ? orderAfterSales[0] : null;

  useEffect(() => {
    const oid = orderId || 'ORD20260608001';
    if (hasReview(oid)) {
      setIsReviewed(true);
      setReviewData(getReview(oid) || null);
    }
  }, [orderId, hasReview, getReview]);

  const handleRefund = () => {
    if (hasPendingRefund) {
      Taro.showToast({ title: '该订单已有售后申请处理中', icon: 'none' });
      return;
    }
    console.log('[OrderDetail] go to refund');
    Taro.navigateTo({
      url: `/pages/after-sales/index?orderId=${oid}&type=refund`
    });
  };

  const handleReview = () => {
    if (isReviewed) {
      Taro.showToast({ title: '您已评价过此订单', icon: 'none' });
      return;
    }
    setShowReviewModal(true);
  };

  const handleSubmitReview = () => {
    if (rating === 0) {
      Taro.showToast({ title: '请选择评分', icon: 'none' });
      return;
    }
    if (!reviewContent.trim()) {
      Taro.showToast({ title: '请填写评价内容', icon: 'none' });
      return;
    }

    const oid = orderId || 'ORD20260608001';
    addReview(oid, rating, reviewContent.trim());
    setIsReviewed(true);
    setReviewData({
      rating,
      content: reviewContent.trim(),
      time: new Date().toLocaleString()
    });
    setShowReviewModal(false);
    setRating(5);
    setReviewContent('');
    Taro.showToast({ title: '评价成功', icon: 'success' });
  };

  const handleReceipt = () => {
    Taro.showToast({ title: '电子小票已保存', icon: 'success' });
  };

  const statusConfig: Record<string, { icon: string; title: string; desc: string; headerClass?: string }> = {
    pending: { icon: '💳', title: '待支付', desc: '请尽快完成支付' },
    paid: { icon: '✅', title: '支付成功', desc: '请到店取货或等待配送' },
    completed: { icon: '🎉', title: '已完成', desc: '感谢您的惠顾' },
    refunded: { icon: '↩️', title: '已退款', desc: '退款已退回原账户' }
  };

  const status = statusConfig[orderStatus] || statusConfig.paid;

  const renderStars = (count: number, interactive = false, size = 'normal') => {
    const stars = [];
    for (let i = 1; i <= 5; i++) {
      stars.push(
        <Text
          key={i}
          className={classnames(
            size === 'small' ? styles.starSmall : styles.star,
            i <= count && styles.starActive
          )}
          onClick={() => interactive && setRating(i)}
        >
          {i <= count ? '★' : '☆'}
        </Text>
      );
    }
    return stars;
  };

  return (
    <View className={styles.page}>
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
            <Text className={styles.infoValue}>{deliveryType === 'pickup' ? '门店自提' : '店内带走'}</Text>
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
          {orderItems.map(item => (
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

      {/* 售后状态 */}
      {latestAfterSale && (
        <View className={styles.section}>
          <Text className={styles.sectionTitle}>售后进度</Text>
          <View className={styles.afterSaleCard}>
            <View className={styles.afterSaleHeader}>
              <Text className={styles.afterSaleStatus}>
                {latestAfterSale.status === 'pending' || latestAfterSale.status === 'processing'
                  ? '🔄 处理中'
                  : latestAfterSale.status === 'completed'
                    ? '✅ 已完成'
                    : '❌ 已拒绝'}
              </Text>
              <Text className={styles.afterSaleTime}>{latestAfterSale.createTime}</Text>
            </View>
            <View className={styles.afterSaleContent}>
              <Text className={styles.afterSaleReason}>
                退款原因：{latestAfterSale.reason}
              </Text>
              <Text className={styles.afterSaleDesc}>{latestAfterSale.description}</Text>
            </View>
            <View className={styles.afterSaleBtnRow}>
              <Button
                className={classnames(styles.afterSaleBtn, styles.afterSaleBtnOutline)}
                onClick={() => Taro.navigateTo({ url: '/pages/after-sales/index?tab=record' })}
              >
                查看详情
              </Button>
            </View>
          </View>
        </View>
      )}

      {/* 评价展示（已评价时显示） */}
      {isReviewed && reviewData && (
        <View className={styles.section}>
          <Text className={styles.sectionTitle}>我的评价</Text>
          <View className={styles.reviewDisplay}>
            <View className={styles.reviewStars}>
              {renderStars(reviewData.rating, false, 'small')}
            </View>
            <Text className={styles.reviewContent}>{reviewData.content}</Text>
            <Text className={styles.reviewTime}>{reviewData.time}</Text>
          </View>
        </View>
      )}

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
            <Text>{orderNo}</Text>
          </View>
          <View className={styles.receiptLine}>
            <Text>下单时间</Text>
            <Text>{createTime}</Text>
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
            <Text className={styles.orderValue}>{orderNo}</Text>
          </View>
          <View className={styles.orderRow}>
            <Text className={styles.orderLabel}>下单时间</Text>
            <Text className={styles.orderValue}>{createTime}</Text>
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
        {(orderStatus === 'paid' || orderStatus === 'completed') && (
          <>
            <Button
              className={classnames(
                styles.actionBtn,
                hasPendingRefund ? styles.disabledBtn : styles.secondaryBtn
              )}
              onClick={handleRefund}
              disabled={hasPendingRefund}
            >
              {hasPendingRefund ? '退款处理中' : '申请退款'}
            </Button>
            <Button
              className={classnames(
                styles.actionBtn,
                isReviewed ? styles.secondaryBtn : styles.primaryBtn
              )}
              onClick={handleReview}
            >
              {isReviewed ? '查看评价' : '评价订单'}
            </Button>
          </>
        )}
      </View>

      {/* 评价弹窗 */}
      {showReviewModal && (
        <View className={styles.reviewModal} onClick={() => setShowReviewModal(false)}>
          <View className={styles.reviewModalContent} onClick={(e) => e.stopPropagation()}>
            <Text className={styles.reviewModalTitle}>评价订单</Text>

            <View className={styles.ratingSection}>
              <Text className={styles.ratingLabel}>服务评分</Text>
              <View className={styles.starsRow}>
                {renderStars(rating, true)}
              </View>
              <Text className={styles.ratingText}>
                {rating === 1 && '非常差'}
                {rating === 2 && '比较差'}
                {rating === 3 && '一般'}
                {rating === 4 && '比较满意'}
                {rating === 5 && '非常满意'}
              </Text>
            </View>

            <View className={styles.textareaSection}>
              <Text className={styles.textareaLabel}>评价内容</Text>
              <Textarea
                className={styles.reviewTextarea}
                placeholder="请输入您的评价，分享购物体验..."
                value={reviewContent}
                onInput={(e) => setReviewContent(e.detail.value)}
                maxlength={200}
              />
              <Text className={styles.charCount}>{reviewContent.length}/200</Text>
            </View>

            <View className={styles.modalButtons}>
              <Button
                className={`${styles.modalBtn} ${styles.modalCancelBtn}`}
                onClick={() => setShowReviewModal(false)}
              >
                取消
              </Button>
              <Button
                className={`${styles.modalBtn} ${styles.modalSubmitBtn}`}
                onClick={handleSubmitReview}
              >
                提交评价
              </Button>
            </View>
          </View>
        </View>
      )}
    </View>
  );
};

export default OrderDetailPage;
