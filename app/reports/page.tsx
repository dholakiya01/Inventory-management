'use client';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import PageHeader from '@/components/ui/PageHeader';
import Card from '@/components/ui/Card';
import Badge from '@/components/ui/Badge';
import { useAppContext } from '@/context/AppContext';
import { formatCurrency, formatDate } from '@/utils';
import { MONTHLY_CHART_DATA } from '@/constants';

export default function ReportsPage() {
  const { state } = useAppContext();
  const sym = state.settings.currencySymbol;

  const totalRevenue = state.sales.reduce((s, sale) => s + sale.totalAmount, 0);
  const totalExpenses = state.expenses.reduce((s, e) => s + e.amount, 0);
  const totalPurchaseCost = state.purchases.reduce((s, p) => s + p.totalCost, 0);
  const netProfit = totalRevenue - totalExpenses - totalPurchaseCost;

  // Top selling products
  const productSales: Record<string, { name: string; qty: number; revenue: number }> = {};
  state.sales.forEach(sale => {
    sale.items.forEach(item => {
      if (!productSales[item.productId]) productSales[item.productId] = { name: item.productName, qty: 0, revenue: 0 };
      productSales[item.productId].qty += item.quantity;
      productSales[item.productId].revenue += item.subtotal;
    });
  });
  const topProducts = Object.values(productSales).sort((a, b) => b.revenue - a.revenue).slice(0, 5);

  // Daily sales data
  const dailySales: Record<string, number> = {};
  state.sales.forEach(s => { dailySales[s.date] = (dailySales[s.date] || 0) + s.totalAmount; });
  const dailyChartData = Object.entries(dailySales).sort().map(([date, revenue]) => ({ name: formatDate(date).split(' ').slice(0, 2).join(' '), revenue }));

  return (
    <div className="space-y-6">
      <PageHeader title="Reports" subtitle="Financial overview and analytics" />

      {/* P&L Summary */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {[
          { label: 'Total Revenue', value: formatCurrency(totalRevenue, sym), color: 'text-emerald-600 dark:text-emerald-400', bg: 'bg-emerald-50 dark:bg-emerald-900/20' },
          { label: 'Purchase Cost', value: formatCurrency(totalPurchaseCost, sym), color: 'text-rose-600 dark:text-rose-400', bg: 'bg-rose-50 dark:bg-rose-900/20' },
          { label: 'Total Expenses', value: formatCurrency(totalExpenses, sym), color: 'text-amber-600 dark:text-amber-400', bg: 'bg-amber-50 dark:bg-amber-900/20' },
          { label: 'Net Profit/Loss', value: formatCurrency(Math.abs(netProfit), sym), color: netProfit >= 0 ? 'text-violet-600 dark:text-violet-400' : 'text-red-600', bg: netProfit >= 0 ? 'bg-violet-50 dark:bg-violet-900/20' : 'bg-red-50 dark:bg-red-900/20' },
        ].map(item => (
          <div key={item.label} className={`rounded-2xl p-5 ${item.bg} border border-white/60 dark:border-slate-700/50`}>
            <p className="text-xs text-slate-500 dark:text-slate-400">{item.label}</p>
            <p className={`text-xl font-bold mt-1 ${item.color}`}>{item.value}</p>
            {item.label === 'Net Profit/Loss' && (
              <Badge variant={netProfit >= 0 ? 'success' : 'danger'} size="sm">{netProfit >= 0 ? 'Profit' : 'Loss'}</Badge>
            )}
          </div>
        ))}
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        {/* Monthly chart */}
        <Card>
          <h3 className="text-sm font-semibold text-slate-800 dark:text-slate-100 mb-4">Monthly Revenue vs Expenses</h3>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={MONTHLY_CHART_DATA} margin={{ top: 5, right: 5, left: -20, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
              <XAxis dataKey="name" tick={{ fontSize: 11, fill: '#94a3b8' }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 11, fill: '#94a3b8' }} axisLine={false} tickLine={false} tickFormatter={v => `₹${(v/1000).toFixed(0)}k`} />
              <Tooltip formatter={(v: unknown) => formatCurrency(Number(v), sym)} />
              <Bar dataKey="revenue" fill="#f43f5e" radius={[4, 4, 0, 0]} />
              <Bar dataKey="expenses" fill="#f59e0b" radius={[4, 4, 0, 0]} />
              <Bar dataKey="profit" fill="#10b981" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </Card>

        {/* Daily Sales */}
        <Card>
          <h3 className="text-sm font-semibold text-slate-800 dark:text-slate-100 mb-4">Daily Sales</h3>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={dailyChartData} margin={{ top: 5, right: 5, left: -20, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
              <XAxis dataKey="name" tick={{ fontSize: 10, fill: '#94a3b8' }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 11, fill: '#94a3b8' }} axisLine={false} tickLine={false} tickFormatter={v => `₹${(v/1000).toFixed(1)}k`} />
              <Tooltip formatter={(v: unknown) => formatCurrency(Number(v), sym)} />
              <Bar dataKey="revenue" fill="#8b5cf6" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </Card>
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        {/* Top selling products */}
        <Card padding="none">
          <div className="p-5 pb-3">
            <h3 className="text-sm font-semibold text-slate-800 dark:text-slate-100">Top Selling Products</h3>
          </div>
          <div className="divide-y divide-slate-50 dark:divide-slate-700/50">
            {topProducts.map((p, idx) => (
              <div key={p.name} className="px-5 py-3 flex items-center gap-4">
                <span className="w-6 h-6 rounded-full bg-rose-100 dark:bg-rose-900/30 text-rose-600 dark:text-rose-400 text-xs font-bold flex items-center justify-center">{idx + 1}</span>
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-medium text-slate-700 dark:text-slate-200 truncate">{p.name}</p>
                  <p className="text-xs text-slate-400">{p.qty} units sold</p>
                </div>
                <span className="text-sm font-semibold text-emerald-600 dark:text-emerald-400">{formatCurrency(p.revenue, sym)}</span>
              </div>
            ))}
            {topProducts.length === 0 && <p className="px-5 py-6 text-sm text-slate-400 text-center">No sales data yet</p>}
          </div>
        </Card>

        {/* Remaining stock */}
        <Card padding="none">
          <div className="p-5 pb-3">
            <h3 className="text-sm font-semibold text-slate-800 dark:text-slate-100">Remaining Stock Report</h3>
          </div>
          <div className="divide-y divide-slate-50 dark:divide-slate-700/50 max-h-72 overflow-y-auto">
            {state.products.map(p => (
              <div key={p.id} className="px-5 py-3 flex items-center justify-between">
                <div>
                  <p className="text-xs font-medium text-slate-700 dark:text-slate-200">{p.name}</p>
                  <p className="text-xs text-slate-400">{p.category}</p>
                </div>
                <div className="text-right">
                  <p className="text-sm font-semibold text-slate-700 dark:text-slate-200">{p.quantity}</p>
                  <Badge variant={p.quantity === 0 ? 'danger' : p.quantity <= p.lowStockThreshold ? 'warning' : 'success'} size="sm">
                    {p.quantity === 0 ? 'Out' : p.quantity <= p.lowStockThreshold ? 'Low' : 'OK'}
                  </Badge>
                </div>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
}
