import { ReactNode } from 'react';
import { PackageOpen } from 'lucide-react';

interface EmptyStateProps {
  title?: string;
  message?: string;
  icon?: ReactNode;
  action?: ReactNode;
}

export default function EmptyState({
  title = 'No data found',
  message = 'There are no items to display.',
  icon = <PackageOpen size={40} />,
  action
}: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center py-16 gap-3 text-slate-400 dark:text-slate-500">
      <div className="text-slate-300 dark:text-slate-600">{icon}</div>
      <div className="text-center">
        <p className="font-semibold text-slate-500 dark:text-slate-400">{title}</p>
        <p className="text-sm mt-1">{message}</p>
      </div>
      {action}
    </div>
  );
}
