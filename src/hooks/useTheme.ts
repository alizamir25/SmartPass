import { useState, useEffect, createContext, useContext } from 'react';

export interface ThemeColors {
  primary: string;
  background: string;
  foreground: string;
  card: string;
  accent: string;
}

export interface ThemePreset {
  id: string;
  name: string;
  description: string;
  colors: ThemeColors;
}

export const themePresets: ThemePreset[] = [
  {
    id: 'modern-dark',
    name: 'Modern Dark',
    description: 'Sleek dark theme with security focus',
    colors: {
      primary: '220 80% 60%',
      background: '224 71% 4%',
      foreground: '213 31% 91%',
      card: '224 71% 8%',
      accent: '220 80% 15%',
    }
  },
  {
    id: 'minimal-light',
    name: 'Minimal Light',
    description: 'Clean light theme for productivity',
    colors: {
      primary: '220 80% 50%',
      background: '0 0% 98%',
      foreground: '224 71% 4%',
      card: '0 0% 100%',
      accent: '220 80% 95%',
    }
  },
  {
    id: 'cyber-neon',
    name: 'Cyber Neon',
    description: 'Futuristic neon cyberpunk style',
    colors: {
      primary: '300 100% 70%',
      background: '260 100% 5%',
      foreground: '300 100% 90%',
      card: '260 100% 8%',
      accent: '300 100% 15%',
    }
  },
  {
    id: 'professional-blue',
    name: 'Professional Blue',
    description: 'Corporate-friendly blue theme',
    colors: {
      primary: '210 100% 50%',
      background: '210 40% 8%',
      foreground: '210 40% 95%',
      card: '210 40% 12%',
      accent: '210 100% 20%',
    }
  }
];

export interface ThemeContextType {
  currentTheme: ThemePreset;
  isDarkMode: boolean;
  customColors: ThemeColors | null;
  setThemePreset: (preset: ThemePreset) => void;
  setCustomColors: (colors: ThemeColors) => void;
  toggleDarkMode: () => void;
  resetToDefault: () => void;
  applyTheme: (colors: ThemeColors) => void;
}

export const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

export const useTheme = () => {
  const context = useContext(ThemeContext);
  if (context === undefined) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return context;
};

export const useThemeProvider = () => {
  const [currentTheme, setCurrentTheme] = useState<ThemePreset>(themePresets[0]);
  const [isDarkMode, setIsDarkMode] = useState(true);
  const [customColors, setCustomColorsState] = useState<ThemeColors | null>(null);

  // Load theme from localStorage on mount
  useEffect(() => {
    const savedTheme = localStorage.getItem('smartpass-theme');
    const savedDarkMode = localStorage.getItem('smartpass-dark-mode');
    const savedCustomColors = localStorage.getItem('smartpass-custom-colors');

    if (savedTheme) {
      const preset = themePresets.find(p => p.id === savedTheme);
      if (preset) setCurrentTheme(preset);
    }

    if (savedDarkMode !== null) {
      setIsDarkMode(savedDarkMode === 'true');
    }

    if (savedCustomColors) {
      try {
        const colors = JSON.parse(savedCustomColors);
        setCustomColorsState(colors);
      } catch (e) {
        console.error('Failed to parse custom colors:', e);
      }
    }
  }, []);

  // Apply theme to CSS variables
  const applyTheme = (colors: ThemeColors) => {
    const root = document.documentElement;
    root.style.setProperty('--primary', colors.primary);
    root.style.setProperty('--background', colors.background);
    root.style.setProperty('--foreground', colors.foreground);
    root.style.setProperty('--card', colors.card);
    root.style.setProperty('--accent', colors.accent);
    
    // Update other related variables
    root.style.setProperty('--primary-foreground', colors.background);
    root.style.setProperty('--card-foreground', colors.foreground);
    root.style.setProperty('--accent-foreground', colors.foreground);
  };

  // Apply theme when colors change
  useEffect(() => {
    const colorsToApply = customColors || currentTheme.colors;
    applyTheme(colorsToApply);
  }, [currentTheme, customColors]);

  const setThemePreset = (preset: ThemePreset) => {
    setCurrentTheme(preset);
    setCustomColorsState(null);
    localStorage.setItem('smartpass-theme', preset.id);
    localStorage.removeItem('smartpass-custom-colors');
  };

  const setCustomColors = (colors: ThemeColors) => {
    setCustomColorsState(colors);
    localStorage.setItem('smartpass-custom-colors', JSON.stringify(colors));
  };

  const toggleDarkMode = () => {
    const newMode = !isDarkMode;
    setIsDarkMode(newMode);
    localStorage.setItem('smartpass-dark-mode', newMode.toString());
    
    // Switch to appropriate preset based on mode
    if (newMode && currentTheme.id === 'minimal-light') {
      setThemePreset(themePresets[0]); // Modern Dark
    } else if (!newMode && currentTheme.id === 'modern-dark') {
      setThemePreset(themePresets[1]); // Minimal Light
    }
  };

  const resetToDefault = () => {
    setCurrentTheme(themePresets[0]);
    setCustomColorsState(null);
    setIsDarkMode(true);
    localStorage.removeItem('smartpass-theme');
    localStorage.removeItem('smartpass-custom-colors');
    localStorage.removeItem('smartpass-dark-mode');
  };

  return {
    currentTheme,
    isDarkMode,
    customColors,
    setThemePreset,
    setCustomColors,
    toggleDarkMode,
    resetToDefault,
    applyTheme,
  };
};