import React, { useState } from 'react';
import { View, ScrollView } from '@tarojs/components';
import Taro from '@tarojs/taro';
import { useCart } from '@/store/cart-context';
import ProductCard from '@/components/ProductCard';
import EmptyState from '@/components/EmptyState';
import { products } from '@/data/products';
import { Product } from '@/types';
import styles from './index.module.scss';

const FavoritesPage: React.FC = () => {
  const { addItem } = useCart();
  const [favorites, setFavorites] = useState<Product[]>(products.slice(0, 6));

  const handleAddToCart = (product: Product) => {
    addItem(product);
    Taro.showToast({ title: '已加入购物车', icon: 'success' });
  };

  const handleRemoveFavorite = (productId: string) => {
    Taro.showModal({
      title: '提示',
      content: '确定取消收藏吗？',
      success: (res) => {
        if (res.confirm) {
          setFavorites(prev => prev.filter(p => p.id !== productId));
          Taro.showToast({ title: '已取消收藏', icon: 'success' });
        }
      }
    });
  };

  const handleGoShopping = () => {
    Taro.switchTab({ url: '/pages/index/index' });
  };

  return (
    <ScrollView className={styles.page} scrollY>
      {favorites.length > 0 ? (
        <View className={styles.productGrid}>
          {favorites.map(product => (
            <ProductCard
              key={product.id}
              product={product}
              onAdd={handleAddToCart}
            />
          ))}
        </View>
      ) : (
        <View className={styles.emptyWrapper}>
          <EmptyState
            icon="❤️"
            title="暂无收藏"
            description="快去收藏心仪的商品吧"
            buttonText="去逛逛"
            onButtonClick={handleGoShopping}
          />
        </View>
      )}
    </ScrollView>
  );
};

export default FavoritesPage;
