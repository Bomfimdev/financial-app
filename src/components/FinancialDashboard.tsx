import { useState, useEffect } from 'react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Plus, Calendar, TrendingUp, TrendingDown, DollarSign } from 'lucide-react';
import YearTabs from './YearTabs';
import MonthTabs from './MonthTabs';
import IncomeSection from './IncomeSection';
import ExpenseSheet from './ExpenseSheet';
import ChartsSection from './ChartsSection';
import CategoryManager from './CategoryManager';
import { Transaction, Category, MonthlyData } from '@/types/financial';

export default function FinancialDashboard() {
  const [selectedYear, setSelectedYear] = useState(new Date().getFullYear());
  const [selectedMonth, setSelectedMonth] = useState(new Date().getMonth() + 1);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [monthlyData, setMonthlyData] = useState<MonthlyData | null>(null);
  const [showCategoryManager, setShowCategoryManager] = useState(false);

  // Mock data for development - Replace with Supabase calls
  useEffect(() => {
    const mockCategories: Category[] = [
      { id: '1', name: 'Salário', type: 'income', color: '#10B981' },
      { id: '2', name: 'Freelance', type: 'income', color: '#059669' },
      { id: '3', name: 'Alimentação', type: 'expense', color: '#EF4444' },
      { id: '4', name: 'Transporte', type: 'expense', color: '#F97316' },
      { id: '5', name: 'Moradia', type: 'expense', color: '#8B5CF6' },
    ];

    const mockTransactions: Transaction[] = [
      {
        id: '1',
        type: 'income',
        amount: 5000,
        category_id: '1',
        description: 'Salário mensal',
        date: `${selectedYear}-${selectedMonth.toString().padStart(2, '0')}-01`
      },
      {
        id: '2',
        type: 'expense',
        amount: 800,
        category_id: '3',
        description: 'Supermercado',
        date: `${selectedYear}-${selectedMonth.toString().padStart(2, '0')}-05`
      },
      {
        id: '3',
        type: 'expense',
        amount: 1200,
        category_id: '5',
        description: 'Aluguel',
        date: `${selectedYear}-${selectedMonth.toString().padStart(2, '0')}-10`
      }
    ];

    setCategories(mockCategories);
    setTransactions(mockTransactions);
  }, [selectedYear, selectedMonth]);

  useEffect(() => {
    const monthTransactions = transactions.filter(t => {
      const transactionDate = new Date(t.date);
      return transactionDate.getFullYear() === selectedYear && 
             transactionDate.getMonth() + 1 === selectedMonth;
    });

    const totalIncome = monthTransactions
      .filter(t => t.type === 'income')
      .reduce((sum, t) => sum + t.amount, 0);

    const totalExpense = monthTransactions
      .filter(t => t.type === 'expense')
      .reduce((sum, t) => sum + t.amount, 0);

    setMonthlyData({
      month: selectedMonth,
      year: selectedYear,
      totalIncome,
      totalExpense,
      balance: totalIncome - totalExpense,
      transactions: monthTransactions
    });
  }, [transactions, selectedYear, selectedMonth]);

  const handleAddTransaction = (transaction: Omit<Transaction, 'id'>) => {
    const newTransaction: Transaction = {
      ...transaction,
      id: Date.now().toString()
    };
    setTransactions(prev => [...prev, newTransaction]);
  };

  const handleUpdateTransaction = (id: string, updates: Partial<Transaction>) => {
    setTransactions(prev => 
      prev.map(t => t.id === id ? { ...t, ...updates } : t)
    );
  };

  const handleDeleteTransaction = (id: string) => {
    setTransactions(prev => prev.filter(t => t.id !== id));
  };

  return (
    <div className="min-h-screen bg-gray-50 p-4">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Controle Financeiro</h1>
            <p className="text-gray-600">Gerencie suas finanças de forma inteligente</p>
          </div>
          <Button 
            onClick={() => setShowCategoryManager(true)}
            variant="outline"
          >
            <Plus className="w-4 h-4 mr-2" />
            Gerenciar Categorias
          </Button>
        </div>

        {/* Year Navigation */}
        <YearTabs 
          selectedYear={selectedYear} 
          onYearChange={setSelectedYear} 
        />

        {/* Month Navigation */}
        <MonthTabs 
          selectedMonth={selectedMonth} 
          onMonthChange={setSelectedMonth} 
        />

        {/* Summary Cards */}
        {monthlyData && (
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Receitas</CardTitle>
                <TrendingUp className="h-4 w-4 text-green-600" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-green-600">
                  R$ {monthlyData.totalIncome.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Despesas</CardTitle>
                <TrendingDown className="h-4 w-4 text-red-600" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-red-600">
                  R$ {monthlyData.totalExpense.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Saldo</CardTitle>
                <DollarSign className="h-4 w-4 text-blue-600" />
              </CardHeader>
              <CardContent>
                <div className={`text-2xl font-bold ${monthlyData.balance >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                  R$ {monthlyData.balance.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Período</CardTitle>
                <Calendar className="h-4 w-4 text-gray-600" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-gray-900">
                  {selectedMonth.toString().padStart(2, '0')}/{selectedYear}
                </div>
              </CardContent>
            </Card>
          </div>
        )}

        {/* Main Content Tabs */}
        <Tabs defaultValue="income" className="space-y-4">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="income">Rendimentos</TabsTrigger>
            <TabsTrigger value="expenses">Planilha de Gastos</TabsTrigger>
            <TabsTrigger value="charts">Gráficos</TabsTrigger>
          </TabsList>

          <TabsContent value="income">
            <IncomeSection
              transactions={monthlyData?.transactions.filter(t => t.type === 'income') || []}
              categories={categories.filter(c => c.type === 'income')}
              onAddTransaction={handleAddTransaction}
              onUpdateTransaction={handleUpdateTransaction}
              onDeleteTransaction={handleDeleteTransaction}
            />
          </TabsContent>

          <TabsContent value="expenses">
            <ExpenseSheet
              transactions={monthlyData?.transactions.filter(t => t.type === 'expense') || []}
              categories={categories.filter(c => c.type === 'expense')}
              onAddTransaction={handleAddTransaction}
              onUpdateTransaction={handleUpdateTransaction}
              onDeleteTransaction={handleDeleteTransaction}
            />
          </TabsContent>

          <TabsContent value="charts">
            <ChartsSection monthlyData={monthlyData} categories={categories} />
          </TabsContent>
        </Tabs>

        {/* Category Manager Modal */}
        {showCategoryManager && (
          <CategoryManager
            categories={categories}
            onClose={() => setShowCategoryManager(false)}
            onUpdateCategories={setCategories}
          />
        )}
      </div>
    </div>
  );
}