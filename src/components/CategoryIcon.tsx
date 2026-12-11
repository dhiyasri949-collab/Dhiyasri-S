import React from 'react';
import {
  BookOpen,
  Briefcase,
  Car,
  Film,
  Gift,
  HeartPulse,
  Laptop,
  MoreHorizontal,
  Receipt,
  ShoppingBag,
  TrendingUp,
  Utensils,
} from 'lucide-react';

interface CategoryIconProps {
  category: string;
  type?: 'expense' | 'income';
  className?: string;
}

export function CategoryIcon({
  category,
  type = 'expense',
  className = 'w-4 h-4',
}: CategoryIconProps) {
  if (type === 'income') {
    switch (category) {
      case 'Salary':
        return <Briefcase className={className} />;
      case 'Freelance':
        return <Laptop className={className} />;
      case 'Business':
        return <TrendingUp className={className} />;
      case 'Investments':
        return <TrendingUp className={className} />;
      case 'Gift':
        return <Gift className={className} />;
      default:
        return <TrendingUp className={className} />;
    }
  }

  switch (category) {
    case 'Food':
      return <Utensils className={className} />;
    case 'Travel':
      return <Car className={className} />;
    case 'Shopping':
      return <ShoppingBag className={className} />;
    case 'Education':
      return <BookOpen className={className} />;
    case 'Bills':
      return <Receipt className={className} />;
    case 'Entertainment':
      return <Film className={className} />;
    case 'Health':
      return <HeartPulse className={className} />;
    default:
      return <MoreHorizontal className={className} />;
  }
}
