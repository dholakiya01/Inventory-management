export interface Product {
  id: string;
  name: string;
  category: string;
  purchasePrice: number;
  sellingPrice: number;
  quantity: number;
  supplierName: string;
  expiryDate: string;
  lowStockThreshold: number;
  createdAt: string;
}

export interface Purchase {
  id: string;
  productId: string;
  productName: string;
  supplierName: string;
  quantity: number;
  purchasePrice: number;
  totalCost: number;
  date: string;
}

export interface SaleItem {
  productId: string;
  productName: string;
  quantity: number;
  sellingPrice: number;
  subtotal: number;
}

export interface Sale {
  id: string;
  items: SaleItem[];
  totalAmount: number;
  date: string;
  customerName?: string;
}

export type ExpenseCategory = 'Rent' | 'Electricity' | 'Salary' | 'Miscellaneous';

export interface Expense {
  id: string;
  category: ExpenseCategory;
  description: string;
  amount: number;
  date: string;
}

export interface ShopSettings {
  shopName: string;
  ownerName: string;
  address: string;
  phone: string;
  email: string;
  currency: string;
  currencySymbol: string;
  lowStockThreshold: number;
}

export interface DashboardStats {
  totalProducts: number;
  totalSalesToday: number;
  monthlyProfit: number;
  lowStockCount: number;
  totalRevenue: number;
  totalExpenses: number;
}

export interface ChartDataPoint {
  name: string;
  revenue: number;
  expenses: number;
  profit: number;
}
