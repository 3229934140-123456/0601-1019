import React, { useState, useEffect } from 'react';
import { View, Text, ScrollView, Input } from '@tarojs/components';
import Taro, { useRouter } from '@tarojs/taro';
import classnames from 'classnames';
import { useCart } from '@/store/cart-context';
import ProductCard from '@/components/ProductCard';
import { categories } from '@/data/categories';
import { getProductsByCategory, searchProducts, products } from '@/data/products';
import { Product } from '@/types';
import styles from './index.module.scss';

type SortType = 'default' | 'sales' | 'price-asc' | 'price-desc';

const CategoryPage: React.FC = () => {
  const router = useRouter();
  const { addItem } = useCart();
  const [activeCategory, setActiveCategory] = useState(categories[0]?.id || '');
  const [searchKeyword, setSearchKeyword] = useState('');
  const [sortType, setSortType] = useState<SortType>('default');
  const [productList, setProductList] = useState<Product[]>([]);

  useEffect(() => {
    const { categoryId, keyword } = router.params;
    if (categoryId) {
      setActiveCategory(categoryId);
    }
    if (keyword) {
      setSearchKeyword(decodeURIComponent(keyword));
    }
  }, [router.params]);

  useEffect(() => {
    let list: Product[];

    if (searchKeyword.trim()) {
      list = searchProducts(searchKeyword.trim());
    } else {
      list = getProductsByCategory(activeCategory);
    }

    switch (sortType) {
      case 'sales':
        list = [...list].sort((a, b) => (b.sales || 0) - (a.sales || 0));
        break;
      case 'price-asc':
        list = [...list].sort((a, b) => a.price - b.price);
        break;
      case 'price-desc':
        list = [...list].sort((a, b) => b.price - a.price);
        break;
      default:
        break;
    }

    setProductList(list);
  }, [activeCategory, searchKeyword, sortType]);

  const handleCategoryClick = (categoryId: string) => {
    console.log('[Category] select category', categoryId);
    setActiveCategory(categoryId);
  };

  const handleAddToCart = (product: Product) => {
    addItem(product);
    Taro.showToast({ title: '已加入购物车', icon: 'success' });
  };

  const handleScan = () => {
    Taro.navigateTo({ url: '/pages/scan/index' });
  };

  const handleSort = (type: SortType) => {
    setSortType(type);
  };

  const sortOptions = [
    { key: 'default' as const, label: '综合' },
    { key: 'sales' as const, label: '销量' },
    { key: 'price-asc' as const, label: '价格↑' },
    { key: 'price-desc' as const, label: '价格↓' }
  ];

  return (
    <View className={styles.page}>
      {/* 搜索栏 */}
      <View className={styles.searchBar}>
        <View className={styles.searchInputWrapper}>
          <Text className={styles.searchIcon}>🔍</Text>
          <Input
            className={styles.searchInput}
            placeholder="搜索商品"
            value={searchKeyword}
            onInput={(e) => setSearchKeyword(e.detail.value)}
          />
        </View>
        <View className={styles.scanButton} onClick={handleScan}>
          <Text>📷</Text>
        </View>
      </View>

      {/* 主体内容 */}
      <View className={styles.content}>
        {/* 左侧分类导航 */}
        <ScrollView className={styles.categoryNav} scrollY>
          {categories.map(cat => (
            <View
              key={cat.id}
              className={classnames(
                styles.categoryItem,
                activeCategory === cat.id && styles.active
              )}
              onClick={() => handleCategoryClick(cat.id)}
            >
              {cat.name}
            </View>
          ))}
        </ScrollView>

        {/* 右侧商品列表 */}
        <ScrollView className={styles.productListWrapper} scrollY>
          <View className={styles.sortBar}>
            {sortOptions.map(option => (
              <Text
                key={option.key}
                className={classnames(
                  styles.sortItem,
                  sortType === option.key && styles.active
                )}
                onClick={() => handleSort(option.key)}
              >
                {option.label}
              </Text>
            ))}
          </View>

          {productList.length > 0 ? (
            <View className={styles.productList}>
              {productList.map(product => (
                <ProductCard
                  key={product.id}
                  product={product}
                  type="list"
                  onAdd={handleAddToCart}
                />
              ))}
            </View>
          ) : (
            <View className={styles.emptyState}>
              <Text className={styles.emptyText}>暂无相关商品</Text>
            </View>
          )}
        </ScrollView>
      </View>
    </View>
  );
};

export default CategoryPage;
