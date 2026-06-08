import React from 'react';
import { View, Text, Image } from '@tarojs/components';
import classnames from 'classnames';
import { CartItem as CartItemType } from '@/types';
import styles from './index.module.scss';

interface CartItemProps {
  item: CartItemType;
  onIncrease: (productId: string) => void;
  onDecrease: (productId: string) => void;
  onRemove: (productId: string) => void;
  showDelete?: boolean;
}

const CartItem: React.FC<CartItemProps> = ({
  item,
  onIncrease,
  onDecrease,
  onRemove,
  showDelete = true
}) => {
  const { product, quantity } = item;
  const isMaxQuantity = quantity >= product.stock;

  return (
    <View className={styles.cartItem}>
      <Image
        className={styles.productImage}
        src={product.image}
        mode="aspectFill"
      />

      <View className={styles.itemInfo}>
        <Text className={styles.productName}>{product.name}</Text>
        <Text className={styles.productSpec}>{product.spec}</Text>

        {product.isNearExpiry && (
          <View className={styles.expiryTag}>
            临期 · 还剩{product.expiryDays}天
          </View>
        )}

        <View className={styles.bottomRow}>
          <View className={styles.priceWrapper}>
            <Text className={styles.priceSymbol}>¥</Text>
            <Text className={styles.priceValue}>
              {product.price.toFixed(2)}
            </Text>
          </View>

          <View className={styles.quantityControl}>
            <View
              className={classnames(
                styles.quantityButton,
                quantity <= 1 && styles.quantityButtonDisabled
              )}
              onClick={() => quantity > 1 && onDecrease(product.id)}
            >
              <Text className={styles.quantityButtonText}>-</Text>
            </View>

            <Text className={styles.quantityValue}>{quantity}</Text>

            <View
              className={classnames(
                styles.quantityButton,
                isMaxQuantity && styles.quantityButtonDisabled
              )}
              onClick={() => !isMaxQuantity && onIncrease(product.id)}
            >
              <Text className={styles.quantityButtonText}>+</Text>
            </View>
          </View>
        </View>
      </View>

      {showDelete && (
        <View
          className={styles.deleteButton}
          onClick={() => onRemove(product.id)}
        >
          <Text className={styles.deleteButtonText}>删除</Text>
        </View>
      )}
    </View>
  );
};

export default CartItem;
