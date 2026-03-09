'use client';

import { useEffect, useState, useMemo } from 'react';
import { useDashboardStore } from '@/store/useStore';
import { fetchAllPrices } from '@/lib/mockApi';
import { Holding } from '@/lib/types';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell
} from 'recharts';
import { format, subMonths } from 'date-fns';

const USD_TO_KRW = 1350;
const COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#8b5cf6', '#ef4444', '#ec4899'];

export default function AnalyticsPage() {
  const transactions = useDashboardStore((state) => state.transactions);
  const [holdings, setHoldings] = useState<Holding[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadData = async () => {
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

      Array.from(holdingMap.values()).forEach((h) => {
        h.averagePrice = h.totalInvestment / h.totalQuantity;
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
      loadData();
    } else {
      setHoldings([]);
      setLoading(false);
    }
  }, [transactions]);

  const totalValueKRW = useMemo(() => {
    return holdings.reduce((acc, h) => {
      return acc + (h.currency === 'USD' ? h.totalValue * USD_TO_KRW : h.totalValue);
    }, 0);
  }, [holdings]);

  // Generate Mock Chart Data ending at current total value
  const chartData = useMemo(() => {
    if (totalValueKRW === 0) return [];
    
    const data = [];
    const baseValue = totalValueKRW * 0.7; // Start at 70% of current value 6 months ago
    
    for (let i = 5; i >= 0; i--) {
      const date = subMonths(new Date(), i);
      const randomVolatility = 1 + (Math.random() * 0.1 - 0.05); // +/- 5%
      const value = i === 0 
        ? totalValueKRW 
        : baseValue + ((totalValueKRW - baseValue) / 5) * (5 - i) * randomVolatility;
        
      data.push({
        name: format(date, 'MMM yyyy'),
        value: Math.round(value),
      });
    }
    return data;
  }, [totalValueKRW]);

  // Prepare Pie Chart Data (Asset Allocation)
  const pieData = useMemo(() => {
    const categoryTotals = { US: 0, KR: 0, Crypto: 0 };
    
    holdings.forEach(h => {
      const valueKRW = h.currency === 'USD' ? h.totalValue * USD_TO_KRW : h.totalValue;
      categoryTotals[h.category] += valueKRW;
    });

    return [
      { name: 'US Stocks', value: categoryTotals.US },
      { name: 'KR Stocks', value: categoryTotals.KR },
      { name: 'Crypto', value: categoryTotals.Crypto },
    ].filter(item => item.value > 0);
  }, [holdings]);

  const formatCurrency = (val: number) => {
    return new Intl.NumberFormat('ko-KR', {
      style: 'currency',
      currency: 'KRW',
      maximumFractionDigits: 0,
    }).format(val);
  };

  const annualizedReturn = 12.4; // Mock CAGR for display purposes

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div>
        <h1 className="text-3xl font-bold tracking-tight text-gray-900 dark:text-white">Analytics</h1>
        <p className="text-gray-500 dark:text-gray-400 mt-1">
          Visualize your portfolio performance and asset allocation over time.
        </p>
      </div>

      {loading ? (
        <div className="flex justify-center p-12">
          <div className="inline-block h-8 w-8 animate-spin rounded-full border-4 border-solid border-blue-600 border-r-transparent align-[-0.125em]" />
        </div>
      ) : transactions.length === 0 ? (
        <div className="bg-white dark:bg-[#121212] rounded-2xl p-12 text-center border border-gray-100 dark:border-gray-800">
          <p className="text-gray-500 dark:text-gray-400">Add some assets to see your analytics.</p>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Main Chart */}
            <div className="lg:col-span-2 bg-white dark:bg-[#121212] p-6 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-800">
              <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-6">Asset Value Trend (6 Months)</h3>
              <div className="h-[300px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={chartData} margin={{ top: 5, right: 20, bottom: 5, left: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#374151" opacity={0.2} />
                    <XAxis 
                      dataKey="name" 
                      axisLine={false}
                      tickLine={false}
                      tick={{ fill: '#6B7280', fontSize: 12 }}
                      dy={10}
                    />
                    <YAxis 
                      axisLine={false}
                      tickLine={false}
                      tick={{ fill: '#6B7280', fontSize: 12 }}
                      tickFormatter={(value) => `₩${(value / 10000).toFixed(0)}만`}
                      dx={-10}
                    />
                    <Tooltip 
                      formatter={(value: any) => [formatCurrency(Number(value)), 'Value']}
                      contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                    />
                    <Line 
                      type="monotone" 
                      dataKey="value" 
                      stroke="#3b82f6" 
                      strokeWidth={3}
                      dot={{ r: 4, strokeWidth: 2 }}
                      activeDot={{ r: 6, strokeWidth: 0 }}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Asset Allocation Pie Chart */}
            <div className="bg-white dark:bg-[#121212] p-6 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-800 flex flex-col">
              <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-2">Asset Allocation</h3>
              <div className="flex-1 flex items-center justify-center min-h-[250px]">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={pieData}
                      cx="50%"
                      cy="50%"
                      innerRadius={60}
                      outerRadius={80}
                      paddingAngle={5}
                      dataKey="value"
                    >
                      {pieData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip 
                      formatter={(value: any) => formatCurrency(Number(value))}
                      contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)', background: '#fff' }}
                    />
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <div className="mt-4 space-y-2">
                {pieData.map((entry, index) => (
                  <div key={entry.name} className="flex justify-between items-center text-sm">
                    <div className="flex items-center gap-2">
                      <div className="w-3 h-3 rounded-full" style={{ backgroundColor: COLORS[index % COLORS.length] }} />
                      <span className="text-gray-600 dark:text-gray-300">{entry.name}</span>
                    </div>
                    <span className="font-medium text-gray-900 dark:text-white">
                      {((entry.value / totalValueKRW) * 100).toFixed(1)}%
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mt-6">
            <div className="bg-white dark:bg-[#121212] p-6 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-800">
              <div className="text-sm text-gray-500 dark:text-gray-400">Total Asset Value</div>
              <div className="text-2xl font-bold mt-1 text-gray-900 dark:text-white">{formatCurrency(totalValueKRW)}</div>
            </div>
            <div className="bg-white dark:bg-[#121212] p-6 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-800">
              <div className="text-sm text-gray-500 dark:text-gray-400">Annualized Return (Est)</div>
              <div className="text-2xl font-bold mt-1 text-blue-600 dark:text-blue-400">+{annualizedReturn}%</div>
            </div>
            <div className="bg-white dark:bg-[#121212] p-6 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-800">
              <div className="text-sm text-gray-500 dark:text-gray-400">Best Performer</div>
              <div className="text-2xl font-bold mt-1 text-gray-900 dark:text-white">
                {holdings.length > 0 
                  ? [...holdings].sort((a, b) => b.yieldPercentage - a.yieldPercentage)[0].symbol 
                  : '-'}
              </div>
            </div>
            <div className="bg-white dark:bg-[#121212] p-6 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-800">
              <div className="text-sm text-gray-500 dark:text-gray-400">Assets Count</div>
              <div className="text-2xl font-bold mt-1 text-gray-900 dark:text-white">{holdings.length}</div>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
