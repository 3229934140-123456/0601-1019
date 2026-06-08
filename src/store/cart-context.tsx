import React, { createContext, useContext, useReducer, ReactNode } from 'react';
import { Product, CartItem } from '@/types';
import { calculateTotalPrice, calculateFullReduction } from '@/utils/format';

interface CartState {
  items: CartItem[];
  totalCount: number;
  totalPrice: number;
  discountPrice: number;
  finalPrice: number;
}

type CartAction =
  | { type: 'ADD_ITEM'; product: Product; quantity?: number }
  | { type: 'REMOVE_ITEM'; productId: string }
  | { type: 'UPDATE_QUANTITY'; productId: string; quantity: number }
  | { type: 'CLEAR_CART' };

const initialState: CartState = {
  items: [],
  totalCount: 0,
  totalPrice: 0,
  discountPrice: 0,
  finalPrice: 0
};

const calculateDerivedState = (items: CartItem[]): Omit<CartState, 'items'> => {
  const totalCount = items.reduce((sum, item) => sum + item.quantity, 0);
  const totalPrice = calculateTotalPrice(items);
  const discountPrice = calculateFullReduction(totalPrice);
  const finalPrice = totalPrice - discountPrice;

  return {
    totalCount,
    totalPrice,
    discountPrice,
    finalPrice
  };
};

const cartReducer = (state: CartState, action: CartAction): CartState => {
  let newItems: CartItem[];

  switch (action.type) {
    case 'ADD_ITEM': {
      const existingIndex = state.items.findIndex(
        item => item.product.id === action.product.id
      );

      if (existingIndex >= 0) {
        newItems = state.items.map((item, index) => {
          if (index === existingIndex) {
            const newQuantity = Math.min(
              item.quantity + (action.quantity || 1),
              item.product.stock
            );
            return { ...item, quantity: newQuantity };
          }
          return item;
        });
      } else {
        newItems = [
          ...state.items,
          { product: action.product, quantity: action.quantity || 1 }
        ];
      }
      break;
    }

    case 'REMOVE_ITEM': {
      newItems = state.items.filter(item => item.product.id !== action.productId);
      break;
    }

    case 'UPDATE_QUANTITY': {
      newItems = state.items.map(item => {
        if (item.product.id === action.productId) {
          return {
            ...item,
            quantity: Math.max(1, Math.min(action.quantity, item.product.stock))
          };
        }
        return item;
      });
      break;
    }

    case 'CLEAR_CART': {
      newItems = [];
      break;
    }

    default:
      return state;
  }

  return {
    ...state,
    items: newItems,
    ...calculateDerivedState(newItems)
  };
};

interface CartContextType extends CartState {
  addItem: (product: Product, quantity?: number) => void;
  removeItem: (productId: string) => void;
  updateQuantity: (productId: string, quantity: number) => void;
  clearCart: () => void;
  getItemQuantity: (productId: string) => number;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

export const CartProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [state, dispatch] = useReducer(cartReducer, initialState);

  const addItem = (product: Product, quantity?: number) => {
    console.log('[Cart] addItem', { product: product.name, quantity });
    dispatch({ type: 'ADD_ITEM', product, quantity });
  };

  const removeItem = (productId: string) => {
    console.log('[Cart] removeItem', { productId });
    dispatch({ type: 'REMOVE_ITEM', productId });
  };

  const updateQuantity = (productId: string, quantity: number) => {
    console.log('[Cart] updateQuantity', { productId, quantity });
    dispatch({ type: 'UPDATE_QUANTITY', productId, quantity });
  };

  const clearCart = () => {
    console.log('[Cart] clearCart');
    dispatch({ type: 'CLEAR_CART' });
  };

  const getItemQuantity = (productId: string): number => {
    const item = state.items.find(item => item.product.id === productId);
    return item ? item.quantity : 0;
  };

  return (
    <CartContext.Provider
      value={{
        ...state,
        addItem,
        removeItem,
        updateQuantity,
        clearCart,
        getItemQuantity
      }}
    >
      {children}
    </CartContext.Provider>
  );
};

export const useCart = (): CartContextType => {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return context;
};
