'use client';
import { useForm } from 'react-hook-form';
import toast from 'react-hot-toast';
import PageHeader from '@/components/ui/PageHeader';
import Button from '@/components/ui/Button';
import FormInput from '@/components/ui/FormInput';
import SelectBox from '@/components/ui/SelectBox';
import Card from '@/components/ui/Card';
import { useAppContext } from '@/context/AppContext';
import { ShopSettings } from '@/types';
import { Store, User, IndianRupee, Bell } from 'lucide-react';

const CURRENCIES = [
  { value: 'INR', label: '₹ Indian Rupee (INR)' },
  { value: 'USD', label: '$ US Dollar (USD)' },
  { value: 'EUR', label: '€ Euro (EUR)' },
  { value: 'GBP', label: '£ British Pound (GBP)' },
];

const CURRENCY_SYMBOLS: Record<string, string> = { INR: '₹', USD: '$', EUR: '€', GBP: '£' };

export default function SettingsPage() {
  const { state, dispatch } = useAppContext();
  const { register, handleSubmit, formState: { errors, isDirty } } = useForm<ShopSettings>({
    defaultValues: state.settings,
  });

  const onSubmit = (data: ShopSettings) => {
    dispatch({ type: 'UPDATE_SETTINGS', payload: { ...data, currencySymbol: CURRENCY_SYMBOLS[data.currency] || '₹' } });
    toast.success('Settings saved!');
  };

  return (
    <div>
      <PageHeader title="Settings" subtitle="Manage your shop details and preferences" />

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6 max-w-2xl">
        {/* Shop Details */}
        <Card>
          <div className="flex items-center gap-2 mb-5">
            <div className="w-8 h-8 bg-rose-50 dark:bg-rose-900/20 rounded-xl flex items-center justify-center">
              <Store size={16} className="text-rose-500" />
            </div>
            <h3 className="text-sm font-semibold text-slate-800 dark:text-slate-100">Shop Details</h3>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <FormInput label="Shop Name" {...register('shopName', { required: 'Required' })} error={errors.shopName?.message} className="col-span-2" />
            <FormInput label="Phone" {...register('phone')} />
            <FormInput label="Email" type="email" {...register('email')} />
            <FormInput label="Address" {...register('address')} className="col-span-2" />
          </div>
        </Card>

        {/* Owner Profile */}
        <Card>
          <div className="flex items-center gap-2 mb-5">
            <div className="w-8 h-8 bg-violet-50 dark:bg-violet-900/20 rounded-xl flex items-center justify-center">
              <User size={16} className="text-violet-500" />
            </div>
            <h3 className="text-sm font-semibold text-slate-800 dark:text-slate-100">Owner Profile</h3>
          </div>
          <div className="flex items-center gap-4 mb-4">
            <div className="w-14 h-14 bg-gradient-to-br from-amber-400 to-rose-400 rounded-2xl flex items-center justify-center text-white text-lg font-bold">
              {state.settings.ownerName.split(' ').map(n => n[0]).join('')}
            </div>
            <div>
              <p className="font-semibold text-slate-800 dark:text-slate-100">{state.settings.ownerName}</p>
              <p className="text-sm text-slate-500">Shop Owner</p>
            </div>
          </div>
          <FormInput label="Owner Name" {...register('ownerName', { required: 'Required' })} error={errors.ownerName?.message} />
        </Card>

        {/* Currency */}
        <Card>
          <div className="flex items-center gap-2 mb-5">
            <div className="w-8 h-8 bg-emerald-50 dark:bg-emerald-900/20 rounded-xl flex items-center justify-center">
              <IndianRupee size={16} className="text-emerald-500" />
            </div>
            <h3 className="text-sm font-semibold text-slate-800 dark:text-slate-100">Currency Settings</h3>
          </div>
          <SelectBox label="Currency" {...register('currency')} options={CURRENCIES} />
        </Card>

        {/* Notifications */}
        <Card>
          <div className="flex items-center gap-2 mb-5">
            <div className="w-8 h-8 bg-amber-50 dark:bg-amber-900/20 rounded-xl flex items-center justify-center">
              <Bell size={16} className="text-amber-500" />
            </div>
            <h3 className="text-sm font-semibold text-slate-800 dark:text-slate-100">Alerts</h3>
          </div>
          <FormInput
            label="Low Stock Threshold"
            type="number"
            {...register('lowStockThreshold', { required: true, min: 1 })}
            hint="Show alert when product stock falls at or below this number"
          />
        </Card>

        <Button type="submit" disabled={!isDirty} size="lg">Save Settings</Button>
      </form>
    </div>
  );
}
