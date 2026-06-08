import React, { createContext, useContext, useReducer, ReactNode } from 'react';
import { Coupon, Product, Order } from '@/types';
import { coupons as initialCoupons, getAvailableCoupons } from '@/data/coupons';
import { products } from '@/data/products';

interface UserState {
  coupons: Coupon[];
  favorites: Product[];
  stockReminders: string[];
  orders: Order[];
  reviews: Record<string, { rating: number; content: string; time: string }>;
  afterSales: {
    id: string;
    orderId: string;
    orderNo: string;
    reason: string;
    description: string;
    status: 'pending' | 'processing' | 'completed' | 'rejected';
    createTime: string;
  }[];
}

type UserAction =
  | { type: 'RECEIVE_COUPON'; coupon: Coupon }
  | { type: 'USE_COUPON'; couponId: string }
  | { type: 'ADD_FAVORITE'; product: Product }
  | { type: 'REMOVE_FAVORITE'; productId: string }
  | { type: 'ADD_STOCK_REMINDER'; productId: string }
  | { type: 'REMOVE_STOCK_REMINDER'; productId: string }
  | { type: 'ADD_ORDER'; order: Order }
  | { type: 'ADD_REVIEW'; orderId: string; rating: number; content: string }
  | { type: 'ADD_AFTER_SALE'; afterSale: UserState['afterSales'][0] };

const availableCoupons = getAvailableCoupons();

const initialState: UserState = {
  coupons: availableCoupons,
  favorites: [products[0], products[3], products[5]],
  stockReminders: ['9'],
  orders: [],
  reviews: {},
  afterSales: []
};

const userReducer = (state: UserState, action: UserAction): UserState => {
  switch (action.type) {
    case 'RECEIVE_COUPON':
      console.log('[User] receive coupon', action.coupon.id);
      return {
        ...state,
        coupons: [...state.coupons, { ...action.coupon, status: 'available' }]
      };

    case 'USE_COUPON':
      console.log('[User] use coupon', action.couponId);
      return {
        ...state,
        coupons: state.coupons.map(c =>
          c.id === action.couponId ? { ...c, status: 'used' } : c
        )
      };

    case 'ADD_FAVORITE':
      console.log('[User] add favorite', action.product.id);
      if (state.favorites.some(p => p.id === action.product.id)) {
        return state;
      }
      return {
        ...state,
        favorites: [action.product, ...state.favorites]
      };

    case 'REMOVE_FAVORITE':
      console.log('[User] remove favorite', action.productId);
      return {
        ...state,
        favorites: state.favorites.filter(p => p.id !== action.productId)
      };

    case 'ADD_STOCK_REMINDER':
      console.log('[User] add stock reminder', action.productId);
      if (state.stockReminders.includes(action.productId)) {
        return state;
      }
      return {
        ...state,
        stockReminders: [...state.stockReminders, action.productId]
      };

    case 'REMOVE_STOCK_REMINDER':
      console.log('[User] remove stock reminder', action.productId);
      return {
        ...state,
        stockReminders: state.stockReminders.filter(id => id !== action.productId)
      };

    case 'ADD_ORDER':
      console.log('[User] add order', action.order.id);
      return {
        ...state,
        orders: [action.order, ...state.orders]
      };

    case 'ADD_REVIEW':
      console.log('[User] add review', action.orderId);
      return {
        ...state,
        reviews: {
          ...state.reviews,
          [action.orderId]: {
            rating: action.rating,
            content: action.content,
            time: new Date().toLocaleString()
          }
        }
      };

    case 'ADD_AFTER_SALE':
      console.log('[User] add after sale', action.afterSale.id);
      return {
        ...state,
        afterSales: [action.afterSale, ...state.afterSales]
      };

    default:
      return state;
  }
};

interface UserContextType extends UserState {
  receiveCoupon: (coupon: Coupon) => void;
  useCoupon: (couponId: string) => void;
  addFavorite: (product: Product) => void;
  removeFavorite: (productId: string) => void;
  isFavorite: (productId: string) => boolean;
  addStockReminder: (productId: string) => void;
  removeStockReminder: (productId: string) => void;
  hasStockReminder: (productId: string) => boolean;
  addOrder: (order: Order) => void;
  addReview: (orderId: string, rating: number, content: string) => void;
  hasReview: (orderId: string) => boolean;
  getReview: (orderId: string) => UserState['reviews'][string] | undefined;
  addAfterSale: (afterSale: UserState['afterSales'][0]) => void;
  getAvailableCouponsCount: () => number;
}

const UserContext = createContext<UserContextType | undefined>(undefined);

export const UserProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [state, dispatch] = useReducer(userReducer, initialState);

  const receiveCoupon = (coupon: Coupon) => {
    dispatch({ type: 'RECEIVE_COUPON', coupon });
  };

  const useCoupon = (couponId: string) => {
    dispatch({ type: 'USE_COUPON', couponId });
  };

  const addFavorite = (product: Product) => {
    dispatch({ type: 'ADD_FAVORITE', product });
  };

  const removeFavorite = (productId: string) => {
    dispatch({ type: 'REMOVE_FAVORITE', productId });
  };

  const isFavorite = (productId: string): boolean => {
    return state.favorites.some(p => p.id === productId);
  };

  const addStockReminder = (productId: string) => {
    dispatch({ type: 'ADD_STOCK_REMINDER', productId });
  };

  const removeStockReminder = (productId: string) => {
    dispatch({ type: 'REMOVE_STOCK_REMINDER', productId });
  };

  const hasStockReminder = (productId: string): boolean => {
    return state.stockReminders.includes(productId);
  };

  const addOrder = (order: Order) => {
    dispatch({ type: 'ADD_ORDER', order });
  };

  const addReview = (orderId: string, rating: number, content: string) => {
    dispatch({ type: 'ADD_REVIEW', orderId, rating, content });
  };

  const hasReview = (orderId: string): boolean => {
    return !!state.reviews[orderId];
  };

  const getReview = (orderId: string) => {
    return state.reviews[orderId];
  };

  const addAfterSale = (afterSale: UserState['afterSales'][0]) => {
    dispatch({ type: 'ADD_AFTER_SALE', afterSale });
  };

  const getAvailableCouponsCount = (): number => {
    return state.coupons.filter(c => c.status === 'available').length;
  };

  return (
    <UserContext.Provider
      value={{
        ...state,
        receiveCoupon,
        useCoupon,
        addFavorite,
        removeFavorite,
        isFavorite,
        addStockReminder,
        removeStockReminder,
        hasStockReminder,
        addOrder,
        addReview,
        hasReview,
        getReview,
        addAfterSale,
        getAvailableCouponsCount
      }}
    >
      {children}
    </UserContext.Provider>
  );
};

export const useUser = (): UserContextType => {
  const context = useContext(UserContext);
  if (!context) {
    throw new Error('useUser must be used within a UserProvider');
  }
  return context;
};
