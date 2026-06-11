'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useAppContext } from '@/context/AppContext';
import { cn } from '@/utils';
import {
  LayoutDashboard, Package, ShoppingCart, TrendingUp, Receipt,
  BarChart3, Settings, Candy, X, ChevronLeft
} from 'lucide-react';

const NAV_ITEMS = [
  { href: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/inventory', label: 'Inventory', icon: Package },
  { href: '/purchases', label: 'Purchases', icon: ShoppingCart },
  { href: '/sales', label: 'Sales', icon: TrendingUp },
  { href: '/expenses', label: 'Expenses', icon: Receipt },
  { href: '/reports', label: 'Reports', icon: BarChart3 },
  { href: '/settings', label: 'Settings', icon: Settings },
];

export default function Sidebar() {
  const pathname = usePathname();
  const { state, dispatch } = useAppContext();
  const { sidebarOpen } = state;

  return (
    <>
      {/* Mobile overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-black/30 z-30 lg:hidden"
          onClick={() => dispatch({ type: 'TOGGLE_SIDEBAR' })}
        />
      )}

      <aside className={cn(
        'fixed top-0 left-0 h-full z-40 bg-white dark:bg-slate-800 border-r border-slate-100 dark:border-slate-700 transition-all duration-300 flex flex-col',
        sidebarOpen ? 'w-60' : 'w-0 lg:w-16 overflow-hidden',
      )}>
        {/* Logo */}
        <div className={cn('flex items-center gap-3 px-4 py-5 border-b border-slate-100 dark:border-slate-700', !sidebarOpen && 'lg:justify-center lg:px-2')}>
          <div className="w-8 h-8 bg-rose-500 rounded-xl flex items-center justify-center flex-shrink-0">
            <Candy size={16} className="text-white" />
          </div>
          {sidebarOpen && (
            <div className="flex-1 min-w-0">
              <p className="text-sm font-bold text-slate-800 dark:text-slate-100 truncate">Kulfi Ghar</p>
              <p className="text-xs text-slate-400">Candy Shop</p>
            </div>
          )}
          <button
            onClick={() => dispatch({ type: 'TOGGLE_SIDEBAR' })}
            className="lg:flex hidden w-6 h-6 items-center justify-center rounded-md hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-400 flex-shrink-0"
          >
            <ChevronLeft size={14} className={cn('transition-transform', !sidebarOpen && 'rotate-180')} />
          </button>
          <button
            onClick={() => dispatch({ type: 'TOGGLE_SIDEBAR' })}
            className="lg:hidden w-6 h-6 flex items-center justify-center rounded-md text-slate-400"
          >
            <X size={14} />
          </button>
        </div>

        {/* Nav */}
        <nav className="flex-1 py-3 overflow-y-auto overflow-x-hidden">
          {NAV_ITEMS.map(({ href, label, icon: Icon }) => {
            const active = pathname === href || pathname.startsWith(href + '/');
            return (
              <Link
                key={href}
                href={href}
                onClick={() => {
                  if (window.innerWidth < 1024) dispatch({ type: 'TOGGLE_SIDEBAR' });
                }}
                className={cn(
                  'flex items-center gap-3 mx-2 px-3 py-2.5 rounded-xl text-sm font-medium transition-all group',
                  active
                    ? 'bg-rose-50 dark:bg-rose-900/20 text-rose-600 dark:text-rose-400'
                    : 'text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-700/50 hover:text-slate-800 dark:hover:text-slate-200',
                  !sidebarOpen && 'lg:justify-center lg:px-2'
                )}
                title={!sidebarOpen ? label : undefined}
              >
                <Icon size={18} className="flex-shrink-0" />
                {sidebarOpen && <span className="truncate">{label}</span>}
              </Link>
            );
          })}
        </nav>

        {/* Bottom info */}
        {sidebarOpen && (
          <div className="p-4 border-t border-slate-100 dark:border-slate-700">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 bg-gradient-to-br from-amber-400 to-rose-400 rounded-full flex items-center justify-center text-white text-xs font-bold flex-shrink-0">
                PS
              </div>
              <div className="min-w-0">
                <p className="text-xs font-semibold text-slate-700 dark:text-slate-200 truncate">Priya Sharma</p>
                <p className="text-xs text-slate-400 truncate">Owner</p>
              </div>
            </div>
          </div>
        )}
      </aside>
    </>
  );
}
