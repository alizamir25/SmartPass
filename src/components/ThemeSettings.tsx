import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Palette, RotateCcw, Check } from 'lucide-react';
import { useTheme, themePresets, type ThemeColors } from '@/hooks/useTheme';

const ThemeSettings = () => {
  const {
    currentTheme,
    isDarkMode,
    customColors,
    setThemePreset,
    setCustomColors,
    toggleDarkMode,
    resetToDefault,
  } = useTheme();

  const [showColorPicker, setShowColorPicker] = useState(false);
  const [tempColors, setTempColors] = useState<ThemeColors>(
    customColors || currentTheme.colors
  );

  const handleColorChange = (colorType: keyof ThemeColors, value: string) => {
    const newColors = { ...tempColors, [colorType]: value };
    setTempColors(newColors);
  };

  const applyCustomColors = () => {
    setCustomColors(tempColors);
    setShowColorPicker(false);
  };

  const hslToHex = (hsl: string) => {
    const [h, s, l] = hsl.split(' ').map(v => parseFloat(v.replace('%', '')));
    const sNorm = s / 100;
    const lNorm = l / 100;

    const c = (1 - Math.abs(2 * lNorm - 1)) * sNorm;
    const x = c * (1 - Math.abs(((h / 60) % 2) - 1));
    const m = lNorm - c / 2;

    let r = 0, g = 0, b = 0;

    if (0 <= h && h < 60) {
      r = c; g = x; b = 0;
    } else if (60 <= h && h < 120) {
      r = x; g = c; b = 0;
    } else if (120 <= h && h < 180) {
      r = 0; g = c; b = x;
    } else if (180 <= h && h < 240) {
      r = 0; g = x; b = c;
    } else if (240 <= h && h < 300) {
      r = x; g = 0; b = c;
    } else if (300 <= h && h < 360) {
      r = c; g = 0; b = x;
    }

    const toHex = (n: number) => {
      const hex = Math.round((n + m) * 255).toString(16);
      return hex.length === 1 ? '0' + hex : hex;
    };

    return `#${toHex(r)}${toHex(g)}${toHex(b)}`;
  };

  const hexToHsl = (hex: string) => {
    const r = parseInt(hex.slice(1, 3), 16) / 255;
    const g = parseInt(hex.slice(3, 5), 16) / 255;
    const b = parseInt(hex.slice(5, 7), 16) / 255;

    const max = Math.max(r, g, b);
    const min = Math.min(r, g, b);
    const diff = max - min;
    const sum = max + min;
    const l = sum / 2;

    let h = 0;
    let s = 0;

    if (diff !== 0) {
      s = l > 0.5 ? diff / (2 - sum) : diff / sum;

      switch (max) {
        case r:
          h = ((g - b) / diff) + (g < b ? 6 : 0);
          break;
        case g:
          h = (b - r) / diff + 2;
          break;
        case b:
          h = (r - g) / diff + 4;
          break;
      }
      h /= 6;
    }

    return `${Math.round(h * 360)} ${Math.round(s * 100)}% ${Math.round(l * 100)}%`;
  };

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Mode Toggle */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Palette className="w-5 h-5" />
            Display Mode
          </CardTitle>
          <CardDescription>
            Switch between light and dark themes
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-between">
            <Label htmlFor="dark-mode" className="text-sm font-medium">
              Dark Mode
            </Label>
            <Switch
              id="dark-mode"
              checked={isDarkMode}
              onCheckedChange={toggleDarkMode}
            />
          </div>
        </CardContent>
      </Card>

      {/* Theme Presets */}
      <Card>
        <CardHeader>
          <CardTitle>Theme Presets</CardTitle>
          <CardDescription>
            Choose from curated color schemes
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {themePresets.map((preset) => (
              <div
                key={preset.id}
                className={`relative p-4 rounded-lg border-2 cursor-pointer transition-all duration-300 hover:shadow-lg ${
                  currentTheme.id === preset.id && !customColors
                    ? 'border-primary bg-primary/5'
                    : 'border-border hover:border-primary/50'
                }`}
                onClick={() => setThemePreset(preset)}
              >
                {currentTheme.id === preset.id && !customColors && (
                  <div className="absolute -top-2 -right-2 w-6 h-6 bg-primary rounded-full flex items-center justify-center">
                    <Check className="w-3 h-3 text-primary-foreground" />
                  </div>
                )}
                
                <div className="flex items-center gap-3 mb-2">
                  <div
                    className="w-8 h-8 rounded-full border-2 border-white/20"
                    style={{ backgroundColor: `hsl(${preset.colors.primary})` }}
                  />
                  <div>
                    <h3 className="font-medium text-sm">{preset.name}</h3>
                    <p className="text-xs text-muted-foreground">{preset.description}</p>
                  </div>
                </div>
                
                <div className="flex gap-1">
                  {Object.entries(preset.colors).slice(0, 4).map(([key, color]) => (
                    <div
                      key={key}
                      className="w-3 h-3 rounded-sm border border-white/20"
                      style={{ backgroundColor: `hsl(${color})` }}
                    />
                  ))}
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Custom Colors */}
      <Card>
        <CardHeader>
          <CardTitle>Custom Colors</CardTitle>
          <CardDescription>
            Create your own color scheme
          </CardDescription>
        </CardHeader>
        <CardContent>
          {customColors && (
            <Badge variant="secondary" className="mb-3">
              Using Custom Theme
            </Badge>
          )}
          
          {!showColorPicker ? (
            <Button 
              variant="outline" 
              onClick={() => setShowColorPicker(true)}
              className="w-full"
            >
              <Palette className="w-4 h-4 mr-2" />
              Customize Colors
            </Button>
          ) : (
            <div className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {Object.entries(tempColors).map(([colorType, hslValue]) => (
                  <div key={colorType} className="space-y-2">
                    <Label className="text-sm font-medium capitalize">
                      {colorType.replace(/([A-Z])/g, ' $1')}
                    </Label>
                    <div className="flex gap-2 items-center">
                      <input
                        type="color"
                        value={hslToHex(hslValue)}
                        onChange={(e) => handleColorChange(colorType as keyof ThemeColors, hexToHsl(e.target.value))}
                        className="w-12 h-8 rounded border border-input cursor-pointer"
                      />
                      <div className="text-xs text-muted-foreground font-mono">
                        hsl({hslValue})
                      </div>
                    </div>
                  </div>
                ))}
              </div>
              
              <div className="flex gap-2">
                <Button onClick={applyCustomColors} size="sm">
                  Apply Colors
                </Button>
                <Button 
                  variant="outline" 
                  onClick={() => setShowColorPicker(false)} 
                  size="sm"
                >
                  Cancel
                </Button>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Reset */}
      <Card>
        <CardHeader>
          <CardTitle>Reset Settings</CardTitle>
          <CardDescription>
            Return to default theme configuration
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Button 
            variant="destructive" 
            onClick={resetToDefault}
            className="w-full"
          >
            <RotateCcw className="w-4 h-4 mr-2" />
            Reset to Default
          </Button>
        </CardContent>
      </Card>
    </div>
  );
};

export default ThemeSettings;