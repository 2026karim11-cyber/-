
export interface AIInsight {
  title: string;
  analysis: string;
  recommendations: string[];
  severity: 'info' | 'warning' | 'critical';
}

export interface FinancialDataSnapshot {
  revenue: number;
  expenses: number;
  netProfit: number;
  topExpenses: { name: string; amount: number }[];
  lowStockItems: number;
}