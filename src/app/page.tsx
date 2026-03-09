'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useDashboardStore } from '@/store/useStore';
import { fetchAllPrices } from '@/lib/mockApi';
import { Holding, StockPrice } from '@/lib/types';
import { TrendingUp, TrendingDown, Trash2, ArrowRight } from 'lucide-react';

const USD_TO_KRW = 1350; // Mock exchange rate

export default function DashboardPage() {
  const transactions = useDashboardStore((state) => state.transactions);
  const removeTransaction = useDashboardStore((state) => state.removeTransaction);
  
  const [holdings, setHoldings] = useState<Holding[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadPricesAndCalculate = async () => {
      setLoading(true);
      const prices = await fetchAllPrices();
      
      const holdingMap = new Map<string, Holding>();

      transactions.forEach((tx) => {
        const symbol = tx.symbol.toUpperCase();
        if (!holdingMap.has(symbol)) {
          holdingMap.set(symbol, {
            symbol,
            name: tx.name,
            totalQuantity: 0,
            averagePrice: 0,
            currentPrice: 0,
            totalValue: 0,
            totalInvestment: 0,
            yieldPercentage: 0,
            currency: tx.currency,
            category: tx.category,
          });
        }

        const holding = holdingMap.get(symbol)!;
        holding.totalQuantity += tx.quantity;
        holding.totalInvestment += tx.quantity * tx.purchasePrice;
      });

      // Calculate averages and current values
      Array.from(holdingMap.values()).forEach((h) => {
        h.averagePrice = h.totalInvestment / h.totalQuantity;
        // Find current price or fallback to average (if mock doesn't have it)
        const priceData = prices.find((p) => p.symbol.toUpperCase() === h.symbol);
        h.currentPrice = priceData ? priceData.currentPrice : h.averagePrice;
        h.totalValue = h.totalQuantity * h.currentPrice;
        h.yieldPercentage = ((h.currentPrice - h.averagePrice) / h.averagePrice) * 100;
        holdingMap.set(h.symbol, h);
      });

      setHoldings(Array.from(holdingMap.values()));
      setLoading(false);
    };

    if (transactions.length > 0) {
      loadPricesAndCalculate();
    } else {
      setHoldings([]);
      setLoading(false);
    }
  }, [transactions]);

  // Summaries
  const totalInvestmentKRW = holdings.reduce((acc, h) => {
    return acc + (h.currency === 'USD' ? h.totalInvestment * USD_TO_KRW : h.totalInvestment);
  }, 0);

  const totalValueKRW = holdings.reduce((acc, h) => {
    return acc + (h.currency === 'USD' ? h.totalValue * USD_TO_KRW : h.totalValue);
  }, 0);

  const totalYield = totalInvestmentKRW > 0 
    ? ((totalValueKRW - totalInvestmentKRW) / totalInvestmentKRW) * 100 
    : 0;

  const formatCurrency = (val: number, currency: 'USD' | 'KRW') => {
    return new Intl.NumberFormat('ko-KR', {
      style: 'currency',
      currency: currency,
      maximumFractionDigits: currency === 'USD' ? 2 : 0,
    }).format(val);
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-gray-900 dark:text-white">Portfolio Overview</h1>
          <p className="text-gray-500 dark:text-gray-400 mt-1">
            Track your investments and current valuations across markets.
          </p>
        </div>
        <Link 
          href="/add" 
          className="inline-flex items-center justify-center px-4 py-2 border border-transparent text-sm font-medium rounded-xl shadow-sm text-white bg-blue-600 hover:bg-blue-700 transition"
        >
          Add New Asset <ArrowRight className="ml-2 w-4 h-4" />
        </Link>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white dark:bg-[#121212] rounded-2xl p-6 shadow-sm border border-gray-100 dark:border-gray-800">
          <p className="text-sm font-medium text-gray-500 dark:text-gray-400 mb-1">Total Asset Value (Est. KRW)</p>
          <h2 className="text-3xl font-bold text-gray-900 dark:text-white">
            {formatCurrency(totalValueKRW, 'KRW')}
          </h2>
        </div>
        
        <div className="bg-white dark:bg-[#121212] rounded-2xl p-6 shadow-sm border border-gray-100 dark:border-gray-800">
          <p className="text-sm font-medium text-gray-500 dark:text-gray-400 mb-1">Total Investment (Est. KRW)</p>
          <h2 className="text-3xl font-bold text-gray-900 dark:text-white">
            {formatCurrency(totalInvestmentKRW, 'KRW')}
          </h2>
        </div>
        
        <div className="bg-white dark:bg-[#121212] rounded-2xl p-6 shadow-sm border border-gray-100 dark:border-gray-800">
          <p className="text-sm font-medium text-gray-500 dark:text-gray-400 mb-1">Overall Return</p>
          <div className="flex items-center">
            <h2 className={`text-3xl font-bold ${totalYield >= 0 ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400'}`}>
              {totalYield > 0 ? '+' : ''}{totalYield.toFixed(2)}%
            </h2>
            {totalYield >= 0 ? (
              <TrendingUp className="w-6 h-6 ml-2 text-green-500" />
            ) : (
              <TrendingDown className="w-6 h-6 ml-2 text-red-500" />
            )}
          </div>
        </div>
      </div>

      {/* Holdings Table */}
      <div className="bg-white dark:bg-[#121212] shadow-sm rounded-2xl border border-gray-100 dark:border-gray-800 overflow-hidden">
        <div className="px-6 py-5 border-b border-gray-100 dark:border-gray-800">
          <h3 className="text-lg font-bold text-gray-900 dark:text-white">Current Holdings</h3>
        </div>
        
        <div className="overflow-x-auto">
          {loading ? (
             <div className="p-12 text-center text-gray-500 dark:text-gray-400">
               <div className="inline-block h-8 w-8 animate-spin rounded-full border-4 border-solid border-blue-600 border-r-transparent align-[-0.125em] motion-reduce:animate-[spin_1.5s_linear_infinite]" />
               <p className="mt-4">Fetching live market data...</p>
             </div>
          ) : holdings.length === 0 ? (
            <div className="p-12 text-center">
              <p className="text-gray-500 dark:text-gray-400 mb-4">You have no assets in your portfolio.</p>
              <Link href="/add" className="text-blue-600 hover:text-blue-700 font-medium">
                Add your first asset
              </Link>
            </div>
          ) : (
            <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-800">
              <thead className="bg-gray-50 dark:bg-gray-900/50">
                <tr>
                  <th scope="col" className="px-6 py-4 text-left text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">Asset</th>
                  <th scope="col" className="px-6 py-4 text-right text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">Quantity</th>
                  <th scope="col" className="px-6 py-4 text-right text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">Avg. Price</th>
                  <th scope="col" className="px-6 py-4 text-right text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">Current Price</th>
                  <th scope="col" className="px-6 py-4 text-right text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">Total Value</th>
                  <th scope="col" className="px-6 py-4 text-right text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">Return</th>
                </tr>
              </thead>
              <tbody className="bg-white dark:bg-[#121212] divide-y divide-gray-100 dark:divide-gray-800">
                {holdings.map((h) => (
                  <tr key={h.symbol} className="hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex flex-col">
                        <span className="text-sm font-bold text-gray-900 dark:text-white">{h.symbol}</span>
                        <span className="text-xs text-gray-500 dark:text-gray-400">{h.name}</span>
                        <span className="text-[10px] uppercase font-semibold text-blue-500 mt-1">{h.category}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium text-gray-900 dark:text-white">
                      {h.totalQuantity.toLocaleString()}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-right text-sm text-gray-500 dark:text-gray-300">
                      {formatCurrency(h.averagePrice, h.currency)}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium text-gray-900 dark:text-white">
                      {formatCurrency(h.currentPrice, h.currency)}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-bold text-gray-900 dark:text-white">
                      {formatCurrency(h.totalValue, h.currency)}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-right">
                      <div className={`inline-flex items-center text-sm font-bold ${h.yieldPercentage >= 0 ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400'}`}>
                        {h.yieldPercentage > 0 ? '+' : ''}{h.yieldPercentage.toFixed(2)}%
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
      
      {/* Transaction History */}
      {transactions.length > 0 && (
        <div className="mt-8">
          <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-4">Recent Transactions</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {transactions.slice().reverse().map(tx => (
              <div key={tx.id} className="bg-white dark:bg-[#121212] p-4 rounded-xl border border-gray-100 dark:border-gray-800 flex justify-between items-center shadow-sm">
                <div>
                  <div className="font-bold text-gray-900 dark:text-white flex items-center gap-2">
                    {tx.symbol} <span className="text-xs font-normal text-gray-500">{tx.purchaseDate}</span>
                  </div>
                  <div className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                    Bought {tx.quantity} @ {formatCurrency(tx.purchasePrice, tx.currency)}
                  </div>
                </div>
                <button 
                  onClick={() => removeTransaction(tx.id)}
                  className="text-gray-400 hover:text-red-500 transition-colors p-2 rounded-lg hover:bg-red-50 dark:hover:bg-red-900/20"
                >
                  <Trash2 className="w-5 h-5" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
