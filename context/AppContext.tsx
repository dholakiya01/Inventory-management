'use client';

import React, { createContext, useContext, useReducer, ReactNode } from 'react';
import { Product, Purchase, Sale, Expense, ShopSettings } from '@/types';
import {
  INITIAL_PRODUCTS, INITIAL_PURCHASES, INITIAL_SALES,
  INITIAL_EXPENSES, INITIAL_SETTINGS
} from '@/constants';
import { generateId } from '@/utils';

interface AppState {
  products: Product[];
  purchases: Purchase[];
  sales: Sale[];
  expenses: Expense[];
  settings: ShopSettings;
  sidebarOpen: boolean;
  darkMode: boolean;
}

type AppAction =
  | { type: 'ADD_PRODUCT'; payload: Omit<Product, 'id' | 'createdAt'> }
  | { type: 'UPDATE_PRODUCT'; payload: Product }
  | { type: 'DELETE_PRODUCT'; payload: string }
  | { type: 'ADD_PURCHASE'; payload: Omit<Purchase, 'id'> }
  | { type: 'ADD_SALE'; payload: Omit<Sale, 'id'> }
  | { type: 'ADD_EXPENSE'; payload: Omit<Expense, 'id'> }
  | { type: 'UPDATE_EXPENSE'; payload: Expense }
  | { type: 'DELETE_EXPENSE'; payload: string }
  | { type: 'UPDATE_SETTINGS'; payload: ShopSettings }
  | { type: 'TOGGLE_SIDEBAR' }
  | { type: 'TOGGLE_DARK_MODE' };

const initialState: AppState = {
  products: INITIAL_PRODUCTS,
  purchases: INITIAL_PURCHASES,
  sales: INITIAL_SALES,
  expenses: INITIAL_EXPENSES,
  settings: INITIAL_SETTINGS,
  sidebarOpen: true,
  darkMode: false,
};

function appReducer(state: AppState, action: AppAction): AppState {
  switch (action.type) {
    case 'ADD_PRODUCT':
      return {
        ...state,
        products: [...state.products, {
          ...action.payload,
          id: generateId('p'),
          createdAt: new Date().toISOString().split('T')[0],
        }],
      };
    case 'UPDATE_PRODUCT':
      return {
        ...state,
        products: state.products.map(p => p.id === action.payload.id ? action.payload : p),
      };
    case 'DELETE_PRODUCT':
      return { ...state, products: state.products.filter(p => p.id !== action.payload) };

    case 'ADD_PURCHASE': {
      const newPurchase: Purchase = { ...action.payload, id: generateId('pur') };
      const updatedProducts = state.products.map(p =>
        p.id === action.payload.productId
          ? { ...p, quantity: p.quantity + action.payload.quantity }
          : p
      );
      return { ...state, purchases: [newPurchase, ...state.purchases], products: updatedProducts };
    }

    case 'ADD_SALE': {
      const newSale: Sale = { ...action.payload, id: generateId('s') };
      const updatedProducts = state.products.map(product => {
        const saleItem = action.payload.items.find(i => i.productId === product.id);
        if (saleItem) return { ...product, quantity: Math.max(0, product.quantity - saleItem.quantity) };
        return product;
      });
      return { ...state, sales: [newSale, ...state.sales], products: updatedProducts };
    }

    case 'ADD_EXPENSE':
      return {
        ...state,
        expenses: [{ ...action.payload, id: generateId('e') }, ...state.expenses],
      };
    case 'UPDATE_EXPENSE':
      return { ...state, expenses: state.expenses.map(e => e.id === action.payload.id ? action.payload : e) };
    case 'DELETE_EXPENSE':
      return { ...state, expenses: state.expenses.filter(e => e.id !== action.payload) };

    case 'UPDATE_SETTINGS':
      return { ...state, settings: action.payload };
    case 'TOGGLE_SIDEBAR':
      return { ...state, sidebarOpen: !state.sidebarOpen };
    case 'TOGGLE_DARK_MODE':
      return { ...state, darkMode: !state.darkMode };

    default:
      return state;
  }
}

const AppContext = createContext<{
  state: AppState;
  dispatch: React.Dispatch<AppAction>;
} | null>(null);

export function AppProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(appReducer, initialState);

  return (
    <AppContext.Provider value={{ state, dispatch }}>
      <div className={state.darkMode ? 'dark' : ''}>
        {children}
      </div>
    </AppContext.Provider>
  );
}

export function useAppContext() {
  const context = useContext(AppContext);
  if (!context) throw new Error('useAppContext must be used within AppProvider');
  return context;
}
