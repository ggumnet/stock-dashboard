'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useDashboardStore } from '@/store/useStore';
import { AssetCategory } from '@/lib/types';
import { Calculator, Calendar, Tag, Layers, Search } from 'lucide-react';

export default function AddTransactionPage() {
  const router = useRouter();
  const addTransaction = useDashboardStore((state) => state.addTransaction);

  const [category, setCategory] = useState<AssetCategory>('US');
  const [symbol, setSymbol] = useState('');
  const [name, setName] = useState('');
  const [quantity, setQuantity] = useState('');
  const [purchasePrice, setPurchasePrice] = useState('');
  const [purchaseDate, setPurchaseDate] = useState(new Date().toISOString().split('T')[0]);

  const currency = category === 'KR' ? 'KRW' : 'USD';

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!symbol || !quantity || !purchasePrice || !purchaseDate) return;

    addTransaction({
      symbol: symbol.toUpperCase(),
      name: name || symbol.toUpperCase(),
      quantity: Number(quantity),
      purchasePrice: Number(purchasePrice),
      purchaseDate,
      category,
      currency,
    });

    router.push('/');
  };

  return (
    <div className="max-w-2xl mx-auto">
      <div className="mb-8">
        <h1 className="text-3xl font-bold tracking-tight text-gray-900 dark:text-white mb-2">
          Add New Asset
        </h1>
        <p className="text-gray-500 dark:text-gray-400">
          Record your stock or crypto purchase to track its performance.
        </p>
      </div>

      <div className="bg-white dark:bg-[#121212] shadow-sm ring-1 ring-gray-200 dark:ring-gray-800 rounded-2xl p-6 sm:p-8">
        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Asset Category
            </label>
            <div className="grid grid-cols-3 gap-3">
              {(['US', 'KR', 'Crypto'] as AssetCategory[]).map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setCategory(cat)}
                  className={`py-3 px-4 rounded-xl text-sm font-medium flex items-center justify-center transition-all ${
                    category === cat
                      ? 'bg-blue-50 text-blue-700 dark:bg-blue-500/10 dark:text-blue-400 ring-1 ring-blue-500'
                      : 'bg-gray-50 dark:bg-gray-800/50 text-gray-500 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800 ring-1 ring-transparent hover:ring-gray-200 dark:hover:ring-gray-700'
                  }`}
                >
                  <Layers className="w-4 h-4 mr-2 hidden sm:block" />
                  {cat === 'US' ? 'US Stocks' : cat === 'KR' ? 'KR Stocks' : 'Crypto'}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label htmlFor="symbol" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Ticker Symbol
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <Search className="h-5 w-5 text-gray-400" />
                </div>
                <input
                  type="text"
                  id="symbol"
                  required
                  placeholder={category === 'US' ? 'AAPL' : category === 'KR' ? '005930' : 'BTC'}
                  value={symbol}
                  onChange={(e) => setSymbol(e.target.value)}
                  className="block w-full pl-10 pr-3 py-3 rounded-xl bg-gray-50 dark:bg-gray-800 border-transparent focus:bg-white dark:focus:bg-gray-900 focus:ring-2 focus:ring-blue-500 focus:border-transparent sm:text-sm text-gray-900 dark:text-white transition-colors"
                />
              </div>
            </div>

            <div>
              <label htmlFor="name" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Asset Name <span className="text-gray-400 font-normal">(Optional)</span>
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <Tag className="h-5 w-5 text-gray-400" />
                </div>
                <input
                  type="text"
                  id="name"
                  placeholder="e.g. Apple Inc."
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="block w-full pl-10 pr-3 py-3 rounded-xl bg-gray-50 dark:bg-gray-800 border-transparent focus:bg-white dark:focus:bg-gray-900 focus:ring-2 focus:ring-blue-500 focus:border-transparent sm:text-sm text-gray-900 dark:text-white transition-colors"
                />
              </div>
            </div>

            <div>
              <label htmlFor="quantity" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Quantity
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <Calculator className="h-5 w-5 text-gray-400" />
                </div>
                <input
                  type="number"
                  id="quantity"
                  required
                  min="0"
                  step="any"
                  placeholder="10"
                  value={quantity}
                  onChange={(e) => setQuantity(e.target.value)}
                  className="block w-full pl-10 pr-3 py-3 rounded-xl bg-gray-50 dark:bg-gray-800 border-transparent focus:bg-white dark:focus:bg-gray-900 focus:ring-2 focus:ring-blue-500 focus:border-transparent sm:text-sm text-gray-900 dark:text-white transition-colors"
                />
              </div>
            </div>

            <div>
              <label htmlFor="price" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Purchase Price
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <span className="text-gray-500 sm:text-sm font-medium">{currency === 'USD' ? '$' : '₩'}</span>
                </div>
                <input
                  type="number"
                  id="price"
                  required
                  min="0"
                  step="any"
                  placeholder={currency === 'USD' ? '150.00' : '80000'}
                  value={purchasePrice}
                  onChange={(e) => setPurchasePrice(e.target.value)}
                  className="block w-full pl-10 pr-12 py-3 rounded-xl bg-gray-50 dark:bg-gray-800 border-transparent focus:bg-white dark:focus:bg-gray-900 focus:ring-2 focus:ring-blue-500 focus:border-transparent sm:text-sm text-gray-900 dark:text-white transition-colors"
                />
                <div className="absolute inset-y-0 right-0 pr-4 flex items-center pointer-events-none">
                  <span className="text-gray-500 sm:text-sm font-medium">{currency}</span>
                </div>
              </div>
            </div>

            <div className="md:col-span-2">
              <label htmlFor="date" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Purchase Date
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <Calendar className="h-5 w-5 text-gray-400" />
                </div>
                <input
                  type="date"
                  id="date"
                  required
                  value={purchaseDate}
                  onChange={(e) => setPurchaseDate(e.target.value)}
                  className="block w-full pl-10 pr-3 py-3 rounded-xl bg-gray-50 dark:bg-gray-800 border-transparent focus:bg-white dark:focus:bg-gray-900 focus:ring-2 focus:ring-blue-500 focus:border-transparent sm:text-sm text-gray-900 dark:text-white transition-colors"
                />
              </div>
            </div>
          </div>

          <div className="pt-4 mt-8 border-t border-gray-100 dark:border-gray-800">
            <button
              type="submit"
              className="w-full flex justify-center py-4 px-4 border border-transparent rounded-xl shadow-sm text-base font-bold text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition-all transform hover:-translate-y-0.5"
            >
              Add to Portfolio
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
