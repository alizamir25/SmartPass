export interface SavedPassword {
  id: string;
  website: string;
  username: string;
  password: string;
  category: string;
  tags: string[];
  createdAt: string;
}

export interface Category {
  id: string;
  name: string;
  color: string;
}

export const DEFAULT_CATEGORIES: Category[] = [
  { id: 'work', name: 'Work', color: 'hsl(221 83% 53%)' },
  { id: 'social', name: 'Social', color: 'hsl(262 83% 58%)' },
  { id: 'banking', name: 'Banking', color: 'hsl(142 76% 36%)' },
  { id: 'shopping', name: 'Shopping', color: 'hsl(25 95% 53%)' },
  { id: 'entertainment', name: 'Entertainment', color: 'hsl(346 87% 43%)' },
  { id: 'others', name: 'Others', color: 'hsl(215 15% 65%)' },
];