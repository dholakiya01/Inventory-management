import type { Metadata } from 'next';
import './globals.css';
import { AppProvider } from '@/context/AppContext';
import { Toaster } from 'react-hot-toast';
import Sidebar from '@/components/layout/Sidebar';
import Navbar from '@/components/layout/Navbar';

export const metadata: Metadata = {
  title: 'Kulfi Ghar — Candy Shop Manager',
  description: 'Inventory & sales management for candy shops',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body>
        <AppProvider>
          <div className="flex min-h-screen bg-slate-50 dark:bg-slate-900">
            <Sidebar />
            <div className="flex-1 flex flex-col min-w-0 lg:ml-16 transition-all duration-300">
              <Navbar />
              <main className="flex-1 p-4 sm:p-6 overflow-auto">
                {children}
              </main>
            </div>
          </div>
          <Toaster
            position="top-right"
            toastOptions={{
              className: '!bg-white dark:!bg-slate-800 !text-slate-800 dark:!text-slate-100 !shadow-lg !rounded-xl !text-sm !border !border-slate-100 dark:!border-slate-700',
              duration: 3000,
            }}
          />
        </AppProvider>
      </body>
    </html>
  );
}
