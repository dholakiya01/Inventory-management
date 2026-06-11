'use client';
import { useState } from 'react';
import { Plus, Trash2, ShoppingBag } from 'lucide-react';
import toast from 'react-hot-toast';
import PageHeader from '@/components/ui/PageHeader';
import Button from '@/components/ui/Button';
import DataTable, { Column } from '@/components/ui/DataTable';
import Modal from '@/components/ui/Modal';
import FormInput from '@/components/ui/FormInput';
import Card from '@/components/ui/Card';
import { useAppContext } from '@/context/AppContext';
import { formatCurrency, formatDate } from '@/utils';
import { Sale, SaleItem } from '@/types';

export default function SalesPage() {
  const { state, dispatch } = useAppContext();
  const [modalOpen, setModalOpen] = useState(false);
  const [items, setItems] = useState<SaleItem[]>([]);
  const [customerName, setCustomerName] = useState('');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [selectedProductId, setSelectedProductId] = useState('');
  const [qty, setQty] = useState(1);
  const sym = state.settings.currencySymbol;

  const addItem = () => {
    const product = state.products.find(p => p.id === selectedProductId);
    if (!product) return toast.error('Select a product');
    if (qty < 1) return toast.error('Quantity must be at least 1');
    if (product.quantity < qty) return toast.error(`Only ${product.quantity} in stock`);
    const existing = items.findIndex(i => i.productId === product.id);
    if (existing >= 0) {
      const updated = [...items];
      updated[existing].quantity += qty;
      updated[existing].subtotal = updated[existing].quantity * product.sellingPrice;
      setItems(updated);
    } else {
      setItems(prev => [...prev, { productId: product.id, productName: product.name, quantity: qty, sellingPrice: product.sellingPrice, subtotal: qty * product.sellingPrice }]);
    }
    setSelectedProductId('');
    setQty(1);
  };

  const removeItem = (idx: number) => setItems(prev => prev.filter((_, i) => i !== idx));

  const total = items.reduce((s, i) => s + i.subtotal, 0);

  const submitSale = () => {
    if (items.length === 0) return toast.error('Add at least one item');
    dispatch({ type: 'ADD_SALE', payload: { items, totalAmount: total, date, customerName: customerName || 'Walk-in' } });
    toast.success('Sale recorded! Stock updated.');
    setItems([]);
    setCustomerName('');
    setDate(new Date().toISOString().split('T')[0]);
    setModalOpen(false);
  };

  const totalRevenue = state.sales.reduce((s, sale) => s + sale.totalAmount, 0);

  const columns: Column<Sale>[] = [
    { key: 'date', header: 'Date', render: s => <span className="text-xs">{formatDate(s.date)}</span> },
    { key: 'customerName', header: 'Customer', render: s => <span className="text-xs font-medium">{s.customerName || 'Walk-in'}</span> },
    { key: 'items', header: 'Items', render: s => <span className="text-xs">{s.items.map(i => i.productName).join(', ')}</span> },
    { key: 'totalAmount', header: 'Total', render: s => <span className="text-sm font-semibold text-emerald-600 dark:text-emerald-400">{formatCurrency(s.totalAmount, sym)}</span> },
  ];

  return (
    <div>
      <PageHeader
        title="Sales"
        subtitle={`${state.sales.length} sales · ${formatCurrency(totalRevenue, sym)} total revenue`}
        action={<Button icon={<Plus size={15} />} onClick={() => setModalOpen(true)}>New Sale</Button>}
      />

      <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 mb-6">
        <Card>
          <p className="text-xs text-slate-500 dark:text-slate-400">Total Sales</p>
          <p className="text-xl font-bold text-slate-800 dark:text-slate-100 mt-1">{state.sales.length}</p>
        </Card>
        <Card>
          <p className="text-xs text-slate-500 dark:text-slate-400">Total Revenue</p>
          <p className="text-xl font-bold text-emerald-600 dark:text-emerald-400 mt-1">{formatCurrency(totalRevenue, sym)}</p>
        </Card>
        <Card>
          <p className="text-xs text-slate-500 dark:text-slate-400">Avg. Sale</p>
          <p className="text-xl font-bold text-slate-800 dark:text-slate-100 mt-1">
            {state.sales.length ? formatCurrency(Math.round(totalRevenue / state.sales.length), sym) : sym + '0'}
          </p>
        </Card>
      </div>

      <div className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-100 dark:border-slate-700 shadow-sm overflow-hidden">
        <DataTable columns={columns} data={state.sales} keyField="id" emptyMessage="No sales yet. Create your first sale!" />
      </div>

      {/* New Sale Modal */}
      <Modal open={modalOpen} onClose={() => { setModalOpen(false); setItems([]); }} title="New Sale" size="lg">
        <div className="space-y-4">
          {/* Customer + Date */}
          <div className="grid grid-cols-2 gap-3">
            <FormInput label="Customer Name" value={customerName} onChange={e => setCustomerName(e.target.value)} placeholder="Walk-in" />
            <FormInput label="Date" type="date" value={date} onChange={e => setDate(e.target.value)} />
          </div>

          {/* Add Item */}
          <div className="bg-slate-50 dark:bg-slate-700/50 rounded-xl p-4 space-y-3">
            <p className="text-xs font-semibold text-slate-600 dark:text-slate-300">Add Items</p>
            <div className="flex gap-2">
              <select
                value={selectedProductId}
                onChange={e => setSelectedProductId(e.target.value)}
                className="flex-1 px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-600 bg-white dark:bg-slate-700 text-sm outline-none"
              >
                <option value="">Select product</option>
                {state.products.filter(p => p.quantity > 0).map(p => (
                  <option key={p.id} value={p.id}>{p.name} — {sym}{p.sellingPrice} (Stock: {p.quantity})</option>
                ))}
              </select>
              <input
                type="number"
                min={1}
                value={qty}
                onChange={e => setQty(Number(e.target.value))}
                className="w-20 px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-600 bg-white dark:bg-slate-700 text-sm outline-none text-center"
              />
              <Button onClick={addItem} icon={<Plus size={14} />} size="md">Add</Button>
            </div>
          </div>

          {/* Cart */}
          {items.length > 0 && (
            <div className="rounded-xl border border-slate-100 dark:border-slate-700 overflow-hidden">
              <div className="bg-slate-50 dark:bg-slate-700/50 px-4 py-2 grid grid-cols-4 text-xs font-semibold text-slate-500 dark:text-slate-400">
                <span className="col-span-2">Product</span><span>Qty</span><span className="text-right">Subtotal</span>
              </div>
              {items.map((item, idx) => (
                <div key={item.productId} className="px-4 py-2.5 grid grid-cols-4 items-center text-sm border-t border-slate-50 dark:border-slate-700/50">
                  <span className="col-span-2 text-xs font-medium text-slate-700 dark:text-slate-200">{item.productName}</span>
                  <span className="text-xs">{item.quantity} × {formatCurrency(item.sellingPrice, sym)}</span>
                  <div className="flex items-center justify-end gap-2">
                    <span className="text-xs font-semibold text-emerald-600 dark:text-emerald-400">{formatCurrency(item.subtotal, sym)}</span>
                    <button onClick={() => removeItem(idx)} className="text-red-400 hover:text-red-600"><Trash2 size={12} /></button>
                  </div>
                </div>
              ))}
              <div className="px-4 py-3 bg-rose-50 dark:bg-rose-900/20 flex justify-between items-center">
                <span className="text-sm font-semibold text-slate-700 dark:text-slate-200">Total</span>
                <span className="text-lg font-bold text-rose-600 dark:text-rose-400">{formatCurrency(total, sym)}</span>
              </div>
            </div>
          )}

          {items.length === 0 && (
            <div className="flex flex-col items-center py-8 text-slate-300 dark:text-slate-600 gap-2">
              <ShoppingBag size={32} />
              <p className="text-sm text-slate-400">Cart is empty</p>
            </div>
          )}

          <div className="flex gap-3 pt-2">
            <Button type="button" variant="outline" className="flex-1" onClick={() => { setModalOpen(false); setItems([]); }}>Cancel</Button>
            <Button className="flex-1" onClick={submitSale} disabled={items.length === 0}>Complete Sale</Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
