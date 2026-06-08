import React, { useState } from 'react';
import {
  View,
  Text,
  Image,
  ScrollView,
  Swiper,
  SwiperItem
} from '@tarojs/components';
import Taro from '@tarojs/taro';
import { useCart } from '@/store/cart-context';
import ProductCard from '@/components/ProductCard';
import { banners, categories } from '@/data/categories';
import { getHotProducts, getNearExpiryProducts } from '@/data/products';
import { Product } from '@/types';
import styles from './index.module.scss';

const quickEntries = [
  { id: 'scan', icon: '📷', text: '扫码购物', path: '/pages/scan/index' },
  { id: 'coupon', icon: '🎫', text: '优惠券', path: '/pages/coupons/index' },
  { id: 'sale', icon: '🔥', text: '临期特惠', path: '' },
  { id: 'member', icon: '👑', text: '会员中心', path: '/pages/mine/index' }
];

const categoryIcons = ['🥤', '🍜', '🍪', '🥛', '🧴', '🍱', '🥬', '📦'];

const IndexPage: React.FC = () => {
  const { addItem } = useCart();
  const [searchKeyword, setSearchKeyword] = useState('');
  const hotProducts = getHotProducts();
  const nearExpiryProducts = getNearExpiryProducts();

  const handleSearch = () => {
    console.log('[Home] search', searchKeyword);
    Taro.navigateTo({
      url: `/pages/category/index?keyword=${encodeURIComponent(searchKeyword)}`
    });
  };

  const handleQuickEntry = (path: string) => {
    if (path) {
      console.log('[Home] quick entry', path);
      Taro.navigateTo({ url: path });
    } else {
      Taro.showToast({ title: '功能开发中', icon: 'none' });
    }
  };

  const handleCategoryClick = (categoryId: string) => {
    console.log('[Home] category click', categoryId);
    Taro.navigateTo({
      url: `/pages/category/index?categoryId=${categoryId}`
    });
  };

  const handleAddToCart = (product: Product) => {
    addItem(product);
    Taro.showToast({ title: '已加入购物车', icon: 'success' });
  };

  const handleScan = () => {
    console.log('[Home] scan');
    Taro.navigateTo({ url: '/pages/scan/index' });
  };

  const handleRefresh = () => {
    console.log('[Home] refresh');
    setTimeout(() => {
      Taro.stopPullDownRefresh();
    }, 1000);
  };

  return (
    <ScrollView
      className={styles.page}
      scrollY
      onPullDownRefresh={handleRefresh}
    >
      {/* 顶部搜索栏 */}
      <View className={styles.header}>
        <View className={styles.searchBar} onClick={handleSearch}>
          <Text className={styles.searchIcon}>🔍</Text>
          <Text className={styles.searchPlaceholder}>搜索商品名称</Text>
        </View>
      </View>

      {/* Banner轮播 */}
      <View className={styles.bannerSection}>
        <Swiper
          className={styles.banner}
          autoplay
          interval={3000}
          circular
          indicatorDots
          indicatorColor="rgba(255,255,255,0.5)"
          indicatorActiveColor="#fff"
        >
          {banners.map(banner => (
            <SwiperItem key={banner.id}>
              <Image
                className={styles.bannerImage}
                src={banner.image}
                mode="aspectFill"
              />
            </SwiperItem>
          ))}
        </Swiper>
      </View>

      {/* 快捷入口 */}
      <View className={styles.quickEntries}>
        {quickEntries.map(entry => (
          <View
            key={entry.id}
            className={styles.quickEntry}
            onClick={() => handleQuickEntry(entry.path)}
          >
            <View className={styles.quickEntryIcon}>{entry.icon}</View>
            <Text className={styles.quickEntryText}>{entry.text}</Text>
          </View>
        ))}
      </View>

      {/* 分类导航 */}
      <ScrollView className={styles.categoryScroll} scrollX>
        {categories.map((cat, index) => (
          <View
            key={cat.id}
            className={styles.categoryItem}
            onClick={() => handleCategoryClick(cat.id)}
          >
            <View className={styles.categoryIcon}>
              {categoryIcons[index % categoryIcons.length]}
            </View>
            <Text className={styles.categoryName}>{cat.name}</Text>
          </View>
        ))}
      </ScrollView>

      {/* 临期特惠 */}
      {nearExpiryProducts.length > 0 && (
        <View className={styles.nearExpirySection}>
          <View className={styles.nearExpiryHeader}>
            <View className={styles.nearExpiryTitle}>
              <Text className={styles.titleIcon}>⏰</Text>
              <Text>临期特惠</Text>
            </View>
            <View className={styles.nearExpiryTag}>低至5折</View>
          </View>
          <ScrollView className={styles.productScroll} scrollX>
            {nearExpiryProducts.map(product => (
              <View key={product.id} className={styles.productCard}>
                <ProductCard
                  product={product}
                  onAdd={handleAddToCart}
                />
              </View>
            ))}
          </ScrollView>
        </View>
      )}

      {/* 热销推荐 */}
      <View className={styles.section}>
        <View className={styles.sectionHeader}>
          <Text className={styles.sectionTitle}>🔥 热销推荐</Text>
          <Text className={styles.sectionMore}>查看更多</Text>
        </View>
        <View className={styles.hotProducts}>
          {hotProducts.map(product => (
            <ProductCard
              key={product.id}
              product={product}
              onAdd={handleAddToCart}
            />
          ))}
        </View>
      </View>

      {/* 悬浮扫码按钮 */}
      <View className={styles.scanFloatButton} onClick={handleScan}>
        <Text className={styles.scanIcon}>📷</Text>
        <Text className={styles.scanText}>扫码</Text>
      </View>
    </ScrollView>
  );
};

export default IndexPage;
