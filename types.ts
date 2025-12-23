
export type TransactionType = 'DELIVERY' | 'PAYMENT' | 'DEBT_ADJUSTMENT' | 'DIRECT_SALE' | 'PERSONAL_USE';

export interface Transaction {
  id: string;
  type: TransactionType;
  amount: number; // R$ (Total value or Cost value for personal use)
  weight: number; // grams
  pricePerGram?: number;
  timestamp: number;
  description?: string;
}

export interface Reseller {
  id: string;
  name: string;
  totalDebt: number;
  totalGrams: number;
  transactions: Transaction[];
}

export interface AppSettings {
  baseCostPerGram: number; // R$ per gram
  suggestedSalePrice: number; // R$ per gram
}

export interface AppState {
  resellers: Reseller[];
  directSales: Transaction[];
  personalUse: Transaction[];
  currentStock: number; // total grams in possession
  settings: AppSettings;
}
