import { useState, useEffect } from 'react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Plus, Calendar, TrendingUp, TrendingDown, DollarSign, AlertCircle, Loader2 } from 'lucide-react';
import YearTabs from './YearTabs';
import MonthTabs from './MonthTabs';
import IncomeSection from './IncomeSection';
import ExpenseSheet from './ExpenseSheet';
import ChartsSection from './ChartsSection';
import CategoryManager from './CategoryManager';
import { MonthlyData } from '@/types/financial';
import { useCategories } from '@/hooks/useCategories';
import { useTransactions } from '@/hooks/useTransactions';

export default function FinancialDashboard() {
  const [selectedYear, setSelectedYear] = useState(new Date().getFullYear());
  const [selectedMonth, setSelectedMonth] = useState(new Date().getMonth() + 1);
  const [monthlyData, setMonthlyData] = useState<MonthlyData | null>(null);
  const [showCategoryManager, setShowCategoryManager] = useState(false);

  const { categories, loading: categoriesLoading, error: categoriesError } = useCategories();
  const { 
    transactions, 
    loading: transactionsLoading, 
    error: transactionsError,
    addTransaction,
    updateTransaction,
    deleteTransaction
  } = useTransactions(selectedYear, selectedMonth);

  const loading = categoriesLoading || transactionsLoading;
  const error = categoriesError || transactionsError;

  useEffect(() => {
    const totalIncome = transactions
      .filter(t => t.type === 'income')
      .reduce((sum, t) => sum + t.amount, 0);

    const totalExpense = transactions
      .filter(t => t.type === 'expense')
      .reduce((sum, t) => sum + t.amount, 0);

    setMonthlyData({
      month: selectedMonth,
      year: selectedYear,
      totalIncome,
      totalExpense,
      balance: totalIncome - totalExpense,
      transactions
    });
  }, [transactions, selectedYear, selectedMonth]);

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <Card className="w-96">
          <CardContent className="flex items-center justify-center p-8">
            <div className="flex items-center gap-3">
              <Loader2 className="w-6 h-6 animate-spin" />
              <span>Carregando dados financeiros...</span>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 p-4">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Error Alert */}
        {error && (
          <Alert variant="destructive">
            <AlertCircle className="h-4 w-4" />
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}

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
              onAddTransaction={addTransaction}
              onUpdateTransaction={updateTransaction}
              onDeleteTransaction={deleteTransaction}
            />
          </TabsContent>

          <TabsContent value="expenses">
            <ExpenseSheet
              transactions={monthlyData?.transactions.filter(t => t.type === 'expense') || []}
              categories={categories.filter(c => c.type === 'expense')}
              onAddTransaction={addTransaction}
              onUpdateTransaction={updateTransaction}
              onDeleteTransaction={deleteTransaction}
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
          />
        )}
      </div>
    </div>
  );
}