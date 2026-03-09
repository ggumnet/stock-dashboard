import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { Transaction } from '@/lib/types';

interface DashboardState {
  transactions: Transaction[];
  addTransaction: (tx: Omit<Transaction, 'id'>) => void;
  removeTransaction: (id: string) => void;
}

export const useDashboardStore = create<DashboardState>()(
  persist(
    (set) => ({
      transactions: [],
      addTransaction: (tx) =>
        set((state) => {
          const id = typeof crypto !== 'undefined' && crypto.randomUUID 
            ? crypto.randomUUID() 
            : Math.random().toString(36).substring(2, 15);
          return {
            transactions: [
              ...state.transactions,
              { ...tx, id },
            ],
          };
        }),
      removeTransaction: (id) =>
        set((state) => ({
          transactions: state.transactions.filter((t) => t.id !== id),
        })),
    }),
    {
      name: 'stock-dashboard-storage',
    }
  )
);
