'use client';
import { useAppContext } from '@/context/AppContext';
import { Menu, Sun, Moon, Bell } from 'lucide-react';
import { usePathname } from 'next/navigation';

const PAGE_TITLES: Record<string, string> = {
  '/dashboard': 'Dashboard',
  '/inventory': 'Inventory Management',
  '/purchases': 'Purchase Management',
  '/sales': 'Sales Management',
  '/expenses': 'Expense Management',
  '/reports': 'Reports',
  '/settings': 'Settings',
};

export default function Navbar() {
  const { state, dispatch } = useAppContext();
  const pathname = usePathname();
  const title = PAGE_TITLES[pathname] || 'Kulfi Ghar';
  const lowStockCount = state.products.filter(p => p.quantity <= p.lowStockThreshold).length;

  return (
    <header className="sticky top-0 z-20 bg-white/80 dark:bg-slate-800/80 backdrop-blur-sm border-b border-slate-100 dark:border-slate-700 px-4 py-3 flex items-center gap-3">
      <button
        onClick={() => dispatch({ type: 'TOGGLE_SIDEBAR' })}
        className="w-9 h-9 flex items-center justify-center rounded-xl hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300 transition-colors"
      >
        <Menu size={18} />
      </button>

      <h2 className="flex-1 text-sm font-semibold text-slate-700 dark:text-slate-200 truncate">{title}</h2>

      <div className="flex items-center gap-1">
        {/* Low stock alert */}
        {lowStockCount > 0 && (
          <div className="relative">
            <button className="w-9 h-9 flex items-center justify-center rounded-xl hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-500 dark:text-slate-400 transition-colors">
              <Bell size={17} />
            </button>
            <span className="absolute -top-0.5 -right-0.5 w-4 h-4 bg-rose-500 text-white text-xs rounded-full flex items-center justify-center font-semibold">
              {lowStockCount}
            </span>
          </div>
        )}

        {/* Dark mode toggle */}
        <button
          onClick={() => dispatch({ type: 'TOGGLE_DARK_MODE' })}
          className="w-9 h-9 flex items-center justify-center rounded-xl hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-500 dark:text-slate-400 transition-colors"
        >
          {state.darkMode ? <Sun size={17} /> : <Moon size={17} />}
        </button>
      </div>
    </header>
  );
}
