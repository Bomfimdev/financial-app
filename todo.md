# Sistema de Controle Financeiro - TODO

## Arquivos a serem criados:

1. **src/components/ui/** - Componentes base do Shadcn-ui (já incluídos no template)

2. **src/components/FinancialDashboard.tsx** - Componente principal com navegação por abas

3. **src/components/YearTabs.tsx** - Navegação por anos

4. **src/components/MonthTabs.tsx** - Navegação por meses dentro do ano

5. **src/components/IncomeSection.tsx** - Seção de rendimentos e entradas

6. **src/components/ExpenseSheet.tsx** - Planilha de gastos mensais

7. **src/components/ChartsSection.tsx** - Gráficos e visualizações

8. **src/components/CategoryManager.tsx** - Gerenciamento de categorias

9. **src/lib/supabase.ts** - Configuração do Supabase

10. **src/types/financial.ts** - Tipos TypeScript para dados financeiros

## Funcionalidades:
- ✅ Template Shadcn-ui
- ⏳ Configuração Supabase
- ⏳ Interface principal com abas
- ⏳ Sistema de rendimentos
- ⏳ Planilha de gastos
- ⏳ Gráficos financeiros
- ⏳ Categorias personalizáveis
- ⏳ Persistência de dados

## Estrutura do banco de dados:
- Tabela: transactions (id, user_id, type, amount, category, description, date, created_at)
- Tabela: categories (id, user_id, name, type, color, created_at)