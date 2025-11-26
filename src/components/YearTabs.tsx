import { Button } from '@/components/ui/button';
import { ChevronLeft, ChevronRight } from 'lucide-react';

interface YearTabsProps {
  selectedYear: number;
  onYearChange: (year: number) => void;
}

export default function YearTabs({ selectedYear, onYearChange }: YearTabsProps) {
  const currentYear = new Date().getFullYear();
  const years = Array.from({ length: 5 }, (_, i) => currentYear - 2 + i);

  return (
    <div className="flex items-center justify-center space-x-2">
      <Button
        variant="outline"
        size="sm"
        onClick={() => onYearChange(selectedYear - 1)}
      >
        <ChevronLeft className="w-4 h-4" />
      </Button>
      
      <div className="flex space-x-1">
        {years.map((year) => (
          <Button
            key={year}
            variant={selectedYear === year ? "default" : "outline"}
            size="sm"
            onClick={() => onYearChange(year)}
            className="min-w-[60px]"
          >
            {year}
          </Button>
        ))}
      </div>

      <Button
        variant="outline"
        size="sm"
        onClick={() => onYearChange(selectedYear + 1)}
      >
        <ChevronRight className="w-4 h-4" />
      </Button>
    </div>
  );
}