import { useMemo, useState } from 'react';
import { useAppContext } from '@/context/AppContext';
import { isLowStock } from '@/utils';

export function useInventory() {
  const { state, dispatch } = useAppContext();
  const lowStockProducts = useMemo(
    () => state.products.filter(p => isLowStock(p.quantity, p.lowStockThreshold)),
    [state.products]
  );
  return { products: state.products, lowStockProducts, dispatch };
}

export function useSales() {
  const { state } = useAppContext();
  const totalRevenue = useMemo(() => state.sales.reduce((sum, s) => sum + s.totalAmount, 0), [state.sales]);
  const todaySales = useMemo(() => {
    const today = new Date().toISOString().split('T')[0];
    return state.sales.filter(s => s.date === today);
  }, [state.sales]);
  const todayRevenue = useMemo(() => todaySales.reduce((sum, s) => sum + s.totalAmount, 0), [todaySales]);
  return { sales: state.sales, totalRevenue, todaySales, todayRevenue };
}

export function useExpenses() {
  const { state } = useAppContext();
  const totalExpenses = useMemo(() => state.expenses.reduce((sum, e) => sum + e.amount, 0), [state.expenses]);
  return { expenses: state.expenses, totalExpenses };
}

export function useDashboardStats() {
  const { state } = useAppContext();
  return useMemo(() => {
    const totalProducts = state.products.length;
    const totalSalesToday = state.sales
      .filter(s => s.date === new Date().toISOString().split('T')[0])
      .reduce((sum, s) => sum + s.totalAmount, 0);
    const totalRevenue = state.sales.reduce((sum, s) => sum + s.totalAmount, 0);
    const totalExpenses = state.expenses.reduce((sum, e) => sum + e.amount, 0);
    const totalPurchaseCost = state.purchases.reduce((sum, p) => sum + p.totalCost, 0);
    const monthlyProfit = totalRevenue - totalExpenses - totalPurchaseCost;
    const lowStockCount = state.products.filter(p => isLowStock(p.quantity, p.lowStockThreshold)).length;
    return { totalProducts, totalSalesToday, monthlyProfit, lowStockCount, totalRevenue, totalExpenses };
  }, [state]);
}

export function useSearch<T>(items: T[], searchKeys: (keyof T)[]) {
  const [query, setQuery] = useState('');
  const filtered = useMemo(() => {
    if (!query.trim()) return items;
    const q = query.toLowerCase();
    return items.filter(item =>
      searchKeys.some(key => String(item[key]).toLowerCase().includes(q))
    );
  }, [items, query, searchKeys]);
  return { query, setQuery, filtered };
}

export function usePagination<T>(items: T[], pageSize = 10) {
  const [page, setPage] = useState(1);
  const totalPages = Math.ceil(items.length / pageSize);
  const paginated = items.slice((page - 1) * pageSize, page * pageSize);
  return { page, setPage, totalPages, paginated };
}
