import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { CategoryBadge } from '@/components/ui/category-selector';
import { Search, Copy, Eye, EyeOff, Trash2, Check, Globe, Filter, X } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { useCategories } from '@/hooks/useCategories';
import { SavedPassword } from '@/types/password';

const PasswordManager = () => {
  const [passwords, setPasswords] = useState<SavedPassword[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategories, setSelectedCategories] = useState<string[]>([]);
  const [selectedTags, setSelectedTags] = useState<string[]>([]);
  const [visiblePasswords, setVisiblePasswords] = useState<Set<string>>(new Set());
  const [copiedPasswords, setCopiedPasswords] = useState<Set<string>>(new Set());
  const [showFilters, setShowFilters] = useState(false);
  const { toast } = useToast();
  const { categories } = useCategories();

  useEffect(() => {
    const loadPasswords = () => {
      const saved = localStorage.getItem('smartpass-passwords');
      if (saved) {
        setPasswords(JSON.parse(saved));
      }
    };
    loadPasswords();
  }, []);

  const filteredPasswords = passwords.filter((password) => {
    // Text search
    const matchesSearch = password.website.toLowerCase().includes(searchTerm.toLowerCase()) ||
      password.username.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (password.tags || []).some(tag => tag.toLowerCase().includes(searchTerm.toLowerCase()));

    // Category filter
    const matchesCategory = selectedCategories.length === 0 || 
      selectedCategories.includes(password.category || 'others');

    // Tag filter
    const matchesTags = selectedTags.length === 0 ||
      selectedTags.some(tag => (password.tags || []).includes(tag));

    return matchesSearch && matchesCategory && matchesTags;
  });

  const togglePasswordVisibility = (id: string) => {
    const newVisiblePasswords = new Set(visiblePasswords);
    if (newVisiblePasswords.has(id)) {
      newVisiblePasswords.delete(id);
    } else {
      newVisiblePasswords.add(id);
    }
    setVisiblePasswords(newVisiblePasswords);
  };

  const copyPassword = async (password: string, id: string, website: string) => {
    try {
      await navigator.clipboard.writeText(password);
      const newCopiedPasswords = new Set(copiedPasswords);
      newCopiedPasswords.add(id);
      setCopiedPasswords(newCopiedPasswords);
      
      toast({
        title: "Password copied!",
        description: `Password for ${website} copied to clipboard.`,
      });

      setTimeout(() => {
        setCopiedPasswords(prev => {
          const updated = new Set(prev);
          updated.delete(id);
          return updated;
        });
      }, 2000);
    } catch (err) {
      toast({
        title: "Failed to copy",
        description: "Could not copy password to clipboard.",
        variant: "destructive",
      });
    }
  };

  const deletePassword = (id: string, website: string) => {
    const updatedPasswords = passwords.filter(p => p.id !== id);
    setPasswords(updatedPasswords);
    localStorage.setItem('smartpass-passwords', JSON.stringify(updatedPasswords));
    
    toast({
      title: "Password deleted",
      description: `Password for ${website} has been removed.`,
    });
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    });
  };

  // Get all unique tags from passwords
  const allTags = Array.from(
    new Set(passwords.flatMap(p => p.tags || []))
  ).sort();

  const toggleCategoryFilter = (categoryId: string) => {
    setSelectedCategories(prev => 
      prev.includes(categoryId) 
        ? prev.filter(c => c !== categoryId)
        : [...prev, categoryId]
    );
  };

  const toggleTagFilter = (tag: string) => {
    setSelectedTags(prev => 
      prev.includes(tag) 
        ? prev.filter(t => t !== tag)
        : [...prev, tag]
    );
  };

  const clearFilters = () => {
    setSelectedCategories([]);
    setSelectedTags([]);
    setSearchTerm('');
  };

  const getFaviconUrl = (website: string) => {
    const domain = website.replace(/^https?:\/\//, '').replace(/^www\./, '').split('/')[0];
    return `https://www.google.com/s2/favicons?domain=${domain}&sz=32`;
  };

  return (
    <div className="space-y-4 animate-fade-in">
      {/* Search and Filter Bar */}
      <div className="space-y-3">
        <div className="flex gap-2">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              placeholder="Search passwords, tags..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10 bg-card/50 border-border/50"
            />
          </div>
          <Button
            variant="outline"
            size="sm"
            onClick={() => setShowFilters(!showFilters)}
            className={`flex items-center gap-2 ${showFilters ? 'bg-primary/10 text-primary' : ''}`}
          >
            <Filter className="w-4 h-4" />
            Filters
            {(selectedCategories.length > 0 || selectedTags.length > 0) && (
              <Badge variant="secondary" className="text-xs px-1.5 py-0.5">
                {selectedCategories.length + selectedTags.length}
              </Badge>
            )}
          </Button>
        </div>

        {/* Filter Panel */}
        {showFilters && (
          <Card className="p-4 bg-card/80 backdrop-blur-sm animate-fade-in">
            <div className="space-y-3">
              {/* Category Filters */}
              <div>
                <Label className="text-sm font-medium mb-2 block">Categories</Label>
                <div className="flex flex-wrap gap-2">
                  {categories.map((category) => (
                    <Button
                      key={category.id}
                      variant="outline"
                      size="sm"
                      onClick={() => toggleCategoryFilter(category.id)}
                      className={`flex items-center gap-2 transition-smooth ${
                        selectedCategories.includes(category.id) 
                          ? 'bg-primary/20 text-primary border-primary/50' 
                          : 'hover:bg-muted/50'
                      }`}
                    >
                      <div 
                        className="w-2 h-2 rounded-full" 
                        style={{ backgroundColor: category.color }}
                      />
                      {category.name}
                    </Button>
                  ))}
                </div>
              </div>

              {/* Tag Filters */}
              {allTags.length > 0 && (
                <div>
                  <Label className="text-sm font-medium mb-2 block">Tags</Label>
                  <div className="flex flex-wrap gap-2">
                    {allTags.map((tag) => (
                      <Button
                        key={tag}
                        variant="outline"
                        size="sm"
                        onClick={() => toggleTagFilter(tag)}
                        className={`transition-smooth ${
                          selectedTags.includes(tag) 
                            ? 'bg-primary/20 text-primary border-primary/50' 
                            : 'hover:bg-muted/50'
                        }`}
                      >
                        #{tag}
                      </Button>
                    ))}
                  </div>
                </div>
              )}

              {/* Clear Filters */}
              {(selectedCategories.length > 0 || selectedTags.length > 0 || searchTerm) && (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={clearFilters}
                  className="text-muted-foreground hover:text-foreground"
                >
                  <X className="w-4 h-4 mr-1" />
                  Clear all filters
                </Button>
              )}
            </div>
          </Card>
        )}
      </div>

      {/* Password List */}
      <div className="space-y-2 max-h-[420px] overflow-y-auto">
        {filteredPasswords.length === 0 ? (
          <Card className="p-6 text-center bg-card/50 backdrop-blur-sm">
            <div className="text-muted-foreground">
              {passwords.length === 0 ? (
                <>
                  <Globe className="w-12 h-12 mx-auto mb-3 opacity-50" />
                  <p className="text-sm">No passwords saved yet.</p>
                  <p className="text-xs mt-1">Generate and save your first password!</p>
                </>
              ) : (
                <>
                  <Search className="w-8 h-8 mx-auto mb-2 opacity-50" />
                  <p className="text-sm">No passwords match your search.</p>
                </>
              )}
            </div>
          </Card>
        ) : (
          filteredPasswords.map((savedPassword, index) => {
            const isVisible = visiblePasswords.has(savedPassword.id);
            const isCopied = copiedPasswords.has(savedPassword.id);
            
            return (
              <Card
                key={savedPassword.id}
                className="p-4 bg-card/80 backdrop-blur-sm shadow-card hover:shadow-primary/20 transition-smooth animate-slide-in"
                style={{ animationDelay: `${index * 0.1}s` }}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-2">
                      <img
                        src={getFaviconUrl(savedPassword.website)}
                        alt=""
                        className="w-4 h-4 rounded-sm"
                        onError={(e) => {
                          e.currentTarget.style.display = 'none';
                        }}
                      />
                      <h3 className="font-semibold text-sm truncate flex-1">
                        {savedPassword.website}
                      </h3>
                      <div className="flex items-center gap-1">
                        <CategoryBadge 
                          category={categories.find(c => c.id === savedPassword.category) || categories.find(c => c.id === 'others')!}
                          size="sm"
                        />
                        <Badge variant="outline" className="text-xs">
                          {formatDate(savedPassword.createdAt)}
                        </Badge>
                      </div>
                    </div>
                    
                    {savedPassword.username && (
                      <p className="text-xs text-muted-foreground mb-1 truncate">
                        {savedPassword.username}
                      </p>
                    )}

                    {/* Tags */}
                    {savedPassword.tags && savedPassword.tags.length > 0 && (
                      <div className="flex flex-wrap gap-1 mb-2">
                        {savedPassword.tags.map((tag) => (
                          <Badge
                            key={tag}
                            variant="secondary" 
                            className="text-xs px-1.5 py-0.5 bg-primary/10 text-primary hover:bg-primary/20 cursor-pointer transition-smooth"
                            onClick={() => toggleTagFilter(tag)}
                          >
                            #{tag}
                          </Badge>
                        ))}
                      </div>
                    )}
                    
                    <div className="flex items-center gap-2">
                      <code className="text-xs bg-muted/50 px-2 py-1 rounded font-mono flex-1 min-w-0">
                        {isVisible ? savedPassword.password : '•'.repeat(12)}
                      </code>
                    </div>
                  </div>
                  
                  <div className="flex items-center gap-1">
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => togglePasswordVisibility(savedPassword.id)}
                      className="h-8 w-8 p-0 hover:bg-muted/50"
                    >
                      {isVisible ? (
                        <EyeOff className="w-3 h-3" />
                      ) : (
                        <Eye className="w-3 h-3" />
                      )}
                    </Button>
                    
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => copyPassword(savedPassword.password, savedPassword.id, savedPassword.website)}
                      className={`h-8 w-8 p-0 transition-bounce ${
                        isCopied 
                          ? 'bg-accent/20 text-accent' 
                          : 'hover:bg-muted/50'
                      }`}
                    >
                      {isCopied ? (
                        <Check className="w-3 h-3" />
                      ) : (
                        <Copy className="w-3 h-3" />
                      )}
                    </Button>
                    
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => deletePassword(savedPassword.id, savedPassword.website)}
                      className="h-8 w-8 p-0 hover:bg-destructive/20 hover:text-destructive"
                    >
                      <Trash2 className="w-3 h-3" />
                    </Button>
                  </div>
                </div>
              </Card>
            );
          })
        )}
      </div>

      {/* Stats */}
      {passwords.length > 0 && (
        <Card className="p-3 bg-card/50 backdrop-blur-sm">
          <div className="flex justify-between items-center text-xs text-muted-foreground">
            <span>{passwords.length} password{passwords.length !== 1 ? 's' : ''} saved</span>
            <span>{filteredPasswords.length} showing</span>
          </div>
        </Card>
      )}
    </div>
  );
};

export default PasswordManager;