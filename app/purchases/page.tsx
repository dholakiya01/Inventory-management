'use client';
import { useState } from 'react';
import { Plus } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import toast from 'react-hot-toast';
import PageHeader from '@/components/ui/PageHeader';
import Button from '@/components/ui/Button';
import DataTable, { Column } from '@/components/ui/DataTable';
import Modal from '@/components/ui/Modal';
import FormInput from '@/components/ui/FormInput';
import SelectBox from '@/components/ui/SelectBox';
import Card from '@/components/ui/Card';
import { useAppContext } from '@/context/AppContext';
import { formatCurrency, formatDate } from '@/utils';
import { Purchase } from '@/types';

const schema = z.object({
  productId: z.string().min(1, 'Select a product'),
  supplierName: z.string().min(2, 'Required'),
  quantity: z.coerce.number().min(1, 'Must be at least 1'),
  purchasePrice: z.coerce.number().min(0.01, 'Must be > 0'),
  date: z.string().min(1, 'Date required'),
});
type FormData = z.infer<typeof schema>;

export default function PurchasesPage() {
  const { state, dispatch } = useAppContext();
  const [modalOpen, setModalOpen] = useState(false);
  const sym = state.settings.currencySymbol;

  const { register, handleSubmit, watch, reset, setValue, formState: { errors } } = useForm<FormData>({
    resolver: zodResolver(schema) as never,
    defaultValues: { date: new Date().toISOString().split('T')[0] },
  });

  const selectedProductId = watch('productId');
  const selectedProduct = state.products.find(p => p.id === selectedProductId);

  const onProductChange = (id: string) => {
    const product = state.products.find(p => p.id === id);
    if (product) setValue('supplierName', product.supplierName);
  };

  const onSubmit = (data: FormData) => {
    const product = state.products.find(p => p.id === data.productId);
    if (!product) return;
    dispatch({
      type: 'ADD_PURCHASE',
      payload: { ...data, productName: product.name, totalCost: data.quantity * data.purchasePrice }
    });
    toast.success(`Stock updated! Added ${data.quantity} units of ${product.name}`);
    setModalOpen(false);
    reset({ date: new Date().toISOString().split('T')[0] });
  };

  const totalSpent = state.purchases.reduce((s, p) => s + p.totalCost, 0);

  const columns: Column<Purchase>[] = [
    { key: 'date', header: 'Date', render: p => <span className="text-xs">{formatDate(p.date)}</span> },
    { key: 'productName', header: 'Product', render: p => <span className="text-xs font-medium text-slate-800 dark:text-slate-100">{p.productName}</span> },
    { key: 'supplierName', header: 'Supplier', render: p => <span className="text-xs">{p.supplierName}</span> },
    { key: 'quantity', header: 'Qty', render: p => <span className="text-xs font-medium">{p.quantity}</span> },
    { key: 'purchasePrice', header: 'Unit Price', render: p => <span className="text-xs">{formatCurrency(p.purchasePrice, sym)}</span> },
    { key: 'totalCost', header: 'Total Cost', render: p => <span className="text-xs font-semibold text-rose-600 dark:text-rose-400">{formatCurrency(p.totalCost, sym)}</span> },
  ];

  return (
    <div>
      <PageHeader
        title="Purchases"
        subtitle={`${state.purchases.length} purchase records · Total spent: ${formatCurrency(totalSpent, sym)}`}
        action={<Button icon={<Plus size={15} />} onClick={() => setModalOpen(true)}>Add Purchase</Button>}
      />

      {/* Summary Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 mb-6">
        <Card>
          <p className="text-xs text-slate-500 dark:text-slate-400">Total Purchases</p>
          <p className="text-xl font-bold text-slate-800 dark:text-slate-100 mt-1">{state.purchases.length}</p>
        </Card>
        <Card>
          <p className="text-xs text-slate-500 dark:text-slate-400">Total Spent</p>
          <p className="text-xl font-bold text-rose-600 dark:text-rose-400 mt-1">{formatCurrency(totalSpent, sym)}</p>
        </Card>
        <Card>
          <p className="text-xs text-slate-500 dark:text-slate-400">Avg. Order Value</p>
          <p className="text-xl font-bold text-slate-800 dark:text-slate-100 mt-1">
            {state.purchases.length ? formatCurrency(Math.round(totalSpent / state.purchases.length), sym) : sym + '0'}
          </p>
        </Card>
      </div>

      <div className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-100 dark:border-slate-700 shadow-sm overflow-hidden">
        <DataTable columns={columns} data={state.purchases} keyField="id" emptyMessage="No purchases yet. Add your first purchase!" />
      </div>

      <Modal open={modalOpen} onClose={() => { setModalOpen(false); reset({ date: new Date().toISOString().split('T')[0] }); }} title="Add Purchase Entry" size="md">
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <SelectBox
            label="Product"
            {...register('productId')}
            error={errors.productId?.message}
            options={state.products.map(p => ({ value: p.id, label: `${p.name} (Stock: ${p.quantity})` }))}
            placeholder="Select product"
            required
            onChange={e => { register('productId').onChange(e); onProductChange(e.target.value); }}
          />
          {selectedProduct && (
            <div className="bg-amber-50 dark:bg-amber-900/20 rounded-xl p-3 text-xs text-amber-700 dark:text-amber-400">
              Current stock: <strong>{selectedProduct.quantity}</strong> · Last price: <strong>{formatCurrency(selectedProduct.purchasePrice, sym)}</strong>
            </div>
          )}
          <FormInput label="Supplier Name" {...register('supplierName')} error={errors.supplierName?.message} required />
          <div className="grid grid-cols-2 gap-4">
            <FormInput label="Quantity" type="number" {...register('quantity')} error={errors.quantity?.message} required />
            <FormInput label="Purchase Price (₹)" type="number" step="0.01" {...register('purchasePrice')} error={errors.purchasePrice?.message} required />
          </div>
          <FormInput label="Purchase Date" type="date" {...register('date')} error={errors.date?.message} required />
          <div className="flex gap-3 pt-2">
            <Button type="button" variant="outline" className="flex-1" onClick={() => setModalOpen(false)}>Cancel</Button>
            <Button type="submit" className="flex-1">Add Purchase</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
