import { useState, useEffect } from 'react';

export const useTags = () => {
  const [allTags, setAllTags] = useState<string[]>([]);

  useEffect(() => {
    // Extract all unique tags from saved passwords
    const passwords = JSON.parse(localStorage.getItem('smartpass-passwords') || '[]');
    const tags = new Set<string>();
    
    passwords.forEach((password: any) => {
      if (password.tags) {
        password.tags.forEach((tag: string) => tags.add(tag));
      }
    });
    
    setAllTags(Array.from(tags).sort());
  }, []);

  const addTag = (tag: string) => {
    const normalizedTag = tag.toLowerCase().trim().replace(/^#/, '');
    if (!normalizedTag || allTags.includes(normalizedTag)) return;
    
    const newTags = [...allTags, normalizedTag].sort();
    setAllTags(newTags);
  };

  const getSuggestions = (input: string): string[] => {
    if (!input) return allTags.slice(0, 8);
    
    const normalizedInput = input.toLowerCase().replace(/^#/, '');
    return allTags
      .filter(tag => tag.includes(normalizedInput))
      .slice(0, 8);
  };

  return { allTags, addTag, getSuggestions };
};