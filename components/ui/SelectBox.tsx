import { SelectHTMLAttributes, forwardRef } from 'react';
import { cn } from '@/utils';

interface SelectBoxProps extends SelectHTMLAttributes<HTMLSelectElement> {
  label?: string;
  error?: string;
  options: { value: string; label: string }[];
  placeholder?: string;
}

const SelectBox = forwardRef<HTMLSelectElement, SelectBoxProps>(
  ({ label, error, options, placeholder, className, ...props }, ref) => {
    return (
      <div className="flex flex-col gap-1">
        {label && (
          <label className="text-sm font-medium text-slate-700 dark:text-slate-300">
            {label}
            {props.required && <span className="text-rose-500 ml-1">*</span>}
          </label>
        )}
        <select
          ref={ref}
          className={cn(
            'px-3 py-2.5 rounded-xl border text-sm bg-white dark:bg-slate-700 text-slate-800 dark:text-slate-100 transition-all outline-none w-full cursor-pointer',
            'border-slate-200 dark:border-slate-600 focus:border-rose-400 dark:focus:border-rose-500 focus:ring-2 focus:ring-rose-100 dark:focus:ring-rose-900/30',
            error && 'border-red-400',
            className
          )}
          {...props}
        >
          {placeholder && <option value="">{placeholder}</option>}
          {options.map(opt => (
            <option key={opt.value} value={opt.value}>{opt.label}</option>
          ))}
        </select>
        {error && <p className="text-xs text-red-500">{error}</p>}
      </div>
    );
  }
);

SelectBox.displayName = 'SelectBox';
export default SelectBox;
