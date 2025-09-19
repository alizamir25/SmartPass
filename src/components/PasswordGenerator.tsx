import React, { useState, useCallback, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Slider } from '@/components/ui/slider';
import { Card } from '@/components/ui/card';
import { CategorySelector } from '@/components/ui/category-selector';
import { TagInput } from '@/components/ui/tag-input';
import { Copy, RefreshCw, Save, Check } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { useCategories } from '@/hooks/useCategories';
import { useTags } from '@/hooks/useTags';
import { SavedPassword } from '@/types/password';

interface PasswordOptions {
  length: number;
  includeNumbers: boolean;
  includeSpecialChars: boolean;
  includeUppercase: boolean;
}

const PasswordGenerator = () => {
  const [password, setPassword] = useState('');
  const [options, setOptions] = useState<PasswordOptions>({
    length: 12,
    includeNumbers: true,
    includeSpecialChars: true,
    includeUppercase: true,
  });
  const [website, setWebsite] = useState('');
  const [username, setUsername] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('others');
  const [tags, setTags] = useState<string[]>([]);
  const [copied, setCopied] = useState(false);
  const [saved, setSaved] = useState(false);
  const { toast } = useToast();
  const { categories } = useCategories();
  const { getSuggestions } = useTags();

  const generatePassword = useCallback(() => {
    const lowercase = 'abcdefghijklmnopqrstuvwxyz';
    const uppercase = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
    const numbers = '0123456789';
    const specialChars = '!@#$%^&*()_+-=[]{}|;:,.<>?';

    let charset = lowercase;
    if (options.includeUppercase) charset += uppercase;
    if (options.includeNumbers) charset += numbers;
    if (options.includeSpecialChars) charset += specialChars;

    let result = '';
    for (let i = 0; i < options.length; i++) {
      result += charset.charAt(Math.floor(Math.random() * charset.length));
    }
    setPassword(result);
  }, [options]);

  useEffect(() => {
    generatePassword();
  }, [generatePassword]);

  const copyToClipboard = async () => {
    try {
      await navigator.clipboard.writeText(password);
      setCopied(true);
      toast({
        title: "Password copied!",
        description: "Password has been copied to your clipboard.",
      });
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      toast({
        title: "Failed to copy",
        description: "Could not copy password to clipboard.",
        variant: "destructive",
      });
    }
  };

  const savePassword = () => {
    if (!website.trim()) {
      toast({
        title: "Website required",
        description: "Please enter a website to save the password.",
        variant: "destructive",
      });
      return;
    }

    const savedPasswords = JSON.parse(localStorage.getItem('smartpass-passwords') || '[]');
    const newPassword: SavedPassword = {
      id: Date.now().toString(),
      website: website.trim(),
      username: username.trim() || '',
      password,
      category: selectedCategory,
      tags: tags,
      createdAt: new Date().toISOString(),
    };

    savedPasswords.push(newPassword);
    localStorage.setItem('smartpass-passwords', JSON.stringify(savedPasswords));

    setSaved(true);
    toast({
      title: "Password saved!",
      description: `Password saved for ${website}`,
    });

    // Reset form
    setWebsite('');
    setUsername('');
    setTags([]);
    setSelectedCategory('others');
    setTimeout(() => setSaved(false), 2000);
  };

  const getPasswordStrength = () => {
    const { length, includeNumbers, includeSpecialChars, includeUppercase } = options;
    let score = 0;
    if (length >= 8) score += 1;
    if (length >= 12) score += 1;
    if (includeNumbers) score += 1;
    if (includeSpecialChars) score += 1;
    if (includeUppercase) score += 1;

    if (score >= 4) return { text: 'Very Strong', color: 'text-accent' };
    if (score >= 3) return { text: 'Strong', color: 'text-primary' };
    if (score >= 2) return { text: 'Medium', color: 'text-yellow-500' };
    return { text: 'Weak', color: 'text-destructive' };
  };

  const strength = getPasswordStrength();

  return (
    <div className="space-y-4 animate-fade-in">
      {/* Generated Password Display */}
      <Card className="p-4 bg-card/80 backdrop-blur-sm shadow-card">
        <Label className="text-sm font-medium text-muted-foreground">Generated Password</Label>
        <div className="flex items-center gap-2 mt-2">
          <Input
            value={password}
            readOnly
            className="font-mono text-sm bg-muted/50 border-border/50"
          />
          <Button
            size="sm"
            variant="outline"
            onClick={copyToClipboard}
            className={`transition-bounce ${copied ? 'copy-success' : 'hover:shadow-primary'}`}
          >
            {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
          </Button>
          <Button
            size="sm"
            variant="outline"
            onClick={generatePassword}
            className="hover:shadow-primary transition-smooth"
          >
            <RefreshCw className="w-4 h-4" />
          </Button>
        </div>
        <div className="flex justify-between items-center mt-2">
          <span className="text-xs text-muted-foreground">
            Strength: <span className={strength.color}>{strength.text}</span>
          </span>
          <span className="text-xs text-muted-foreground">{password.length} characters</span>
        </div>
      </Card>

      {/* Password Options */}
      <Card className="p-4 bg-card/80 backdrop-blur-sm shadow-card">
        <h3 className="font-semibold mb-4 flex items-center gap-2">
          <RefreshCw className="w-4 h-4" />
          Password Options
        </h3>
        
        <div className="space-y-4">
          <div>
            <Label className="text-sm">Length: {options.length}</Label>
            <Slider
              value={[options.length]}
              onValueChange={(value) => setOptions(prev => ({ ...prev, length: value[0] }))}
              max={50}
              min={4}
              step={1}
              className="mt-2"
            />
          </div>

          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <Label htmlFor="uppercase" className="text-sm">Include Uppercase Letters</Label>
              <Switch
                id="uppercase"
                checked={options.includeUppercase}
                onCheckedChange={(checked) => setOptions(prev => ({ ...prev, includeUppercase: checked }))}
              />
            </div>
            
            <div className="flex items-center justify-between">
              <Label htmlFor="numbers" className="text-sm">Include Numbers</Label>
              <Switch
                id="numbers"
                checked={options.includeNumbers}
                onCheckedChange={(checked) => setOptions(prev => ({ ...prev, includeNumbers: checked }))}
              />
            </div>
            
            <div className="flex items-center justify-between">
              <Label htmlFor="special" className="text-sm">Include Special Characters</Label>
              <Switch
                id="special"
                checked={options.includeSpecialChars}
                onCheckedChange={(checked) => setOptions(prev => ({ ...prev, includeSpecialChars: checked }))}
              />
            </div>
          </div>
        </div>
      </Card>

      {/* Save Password Section */}
      <Card className="p-4 bg-card/80 backdrop-blur-sm shadow-card">
        <h3 className="font-semibold mb-4 flex items-center gap-2">
          <Save className="w-4 h-4" />
          Save Password
        </h3>
        
        <div className="space-y-3">
          <div>
            <Label htmlFor="website" className="text-sm">Website *</Label>
            <Input
              id="website"
              placeholder="example.com"
              value={website}
              onChange={(e) => setWebsite(e.target.value)}
              className="mt-1"
            />
          </div>
          
          <div>
            <Label htmlFor="username" className="text-sm">Username (Optional)</Label>
            <Input
              id="username"
              placeholder="your.email@example.com"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              className="mt-1"
            />
          </div>

          <div>
            <Label className="text-sm">Category</Label>
            <CategorySelector
              categories={categories}
              selectedCategory={selectedCategory}
              onCategoryChange={setSelectedCategory}
              className="mt-1"
            />
          </div>

          <div>
            <Label className="text-sm">Tags</Label>
            <TagInput
              tags={tags}
              onTagsChange={setTags}
              suggestions={getSuggestions('')}
              placeholder="Add tags (e.g., #personal #work)"
              className="mt-1"
            />
          </div>
          
          <Button
            onClick={savePassword}
            className={`w-full transition-bounce ${saved ? 'copy-success' : 'bg-gradient-primary hover:shadow-primary'}`}
            disabled={!password || !website.trim()}
          >
            {saved ? (
              <>
                <Check className="w-4 h-4 mr-2" />
                Saved!
              </>
            ) : (
              <>
                <Save className="w-4 h-4 mr-2" />
                Save Password
              </>
            )}
          </Button>
        </div>
      </Card>
    </div>
  );
};

export default PasswordGenerator;