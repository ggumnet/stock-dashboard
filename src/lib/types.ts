export type AssetCategory = 'US' | 'KR' | 'Crypto';

export interface StockPrice {
  symbol: string;
  name: string;
  currentPrice: number;
  currency: 'USD' | 'KRW';
  category: AssetCategory;
}

export interface Transaction {
  id: string;
  symbol: string;
  name: string;
  quantity: number;
  purchasePrice: number;
  purchaseDate: string; // ISO string 2024-03-01
  category: AssetCategory;
  currency: 'USD' | 'KRW';
}

export interface Holding {
  symbol: string;
  name: string;
  totalQuantity: number;
  averagePrice: number;
  currentPrice: number;
  totalValue: number;
  totalInvestment: number;
  yieldPercentage: number;
  currency: 'USD' | 'KRW';
  category: AssetCategory;
}
