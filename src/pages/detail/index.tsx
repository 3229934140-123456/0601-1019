import React, { useState, useEffect, useMemo } from 'react';
import { View, Text, Image, Button } from '@tarojs/components';
import Taro, { useRouter } from '@tarojs/taro';
import classnames from 'classnames';
import { useCart } from '@/store/cart-context';
import { useUser } from '@/store/user-context';
import { getProductById } from '@/data/products';
import { Product } from '@/types';
import styles from './index.module.scss';

const DetailPage: React.FC = () => {
  const router = useRouter();
  const { addItem } = useCart();
  const { isFavorite: checkFavorite, addFavorite, removeFavorite } = useUser();
  const [product, setProduct] = useState<Product | null>(null);

  const isFavorite = useMemo(() => {
    if (!product) return false;
    return checkFavorite(product.id);
  }, [product, checkFavorite]);

  useEffect(() => {
    const { id } = router.params;
    if (id) {
      const found = getProductById(id);
      if (found) {
        setProduct(found);
        console.log('[Detail] load product', found.name);
      } else {
        console.error('[Detail] product not found', id);
        Taro.showToast({ title: '商品不存在', icon: 'none' });
      }
    }
  }, [router.params]);

  const handleAddToCart = () => {
    if (!product) return;
    if (product.stock <= 0) {
      Taro.showToast({ title: '暂无库存', icon: 'none' });
      return;
    }
    addItem(product);
    Taro.showToast({ title: '已加入购物车', icon: 'success' });
  };

  const handleBuyNow = () => {
    if (!product) return;
    if (product.stock <= 0) {
      Taro.showToast({ title: '暂无库存', icon: 'none' });
      return;
    }
    addItem(product);
    Taro.navigateTo({ url: '/pages/checkout/index' });
  };

  const handleToggleFavorite = () => {
    if (!product) return;

    if (isFavorite) {
      removeFavorite(product.id);
      Taro.showToast({ title: '已取消收藏', icon: 'success' });
    } else {
      addFavorite(product);
      Taro.showToast({ title: '已收藏', icon: 'success' });
    }
  };

  const getStockStatus = () => {
    if (!product) return { text: '', className: '' };
    if (product.stock === 0) {
      return { text: '暂无库存', className: styles.stockLow };
    }
    if (product.stock < 10) {
      return { text: `库存紧张 (仅剩${product.stock}件)`, className: styles.stockWarning };
    }
    return { text: `${product.stock}件`, className: '' };
  };

  if (!product) {
    return (
      <View className={styles.page}>
        <Text>加载中...</Text>
      </View>
    );
  }

  const stockStatus = getStockStatus();

  return (
    <View className={styles.page}>
      {/* 商品图片 */}
      <Image
        className={styles.productImage}
        src={product.image}
        mode="aspectFill"
      />

      {/* 商品基本信息 */}
      <View className={styles.productInfo}>
        <View className={styles.priceRow}>
          <Text className={styles.priceSymbol}>¥</Text>
          <Text className={styles.priceValue}>{product.price.toFixed(2)}</Text>
          {product.originalPrice && product.originalPrice > product.price && (
            <Text className={styles.originalPrice}>
              ¥{product.originalPrice.toFixed(2)}
            </Text>
          )}
          {product.discount && (
            <View className={styles.discountTag}>{product.discount}</View>
          )}
        </View>

        <Text className={styles.productName}>{product.name}</Text>
        <Text className={styles.productDesc}>{product.description}</Text>

        <View className={styles.tagsRow}>
          <View className={styles.tag}>月售 {product.sales || 0}+</View>
          {product.isNearExpiry && (
            <View className={classnames(styles.tag, styles.tagNearExpiry)}>
              临期特惠
            </View>
          )}
        </View>
      </View>

      {/* 商品规格 */}
      <View className={styles.specSection}>
        <Text className={styles.sectionTitle}>商品信息</Text>
        <View className={styles.specList}>
          <View className={styles.specItem}>
            <Text className={styles.specLabel}>规格</Text>
            <Text className={styles.specValue}>{product.spec}</Text>
          </View>
          <View className={styles.specItem}>
            <Text className={styles.specLabel}>保质期</Text>
            <Text className={styles.specValue}>{product.shelfLife}</Text>
          </View>
          {product.isNearExpiry && product.expiryDays && (
            <View className={styles.specItem}>
              <Text className={styles.specLabel}>临期提示</Text>
              <Text className={classnames(styles.specValue, styles.stockWarning)}>
                还剩 {product.expiryDays} 天到期
              </Text>
            </View>
          )}
          <View className={styles.specItem}>
            <Text className={styles.specLabel}>库存</Text>
            <Text className={classnames(styles.specValue, stockStatus.className)}>
              {stockStatus.text}
            </Text>
          </View>
          <View className={styles.specItem}>
            <Text className={styles.specLabel}>分类</Text>
            <Text className={styles.specValue}>{product.category}</Text>
          </View>
          <View className={styles.specItem}>
            <Text className={styles.specLabel}>条码</Text>
            <Text className={styles.specValue}>{product.barcode}</Text>
          </View>
        </View>
      </View>

      {/* 底部操作栏 */}
      <View className={styles.bottomBar}>
        <View className={styles.bottomIconButtons}>
          <View
            className={classnames(
              styles.iconButton,
              isFavorite && styles.iconActive
            )}
            onClick={handleToggleFavorite}
          >
            <Text className={styles.icon}>{isFavorite ? '❤️' : '🤍'}</Text>
            <Text className={styles.iconText}>收藏</Text>
          </View>
          <View className={styles.iconButton}>
            <Text className={styles.icon}>🏪</Text>
            <Text className={styles.iconText}>门店</Text>
          </View>
        </View>

        <View className={styles.actionButtons}>
          <Button
            className={classnames(styles.actionButton, styles.addCartButton)}
            onClick={handleAddToCart}
          >
            加入购物车
          </Button>
          <Button
            className={classnames(styles.actionButton, styles.buyNowButton)}
            onClick={handleBuyNow}
          >
            立即购买
          </Button>
        </View>
      </View>
    </View>
  );
};

export default DetailPage;
