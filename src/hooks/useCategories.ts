import { useState, useEffect } from 'react';
import { Category, DEFAULT_CATEGORIES } from '@/types/password';

export const useCategories = () => {
  const [categories, setCategories] = useState<Category[]>(DEFAULT_CATEGORIES);

  useEffect(() => {
    const saved = localStorage.getItem('smartpass-categories');
    if (saved) {
      const customCategories = JSON.parse(saved);
      setCategories([...DEFAULT_CATEGORIES, ...customCategories]);
    }
  }, []);

  const addCategory = (name: string, color: string) => {
    const newCategory: Category = {
      id: Date.now().toString(),
      name: name.trim(),
      color,
    };

    const customCategories = categories.filter(cat => 
      !DEFAULT_CATEGORIES.find(def => def.id === cat.id)
    );
    customCategories.push(newCategory);
    
    localStorage.setItem('smartpass-categories', JSON.stringify(customCategories));
    setCategories([...DEFAULT_CATEGORIES, ...customCategories]);
    
    return newCategory;
  };

  const deleteCategory = (id: string) => {
    // Can't delete default categories
    if (DEFAULT_CATEGORIES.find(cat => cat.id === id)) return;
    
    const customCategories = categories.filter(cat => 
      cat.id !== id && !DEFAULT_CATEGORIES.find(def => def.id === cat.id)
    );
    
    localStorage.setItem('smartpass-categories', JSON.stringify(customCategories));
    setCategories([...DEFAULT_CATEGORIES, ...customCategories]);
  };

  return { categories, addCategory, deleteCategory };
};