'use client';
import { Package, TrendingUp, IndianRupee, AlertTriangle, ShoppingCart, BarChart3 } from 'lucide-react';
import StatCard from '@/components/ui/StatCard';
import Card from '@/components/ui/Card';
import Badge from '@/components/ui/Badge';
import SalesChart from '@/components/charts/SalesChart';
import { useDashboardStats, useInventory } from '@/hooks';
import { useAppContext } from '@/context/AppContext';
import { formatCurrency, formatDate, isLowStock } from '@/utils';
import Link from 'next/link';

export default function DashboardPage() {
  const stats = useDashboardStats();
  const { products } = useInventory();
  const { state } = useAppContext();
  const recentSales = state.sales.slice(0, 5);
  const lowStock = products.filter(p => isLowStock(p.quantity, p.lowStockThreshold)).slice(0, 5);
  const sym = state.settings.currencySymbol;

  return (
    <div className="space-y-6">
      {/* Stat Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard title="Total Products" value={stats.totalProducts} subtitle="Active SKUs" icon={<Package size={18} />} color="rose" trend={{ value: 8, positive: true }} />
        <StatCard title="Today's Sales" value={formatCurrency(stats.totalSalesToday, sym)} subtitle="Revenue today" icon={<IndianRupee size={18} />} color="emerald" trend={{ value: 12, positive: true }} />
        <StatCard title="Monthly Profit" value={formatCurrency(Math.abs(stats.monthlyProfit), sym)} subtitle={stats.monthlyProfit >= 0 ? 'Net profit' : 'Net loss'} icon={<TrendingUp size={18} />} color="violet" trend={{ value: 24, positive: stats.monthlyProfit >= 0 }} />
        <StatCard title="Low Stock" value={stats.lowStockCount} subtitle="Need restocking" icon={<AlertTriangle size={18} />} color="amber" />
      </div>

      {/* Charts + Quick stats */}
      <div className="grid lg:grid-cols-3 gap-4">
        <div className="lg:col-span-2">
          <SalesChart />
        </div>

        <div className="space-y-4">
          <Card>
            <h3 className="text-sm font-semibold text-slate-800 dark:text-slate-100 mb-4">Quick Stats</h3>
            <div className="space-y-3">
              {[
                { label: 'Total Revenue', value: formatCurrency(stats.totalRevenue, sym), color: 'bg-rose-400' },
                { label: 'Total Expenses', value: formatCurrency(stats.totalExpenses, sym), color: 'bg-amber-400' },
                { label: 'Total Purchases', value: state.purchases.length + ' orders', color: 'bg-blue-400' },
                { label: 'Total Sales', value: state.sales.length + ' bills', color: 'bg-emerald-400' },
              ].map(item => (
                <div key={item.label} className="flex items-center gap-3">
                  <div className={`w-2 h-2 rounded-full ${item.color} flex-shrink-0`} />
                  <span className="text-xs text-slate-500 dark:text-slate-400 flex-1">{item.label}</span>
                  <span className="text-xs font-semibold text-slate-700 dark:text-slate-200">{item.value}</span>
                </div>
              ))}
            </div>
          </Card>

          <Card padding="none">
            <div className="p-5 pb-3">
              <h3 className="text-sm font-semibold text-slate-800 dark:text-slate-100">Expense Breakdown</h3>
            </div>
            <div className="px-5 pb-5 space-y-2">
              {['Rent', 'Salary', 'Electricity', 'Miscellaneous'].map(cat => {
                const amt = state.expenses.filter(e => e.category === cat).reduce((s, e) => s + e.amount, 0);
                const pct = stats.totalExpenses ? Math.round((amt / stats.totalExpenses) * 100) : 0;
                return (
                  <div key={cat}>
                    <div className="flex justify-between text-xs mb-1">
                      <span className="text-slate-500 dark:text-slate-400">{cat}</span>
                      <span className="font-medium text-slate-700 dark:text-slate-300">{pct}%</span>
                    </div>
                    <div className="h-1.5 bg-slate-100 dark:bg-slate-700 rounded-full overflow-hidden">
                      <div className="h-full bg-rose-400 rounded-full" style={{ width: `${pct}%` }} />
                    </div>
                  </div>
                );
              })}
            </div>
          </Card>
        </div>
      </div>

      {/* Recent Sales + Low Stock */}
      <div className="grid lg:grid-cols-2 gap-4">
        <Card padding="none">
          <div className="p-5 pb-3 flex items-center justify-between">
            <div>
              <h3 className="text-sm font-semibold text-slate-800 dark:text-slate-100 flex items-center gap-2">
                <ShoppingCart size={15} className="text-rose-500" /> Recent Sales
              </h3>
            </div>
            <Link href="/sales" className="text-xs text-rose-500 hover:text-rose-600 font-medium">View all →</Link>
          </div>
          <div className="divide-y divide-slate-50 dark:divide-slate-700/50">
            {recentSales.map(sale => (
              <div key={sale.id} className="px-5 py-3 flex items-center justify-between hover:bg-slate-50/50 dark:hover:bg-slate-700/20">
                <div>
                  <p className="text-xs font-medium text-slate-700 dark:text-slate-200">{sale.customerName || 'Walk-in'}</p>
                  <p className="text-xs text-slate-400">{formatDate(sale.date)} · {sale.items.length} item{sale.items.length !== 1 ? 's' : ''}</p>
                </div>
                <span className="text-sm font-semibold text-emerald-600 dark:text-emerald-400">{formatCurrency(sale.totalAmount, sym)}</span>
              </div>
            ))}
          </div>
        </Card>

        <Card padding="none">
          <div className="p-5 pb-3 flex items-center justify-between">
            <h3 className="text-sm font-semibold text-slate-800 dark:text-slate-100 flex items-center gap-2">
              <AlertTriangle size={15} className="text-amber-500" /> Low Stock Alert
            </h3>
            <Link href="/inventory" className="text-xs text-rose-500 hover:text-rose-600 font-medium">Manage →</Link>
          </div>
          {lowStock.length === 0 ? (
            <p className="px-5 pb-5 text-sm text-slate-400">All products are well-stocked!</p>
          ) : (
            <div className="divide-y divide-slate-50 dark:divide-slate-700/50">
              {lowStock.map(p => (
                <div key={p.id} className="px-5 py-3 flex items-center justify-between hover:bg-slate-50/50 dark:hover:bg-slate-700/20">
                  <div>
                    <p className="text-xs font-medium text-slate-700 dark:text-slate-200">{p.name}</p>
                    <p className="text-xs text-slate-400">{p.category} · {p.supplierName}</p>
                  </div>
                  <Badge variant={p.quantity === 0 ? 'danger' : 'warning'}>
                    {p.quantity === 0 ? 'Out of stock' : `${p.quantity} left`}
                  </Badge>
                </div>
              ))}
            </div>
          )}
        </Card>
      </div>
    </div>
  );
}
