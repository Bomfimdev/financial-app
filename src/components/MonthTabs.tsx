import { Button } from '@/components/ui/button';

interface MonthTabsProps {
  selectedMonth: number;
  onMonthChange: (month: number) => void;
}

export default function MonthTabs({ selectedMonth, onMonthChange }: MonthTabsProps) {
  const months = [
    { number: 1, name: 'Jan', fullName: 'Janeiro' },
    { number: 2, name: 'Fev', fullName: 'Fevereiro' },
    { number: 3, name: 'Mar', fullName: 'Março' },
    { number: 4, name: 'Abr', fullName: 'Abril' },
    { number: 5, name: 'Mai', fullName: 'Maio' },
    { number: 6, name: 'Jun', fullName: 'Junho' },
    { number: 7, name: 'Jul', fullName: 'Julho' },
    { number: 8, name: 'Ago', fullName: 'Agosto' },
    { number: 9, name: 'Set', fullName: 'Setembro' },
    { number: 10, name: 'Out', fullName: 'Outubro' },
    { number: 11, name: 'Nov', fullName: 'Novembro' },
    { number: 12, name: 'Dez', fullName: 'Dezembro' },
  ];

  return (
    <div className="flex flex-wrap justify-center gap-2">
      {months.map((month) => (
        <Button
          key={month.number}
          variant={selectedMonth === month.number ? "default" : "outline"}
          size="sm"
          onClick={() => onMonthChange(month.number)}
          className="min-w-[50px]"
          title={month.fullName}
        >
          {month.name}
        </Button>
      ))}
    </div>
  );
}