import React from 'react';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Category } from '@/types/password';

interface CategorySelectorProps {
  categories: Category[];
  selectedCategory: string;
  onCategoryChange: (categoryId: string) => void;
  className?: string;
}

export const CategorySelector: React.FC<CategorySelectorProps> = ({
  categories,
  selectedCategory,
  onCategoryChange,
  className
}) => {
  const selectedCat = categories.find(cat => cat.id === selectedCategory);

  return (
    <Select value={selectedCategory} onValueChange={onCategoryChange}>
      <SelectTrigger className={className}>
        <SelectValue>
          {selectedCat ? (
            <div className="flex items-center gap-2">
              <div 
                className="w-3 h-3 rounded-full" 
                style={{ backgroundColor: selectedCat.color }}
              />
              {selectedCat.name}
            </div>
          ) : (
            "Select category"
          )}
        </SelectValue>
      </SelectTrigger>
      <SelectContent>
        {categories.map((category) => (
          <SelectItem key={category.id} value={category.id}>
            <div className="flex items-center gap-2">
              <div 
                className="w-3 h-3 rounded-full" 
                style={{ backgroundColor: category.color }}
              />
              {category.name}
            </div>
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
};

interface CategoryBadgeProps {
  category: Category;
  size?: 'sm' | 'default';
  className?: string;
}

export const CategoryBadge: React.FC<CategoryBadgeProps> = ({
  category,
  size = 'default',
  className
}) => {
  return (
    <Badge
      variant="outline"
      className={`border-0 text-white font-medium ${
        size === 'sm' ? 'text-xs px-2 py-0.5' : 'text-xs px-2 py-1'
      } ${className}`}
      style={{ backgroundColor: category.color }}
    >
      {category.name}
    </Badge>
  );
};