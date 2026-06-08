import React, { useState, useEffect } from 'react';
import { View, Text, Input, Button, Image } from '@tarojs/components';
import Taro from '@tarojs/taro';
import { useCart } from '@/store/cart-context';
import { products } from '@/data/products';
import { Product } from '@/types';
import styles from './index.module.scss';

const ScanPage: React.FC = () => {
  const { addItem } = useCart();
  const [barcode, setBarcode] = useState('');
  const [scanHistory, setScanHistory] = useState<Product[]>([]);

  useEffect(() => {
    const recentProducts = products.slice(0, 3);
    setScanHistory(recentProducts);
  }, []);

  const handleScan = () => {
    console.log('[Scan] scan barcode');
    Taro.showToast({
      title: '模拟扫码中...',
      icon: 'loading',
      duration: 1000
    });
    setTimeout(() => {
      const randomProduct = products[Math.floor(Math.random() * products.length)];
      addItem(randomProduct);
      setScanHistory(prev => {
        const filtered = prev.filter(p => p.id !== randomProduct.id);
        return [randomProduct, ...filtered].slice(0, 5);
      });
      Taro.showToast({
        title: `${randomProduct.name} 已加入`,
        icon: 'success'
      });
    }, 1000);
  };

  const handleManualAdd = () => {
    if (!barcode.trim()) {
      Taro.showToast({ title: '请输入条码', icon: 'none' });
      return;
    }

    const product = products.find(p => p.barcode === barcode.trim());
    if (product) {
      if (product.stock <= 0) {
        Taro.showToast({ title: '该商品暂无库存', icon: 'none' });
        return;
      }
      addItem(product);
      setScanHistory(prev => {
        const filtered = prev.filter(p => p.id !== product.id);
        return [product, ...filtered].slice(0, 5);
      });
      Taro.showToast({ title: '已加入购物车', icon: 'success' });
      setBarcode('');
    } else {
      Taro.showToast({ title: '未找到该商品', icon: 'none' });
    }
  };

  const handleAddHistory = (product: Product) => {
    if (product.stock <= 0) {
      Taro.showToast({ title: '暂无库存', icon: 'none' });
      return;
    }
    addItem(product);
    Taro.showToast({ title: '已加入购物车', icon: 'success' });
  };

  const handleClearHistory = () => {
    Taro.showModal({
      title: '提示',
      content: '确定清空扫描记录吗？',
      success: (res) => {
        if (res.confirm) {
          setScanHistory([]);
        }
      }
    });
  };

  return (
    <View className={styles.page}>
      {/* 扫码区域 */}
      <View className={styles.scanArea} onClick={handleScan}>
        <View className={styles.scanFrame}>
          <View className={styles.scanCorner + ' ' + styles.topLeft}></View>
          <View className={styles.scanCorner + ' ' + styles.topRight}></View>
          <View className={styles.scanCorner + ' ' + styles.bottomLeft}></View>
          <View className={styles.scanCorner + ' ' + styles.bottomRight}></View>
          <View className={styles.scanLine}></View>
          <Text className={styles.scanIcon}>📷</Text>
        </View>
        <Text className={styles.scanTip}>点击屏幕扫描商品条码</Text>
      </View>

      {/* 手动输入条码 */}
      <View className={styles.inputSection}>
        <Text className={styles.inputLabel}>手动输入条码</Text>
        <View className={styles.inputRow}>
          <Input
            className={styles.barcodeInput}
            placeholder="请输入商品条码"
            value={barcode}
            onInput={(e) => setBarcode(e.detail.value)}
            type="number"
          />
          <Button className={styles.addButton} onClick={handleManualAdd}>
            添加
          </Button>
        </View>
      </View>

      {/* 扫描历史 */}
      <View className={styles.recentSection}>
        <View className={styles.sectionHeader}>
          <Text className={styles.sectionTitle}>最近扫描</Text>
          {scanHistory.length > 0 && (
            <Text className={styles.clearText} onClick={handleClearHistory}>
              清空
            </Text>
          )}
        </View>

        {scanHistory.length > 0 ? (
          <View className={styles.scanHistory}>
            {scanHistory.map(product => (
              <View key={product.id} className={styles.historyItem}>
                <Image
                  className={styles.historyImage}
                  src={product.image}
                  mode="aspectFill"
                />
                <View className={styles.historyInfo}>
                  <Text className={styles.historyName}>{product.name}</Text>
                  <Text className={styles.historySpec}>{product.spec}</Text>
                  <Text className={styles.historyPrice}>¥{product.price.toFixed(2)}</Text>
                </View>
                <Button
                  className={styles.historyAddBtn}
                  onClick={() => handleAddHistory(product)}
                >
                  +
                </Button>
              </View>
            ))}
          </View>
        ) : (
          <View className={styles.emptyHistory}>暂无扫描记录</View>
        )}
      </View>
    </View>
  );
};

export default ScanPage;
