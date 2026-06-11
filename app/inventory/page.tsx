'use client';
import { useState } from 'react';
import { Plus, Edit2, Trash2 } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import toast from 'react-hot-toast';
import PageHeader from '@/components/ui/PageHeader';
import Button from '@/components/ui/Button';
import SearchBar from '@/components/ui/SearchBar';
import DataTable, { Column } from '@/components/ui/DataTable';
import Modal from '@/components/ui/Modal';
import FormInput from '@/components/ui/FormInput';
import SelectBox from '@/components/ui/SelectBox';
import Badge from '@/components/ui/Badge';
import ConfirmDialog from '@/components/ui/ConfirmDialog';
import Pagination from '@/components/ui/Pagination';
import { useAppContext } from '@/context/AppContext';
import { useSearch, usePagination } from '@/hooks';
import { formatCurrency, formatDate, isLowStock, getExpiryStatus } from '@/utils';
import { Product } from '@/types';
import { CANDY_CATEGORIES } from '@/constants';

const schema = z.object({
  name: z.string().min(2, 'Name is required'),
  category: z.string().min(1, 'Category is required'),
  purchasePrice: z.coerce.number().min(0.01, 'Must be > 0'),
  sellingPrice: z.coerce.number().min(0.01, 'Must be > 0'),
  quantity: z.coerce.number().min(0, 'Cannot be negative'),
  supplierName: z.string().min(2, 'Supplier is required'),
  expiryDate: z.string().min(1, 'Expiry date is required'),
  lowStockThreshold: z.coerce.number().min(1, 'Must be at least 1'),
});
type FormData = z.infer<typeof schema>;

