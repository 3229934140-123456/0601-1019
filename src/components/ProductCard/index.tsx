import React from 'react';
import { View, Text, Image } from '@tarojs/components';
import Taro from '@tarojs/taro';
import classnames from 'classnames';
import { Product } from '@/types';
import styles from './index.module.scss';

interface ProductCardProps {
  product: Product;
  type?: 'grid' | 'list';
  showAddButton?: boolean;
  onAdd?: (product: Product) => void;
}

const ProductCard: React.FC<ProductCardProps> = ({
  product,
  type = 'grid',
  showAddButton = true,
  onAdd
}) => {
  const handleClick = () => {
    console.log('[ProductCard] click', product.id);
    Taro.navigateTo({
      url: `/pages/detail/index?id=${product.id}`
    });
  };

  const handleAdd = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (product.stock <= 0) {
      Taro.showToast({ title: '暂无库存', icon: 'none' });
      return;
    }
    onAdd?.(product);
  };

  const isOutOfStock = product.stock <= 0;

  return (
    <View
      className={classnames(
        styles.productCard,
        type === 'list' && styles.listLayout,
        isOutOfStock && styles.outOfStock
      )}
      onClick={handleClick}
    >
      <View className={styles.imageWrapper}>
        <Image
          className={styles.productImage}
          src={product.image}
          mode="aspectFill"
        />
        {product.isNearExpiry && (
          <View className={styles.discountTag}>临期特惠</View>
        )}
        {isOutOfStock && (
          <View className={styles.soldOutMask}>
            <Text className={styles.soldOutText}>暂无库存</Text>
          </View>
        )}
      </View>

      <View className={styles.productInfo}>
        <Text className={styles.productName}>{product.name}</Text>
        <Text className={styles.productSpec}>{product.spec}</Text>

        <View className={styles.priceRow}>
          <View className={styles.priceWrapper}>
            <Text className={styles.priceSymbol}>¥</Text>
            <Text className={styles.priceValue}>{product.price.toFixed(2)}</Text>
          </View>
          {product.originalPrice && product.originalPrice > product.price && (
            <Text className={styles.originalPrice}>¥{product.originalPrice.toFixed(2)}</Text>
          )}
        </View>

        {type === 'list' && (
          <View className={styles.extraInfo}>
            <Text className={styles.stockText}>
              库存: {product.stock}件
            </Text>
          </View>
        )}

        {showAddButton && (
          <View
            className={classnames(
              styles.addButton,
              isOutOfStock && styles.addButtonDisabled
            )}
            onClick={handleAdd}
          >
            <Text className={styles.addButtonText}>+</Text>
          </View>
        )}
      </View>
    </View>
  );
};

export default ProductCard;
