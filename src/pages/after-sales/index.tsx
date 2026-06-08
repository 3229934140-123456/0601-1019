import React from 'react';
import { View, Text, Button } from '@tarojs/components';
import Taro from '@tarojs/taro';
import styles from './index.module.scss';

const AfterSalesPage: React.FC = () => {
  const handleBack = () => {
    Taro.navigateBack();
  };

  return (
    <View className={styles.page}>
      <Text className={styles.icon}>🛠️</Text>
      <Text className={styles.title}>售后服务</Text>
      <Text className={styles.description}>
        售后功能正在开发中...{'\n'}
        如需退款或售后，请联系客服
      </Text>
      <Button className={styles.button} onClick={handleBack}>
        返回
      </Button>
    </View>
  );
};

export default AfterSalesPage;
