import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, LineChart, Line } from 'recharts';
import { MonthlyData, Category } from '@/types/financial';

interface ChartsSectionProps {
  monthlyData: MonthlyData | null;
  categories: Category[];
}

interface TooltipProps {
  active?: boolean;
  payload?: Array<{
    name: string;
    value: number;
    color: string;
  }>;
  label?: string;
}

export default function ChartsSection({ monthlyData, categories }: ChartsSectionProps) {
  if (!monthlyData) {
    return (
      <div className="flex items-center justify-center h-64">
        <p className="text-gray-500">Carregando dados...</p>
      </div>
    );
  }

  // Prepare data for income vs expense chart
  const incomeVsExpenseData = [
    {
      name: 'Receitas',
      valor: monthlyData.totalIncome,
      fill: '#10B981'
    },
    {
      name: 'Despesas',
      valor: monthlyData.totalExpense,
      fill: '#EF4444'
    }
  ];

  // Prepare data for expenses by category
  const expensesByCategory = categories
    .filter(c => c.type === 'expense')
    .map(category => {
      const categoryTransactions = monthlyData.transactions.filter(
        t => t.category_id === category.id && t.type === 'expense'
      );
      const total = categoryTransactions.reduce((sum, t) => sum + t.amount, 0);
      return {
        name: category.name,
        valor: total,
        fill: category.color
      };
    })
    .filter(item => item.valor > 0)
    .sort((a, b) => b.valor - a.valor);

  // Prepare data for income by category
  const incomeByCategory = categories
    .filter(c => c.type === 'income')
    .map(category => {
      const categoryTransactions = monthlyData.transactions.filter(
        t => t.category_id === category.id && t.type === 'income'
      );
      const total = categoryTransactions.reduce((sum, t) => sum + t.amount, 0);
      return {
        name: category.name,
        valor: total,
        fill: category.color
      };
    })
    .filter(item => item.valor > 0)
    .sort((a, b) => b.valor - a.valor);

  // Prepare daily balance data
  const dailyData = monthlyData.transactions
    .reduce((acc, transaction) => {
      const date = transaction.date;
      if (!acc[date]) {
        acc[date] = { date, income: 0, expense: 0 };
      }
      if (transaction.type === 'income') {
        acc[date].income += transaction.amount;
      } else {
        acc[date].expense += transaction.amount;
      }
      return acc;
    }, {} as Record<string, { date: string; income: number; expense: number }>);

  const dailyBalanceData = Object.values(dailyData)
    .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())
    .map(item => ({
      ...item,
      balance: item.income - item.expense,
      dateFormatted: new Date(item.date).toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' })
    }));

  const CustomTooltip = ({ active, payload, label }: TooltipProps) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-white p-3 border rounded-lg shadow-lg">
          <p className="font-medium">{label}</p>
          {payload.map((entry, index) => (
            <p key={index} style={{ color: entry.color }}>
              {entry.name}: R$ {entry.value.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
            </p>
          ))}
        </div>
      );
    }
    return null;
  };

  return (
    <div className="space-y-6">
      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-gray-600">Taxa de Economia</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {monthlyData.totalIncome > 0 
                ? ((monthlyData.balance / monthlyData.totalIncome) * 100).toFixed(1)
                : 0
              }%
            </div>
            <p className="text-xs text-gray-500 mt-1">
              {monthlyData.balance >= 0 ? 'Economia positiva' : 'Déficit'}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-gray-600">Maior Gasto</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-red-600">
              R$ {expensesByCategory.length > 0 
                ? expensesByCategory[0].valor.toLocaleString('pt-BR', { minimumFractionDigits: 2 })
                : '0,00'
              }
            </div>
            <p className="text-xs text-gray-500 mt-1">
              {expensesByCategory.length > 0 ? expensesByCategory[0].name : 'Nenhum gasto'}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-gray-600">Transações</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {monthlyData.transactions.length}
            </div>
            <p className="text-xs text-gray-500 mt-1">
              Total de movimentações
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Income vs Expense Bar Chart */}
        <Card>
          <CardHeader>
            <CardTitle>Receitas vs Despesas</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={incomeVsExpenseData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" />
                <YAxis tickFormatter={(value) => `R$ ${value.toLocaleString('pt-BR')}`} />
                <Tooltip content={<CustomTooltip />} />
                <Bar dataKey="valor" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Expenses by Category Pie Chart */}
        <Card>
          <CardHeader>
            <CardTitle>Gastos por Categoria</CardTitle>
          </CardHeader>
          <CardContent>
            {expensesByCategory.length > 0 ? (
              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie
                    data={expensesByCategory}
                    cx="50%"
                    cy="50%"
                    outerRadius={100}
                    dataKey="valor"
                    label={({ name, percent }) => `${name} (${(percent * 100).toFixed(1)}%)`}
                  >
                    {expensesByCategory.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.fill} />
                    ))}
                  </Pie>
                  <Tooltip content={<CustomTooltip />} />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <div className="flex items-center justify-center h-[300px] text-gray-500">
                Nenhum gasto registrado
              </div>
            )}
          </CardContent>
        </Card>

        {/* Income by Category */}
        {incomeByCategory.length > 0 && (
          <Card>
            <CardHeader>
              <CardTitle>Receitas por Categoria</CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={incomeByCategory} layout="horizontal">
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis type="number" tickFormatter={(value) => `R$ ${value.toLocaleString('pt-BR')}`} />
                  <YAxis dataKey="name" type="category" width={80} />
                  <Tooltip content={<CustomTooltip />} />
                  <Bar dataKey="valor" radius={[0, 4, 4, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        )}

        {/* Daily Balance Trend */}
        {dailyBalanceData.length > 1 && (
          <Card>
            <CardHeader>
              <CardTitle>Evolução Diária do Saldo</CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <LineChart data={dailyBalanceData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="dateFormatted" />
                  <YAxis tickFormatter={(value) => `R$ ${value.toLocaleString('pt-BR')}`} />
                  <Tooltip content={<CustomTooltip />} />
                  <Line 
                    type="monotone" 
                    dataKey="balance" 
                    stroke="#3B82F6" 
                    strokeWidth={2}
                    dot={{ fill: '#3B82F6', strokeWidth: 2, r: 4 }}
                    name="Saldo"
                  />
                </LineChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        )}
      </div>

      {/* Category Breakdown Table */}
      <Card>
        <CardHeader>
          <CardTitle>Detalhamento por Categoria</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {expensesByCategory.length > 0 && (
              <div>
                <h4 className="font-medium text-red-600 mb-2">Despesas</h4>
                <div className="space-y-2">
                  {expensesByCategory.map((category, index) => (
                    <div key={index} className="flex items-center justify-between p-2 bg-red-50 rounded">
                      <div className="flex items-center gap-2">
                        <div 
                          className="w-4 h-4 rounded-full" 
                          style={{ backgroundColor: category.fill }}
                        />
                        <span>{category.name}</span>
                      </div>
                      <div className="text-right">
                        <div className="font-medium">
                          R$ {category.valor.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                        </div>
                        <div className="text-sm text-gray-500">
                          {((category.valor / monthlyData.totalExpense) * 100).toFixed(1)}% do total
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {incomeByCategory.length > 0 && (
              <div>
                <h4 className="font-medium text-green-600 mb-2">Receitas</h4>
                <div className="space-y-2">
                  {incomeByCategory.map((category, index) => (
                    <div key={index} className="flex items-center justify-between p-2 bg-green-50 rounded">
                      <div className="flex items-center gap-2">
                        <div 
                          className="w-4 h-4 rounded-full" 
                          style={{ backgroundColor: category.fill }}
                        />
                        <span>{category.name}</span>
                      </div>
                      <div className="text-right">
                        <div className="font-medium">
                          R$ {category.valor.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                        </div>
                        <div className="text-sm text-gray-500">
                          {((category.valor / monthlyData.totalIncome) * 100).toFixed(1)}% do total
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}