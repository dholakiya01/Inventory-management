'use client';
import { useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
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
import Badge from '@/components/ui/Badge';
import ConfirmDialog from '@/components/ui/ConfirmDialog';
import { useAppContext } from '@/context/AppContext';
import { formatCurrency, formatDate } from '@/utils';
import { Expense, ExpenseCategory } from '@/types';
import { EXPENSE_CATEGORIES } from '@/constants';

const schema = z.object({
  category: z.string().min(1, 'Category required'),
  description: z.string().min(2, 'Description required'),
  amount: z.coerce.number().min(1, 'Amount must be > 0'),
  date: z.string().min(1, 'Date required'),
});
type FormData = z.infer<typeof schema>;

const categoryColors: Record<string, 'info' | 'warning' | 'success' | 'danger'> = {
  Rent: 'info', Electricity: 'warning', Salary: 'success', Miscellaneous: 'neutral' as 'danger',
};

export default function ExpensesPage() {
  const { state, dispatch } = useAppContext();
  const [modalOpen, setModalOpen] = useState(false);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const sym = state.settings.currencySymbol;

  const { register, handleSubmit, reset, formState: { errors } } = useForm<FormData>({
    resolver: zodResolver(schema) as never,
    defaultValues: { date: new Date().toISOString().split('T')[0] },
  });

  const onSubmit = (data: FormData) => {
    dispatch({ type: 'ADD_EXPENSE', payload: { ...data, category: data.category as ExpenseCategory } });
    toast.success('Expense added!');
    setModalOpen(false);
    reset({ date: new Date().toISOString().split('T')[0] });
  };

  const total = state.expenses.reduce((s, e) => s + e.amount, 0);

  const columns: Column<Expense>[] = [
    { key: 'date', header: 'Date', render: e => <span className="text-xs">{formatDate(e.date)}</span> },
    { key: 'category', header: 'Category', render: e => <Badge variant={categoryColors[e.category] || 'neutral'}>{e.category}</Badge> },
    { key: 'description', header: 'Description', render: e => <span className="text-xs">{e.description}</span> },
    { key: 'amount', header: 'Amount', render: e => <span className="text-sm font-semibold text-rose-600 dark:text-rose-400">{formatCurrency(e.amount, sym)}</span> },
    { key: 'actions', header: '', render: e => (
      <button onClick={() => setDeleteId(e.id)} className="w-7 h-7 flex items-center justify-center rounded-lg hover:bg-red-50 dark:hover:bg-red-900/20 text-red-400 transition-colors">
        <Trash2 size={13} />
      </button>
    )},
  ];

  return (
    <div>
      <PageHeader
        title="Expenses"
        subtitle={`${state.expenses.length} entries · Total: ${formatCurrency(total, sym)}`}
        action={<Button icon={<Plus size={15} />} onClick={() => setModalOpen(true)}>Add Expense</Button>}
      />

      {/* Category Summary */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-6">
        {EXPENSE_CATEGORIES.map(cat => {
          const amt = state.expenses.filter(e => e.category === cat).reduce((s, e) => s + e.amount, 0);
          return (
            <Card key={cat}>
              <Badge variant={categoryColors[cat] || 'neutral'} size="sm">{cat}</Badge>
              <p className="text-lg font-bold text-slate-800 dark:text-slate-100 mt-2">{formatCurrency(amt, sym)}</p>
              <p className="text-xs text-slate-400 mt-0.5">{state.expenses.filter(e => e.category === cat).length} entries</p>
            </Card>
          );
        })}
      </div>

      <div className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-100 dark:border-slate-700 shadow-sm overflow-hidden">
        <DataTable columns={columns} data={state.expenses} keyField="id" emptyMessage="No expenses recorded yet." />
      </div>

      <Modal open={modalOpen} onClose={() => { setModalOpen(false); reset({ date: new Date().toISOString().split('T')[0] }); }} title="Add Expense">
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <SelectBox label="Category" {...register('category')} error={errors.category?.message} options={EXPENSE_CATEGORIES.map(c => ({ value: c, label: c }))} placeholder="Select category" required />
          <FormInput label="Description" {...register('description')} error={errors.description?.message} placeholder="e.g. Monthly shop rent" required />
          <FormInput label="Amount (₹)" type="number" step="0.01" {...register('amount')} error={errors.amount?.message} required />
          <FormInput label="Date" type="date" {...register('date')} error={errors.date?.message} required />
          <div className="flex gap-3 pt-2">
            <Button type="button" variant="outline" className="flex-1" onClick={() => setModalOpen(false)}>Cancel</Button>
            <Button type="submit" className="flex-1">Add Expense</Button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog open={!!deleteId} onClose={() => setDeleteId(null)} onConfirm={() => { dispatch({ type: 'DELETE_EXPENSE', payload: deleteId! }); toast.success('Deleted'); setDeleteId(null); }} title="Delete Expense" message="Remove this expense entry?" />
    </div>
  );
}