export default function InventoryPage() {
  const { state, dispatch } = useAppContext();
  const [modalOpen, setModalOpen] = useState(false);
  const [editProduct, setEditProduct] = useState<Product | null>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [categoryFilter, setCategoryFilter] = useState('');
  const { query, setQuery, filtered: searched } = useSearch(state.products, ['name', 'category', 'supplierName']);
  const sym = state.settings.currencySymbol;

  const filtered = categoryFilter ? searched.filter(p => p.category === categoryFilter) : searched;
  const { page, setPage, totalPages, paginated } = usePagination(filtered, 8);

  const { register, handleSubmit, reset, formState: { errors } } = useForm<FormData>({
    resolver: zodResolver(schema) as never,
    defaultValues: editProduct || undefined,
  });

  const openAdd = () => { setEditProduct(null); reset({}); setModalOpen(true); };
  const openEdit = (p: Product) => { setEditProduct(p); reset(p); setModalOpen(true); };
  const closeModal = () => { setModalOpen(false); setEditProduct(null); reset({}); };

  const onSubmit = (data: FormData) => {
    if (editProduct) {
      dispatch({ type: 'UPDATE_PRODUCT', payload: { ...editProduct, ...data } });
      toast.success('Product updated!');
    } else {
      dispatch({ type: 'ADD_PRODUCT', payload: data });
      toast.success('Product added!');
    }
    closeModal();
  };

  const handleDelete = () => {
    if (deleteId) {
      dispatch({ type: 'DELETE_PRODUCT', payload: deleteId });
      toast.success('Product deleted');
      setDeleteId(null);
    }
  };

  const columns: Column<Product>[] = [
    { key: 'name', header: 'Product', render: p => (
      <div>
        <p className="font-medium text-slate-800 dark:text-slate-100 text-xs">{p.name}</p>
        <p className="text-xs text-slate-400">{p.supplierName}</p>
      </div>
    )},
    { key: 'category', header: 'Category', render: p => <Badge variant="neutral">{p.category}</Badge> },
    { key: 'purchasePrice', header: 'Buy Price', render: p => <span className="text-xs">{formatCurrency(p.purchasePrice, sym)}</span> },
    { key: 'sellingPrice', header: 'Sell Price', render: p => <span className="text-xs font-medium text-emerald-600 dark:text-emerald-400">{formatCurrency(p.sellingPrice, sym)}</span> },
    { key: 'quantity', header: 'Stock', render: p => (
      <div className="flex items-center gap-2">
        <span className="text-xs font-medium">{p.quantity}</span>
        {isLowStock(p.quantity, p.lowStockThreshold) && (
          <Badge variant={p.quantity === 0 ? 'danger' : 'warning'}>{p.quantity === 0 ? 'Out' : 'Low'}</Badge>
        )}
      </div>
    )},
    { key: 'expiryDate', header: 'Expiry', render: p => {
      const status = getExpiryStatus(p.expiryDate);
      return <Badge variant={status === 'expired' ? 'danger' : status === 'expiring-soon' ? 'warning' : 'success'}>{formatDate(p.expiryDate)}</Badge>;
    }},
    { key: 'actions', header: 'Actions', render: p => (
      <div className="flex gap-1">
        <button onClick={() => openEdit(p)} className="w-7 h-7 flex items-center justify-center rounded-lg hover:bg-blue-50 dark:hover:bg-blue-900/20 text-blue-500 transition-colors">
          <Edit2 size={13} />
        </button>
        <button onClick={() => setDeleteId(p.id)} className="w-7 h-7 flex items-center justify-center rounded-lg hover:bg-red-50 dark:hover:bg-red-900/20 text-red-400 transition-colors">
          <Trash2 size={13} />
        </button>
      </div>
    )},
  ];

  return (
    <div>
      <PageHeader
        title="Inventory"
        subtitle={`${state.products.length} products · ${state.products.filter(p => isLowStock(p.quantity, p.lowStockThreshold)).length} low stock`}
        action={<Button icon={<Plus size={15} />} onClick={openAdd}>Add Product</Button>}
      />

      <div className="flex flex-col sm:flex-row gap-3 mb-4">
        <SearchBar value={query} onChange={setQuery} placeholder="Search products..." className="flex-1" />
        <select
          value={categoryFilter}
          onChange={e => setCategoryFilter(e.target.value)}
          className="px-3 py-2.5 rounded-xl border border-slate-200 dark:border-slate-600 bg-white dark:bg-slate-700 text-sm text-slate-700 dark:text-slate-200 outline-none"
        >
          <option value="">All Categories</option>
          {CANDY_CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
        </select>
      </div>

      <div className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-100 dark:border-slate-700 shadow-sm overflow-hidden">
        <DataTable columns={columns} data={paginated} keyField="id" emptyMessage="No products found. Add your first candy!" />
        <div className="px-4 pb-4">
          <Pagination page={page} totalPages={totalPages} onPageChange={setPage} totalItems={filtered.length} pageSize={8} />
        </div>
      </div>

      {/* Add/Edit Modal */}
      <Modal open={modalOpen} onClose={closeModal} title={editProduct ? 'Edit Product' : 'Add New Product'} size="lg">
        <form onSubmit={handleSubmit(onSubmit)} className="grid grid-cols-2 gap-4">
          <FormInput label="Product Name" {...register('name')} error={errors.name?.message} placeholder="e.g. Dairy Milk" required className="col-span-2" />
          <SelectBox label="Category" {...register('category')} error={errors.category?.message} options={CANDY_CATEGORIES.map(c => ({ value: c, label: c }))} placeholder="Select category" required />
          <FormInput label="Supplier Name" {...register('supplierName')} error={errors.supplierName?.message} placeholder="e.g. Cadbury India" required />
          <FormInput label="Purchase Price (₹)" type="number" step="0.01" {...register('purchasePrice')} error={errors.purchasePrice?.message} required />
          <FormInput label="Selling Price (₹)" type="number" step="0.01" {...register('sellingPrice')} error={errors.sellingPrice?.message} required />
          <FormInput label="Quantity" type="number" {...register('quantity')} error={errors.quantity?.message} required />
          <FormInput label="Low Stock Threshold" type="number" {...register('lowStockThreshold')} error={errors.lowStockThreshold?.message} hint="Alert when stock ≤ this value" />
          <FormInput label="Expiry Date" type="date" {...register('expiryDate')} error={errors.expiryDate?.message} required className="col-span-2" />
          <div className="col-span-2 flex gap-3 pt-2">
            <Button type="button" variant="outline" className="flex-1" onClick={closeModal}>Cancel</Button>
            <Button type="submit" className="flex-1">{editProduct ? 'Update Product' : 'Add Product'}</Button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={!!deleteId}
        onClose={() => setDeleteId(null)}
        onConfirm={handleDelete}
        title="Delete Product"
        message="Are you sure you want to delete this product? This action cannot be undone."
      />
    </div>
  );
}
