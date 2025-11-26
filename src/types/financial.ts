export interface Transaction {
  id: string;
  user_id?: string;
  type: 'income' | 'expense';
  amount: number;
  category_id: string;
  category?: Category;
  description?: string;
  date: string;
  created_at?: string;
}

export interface Category {
  id: string;
  user_id?: string;
  name: string;
  type: 'income' | 'expense';
  color: string;
  created_at?: string;
}

export interface MonthlyData {
  month: number;
  year: number;
  totalIncome: number;
  totalExpense: number;
  balance: number;
  transactions: Transaction[];
}

export interface YearlyData {
  year: number;
  months: MonthlyData[];
  totalIncome: number;
  totalExpense: number;
  balance: number;
}