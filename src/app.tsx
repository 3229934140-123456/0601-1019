import React, { useEffect } from 'react';
import { useDidShow, useDidHide } from '@tarojs/taro';
import { CartProvider } from './store/cart-context';
import { UserProvider } from './store/user-context';
import './app.scss';

function App(props) {
  useEffect(() => {});

  useDidShow(() => {});

  useDidHide(() => {});

  return (
    <UserProvider>
      <CartProvider>
        {props.children}
      </CartProvider>
    </UserProvider>
  );
}

export default App;
