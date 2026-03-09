import { StockPrice } from './types';

export const MOCK_PRICES: StockPrice[] = [
  { symbol: 'AAPL', name: 'Apple Inc.', currentPrice: 180.50, currency: 'USD', category: 'US' },
  { symbol: 'TSLA', name: 'Tesla Inc.', currentPrice: 200.20, currency: 'USD', category: 'US' },
  { symbol: 'NVDA', name: 'NVIDIA Corp.', currentPrice: 850.10, currency: 'USD', category: 'US' },
  { symbol: 'MSFT', name: 'Microsoft', currentPrice: 420.30, currency: 'USD', category: 'US' },
  { symbol: '005930', name: '삼성전자', currentPrice: 82000, currency: 'KRW', category: 'KR' },
  { symbol: '035420', name: 'NAVER', currentPrice: 200000, currency: 'KRW', category: 'KR' },
  { symbol: '035720', name: '카카오', currentPrice: 53000, currency: 'KRW', category: 'KR' },
  { symbol: 'BTC', name: 'Bitcoin', currentPrice: 65000, currency: 'USD', category: 'Crypto' },
  { symbol: 'ETH', name: 'Ethereum', currentPrice: 3500, currency: 'USD', category: 'Crypto' },
];

export const fetchCurrentPrice = async (symbol: string): Promise<StockPrice | null> => {
  // Simulate network delay
  await new Promise((resolve) => setTimeout(resolve, 300));
  
  const price = MOCK_PRICES.find((p) => p.symbol.toUpperCase() === symbol.toUpperCase());
  return price || null;
};

export const fetchAllPrices = async (): Promise<StockPrice[]> => {
  await new Promise((resolve) => setTimeout(resolve, 300));
  return MOCK_PRICES;
};
