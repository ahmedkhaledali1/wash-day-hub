import React, { useState, useRef, useEffect } from 'react';
import { Input } from '@/components/ui/input';
import { Search, X } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useSearchSuggestions } from '../hooks/useSearchSuggestions';
import { SearchSuggestion } from '../types/searchTypes';

interface EnhancedSearchSectionProps {
  searchTerm: string;
  onSearchChange: (value: string) => void;
  orders: any[];
  placeholder?: string;
  className?: string;
}

export const EnhancedSearchSection: React.FC<EnhancedSearchSectionProps> = ({
  searchTerm,
  onSearchChange,
  orders,
  placeholder = "Search by customer, order number, phone, or items...",
  className
}) => {
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [selectedIndex, setSelectedIndex] = useState(-1);
  const inputRef = useRef<HTMLInputElement>(null);
  const suggestionRefs = useRef<(HTMLDivElement | null)[]>([]);
  
  const suggestionGroups = useSearchSuggestions(orders, searchTerm);
  
  // Flatten suggestions for keyboard navigation
  const allSuggestions = suggestionGroups.flatMap(group => group.suggestions);

  useEffect(() => {
    setShowSuggestions(searchTerm.length >= 2 && allSuggestions.length > 0);
    setSelectedIndex(-1);
  }, [searchTerm, allSuggestions.length]);

  const handleInputChange = (value: string) => {
    onSearchChange(value);
  };

  const handleSuggestionSelect = (suggestion: SearchSuggestion) => {
    onSearchChange(suggestion.value);
    setShowSuggestions(false);
    setSelectedIndex(-1);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (!showSuggestions || allSuggestions.length === 0) return;

    switch (e.key) {
      case 'ArrowDown':
        e.preventDefault();
        setSelectedIndex(prev => 
          prev < allSuggestions.length - 1 ? prev + 1 : 0
        );
        break;
      case 'ArrowUp':
        e.preventDefault();
        setSelectedIndex(prev => 
          prev > 0 ? prev - 1 : allSuggestions.length - 1
        );
        break;
      case 'Enter':
        e.preventDefault();
        if (selectedIndex >= 0 && allSuggestions[selectedIndex]) {
          handleSuggestionSelect(allSuggestions[selectedIndex]);
        }
        break;
      case 'Escape':
        setShowSuggestions(false);
        setSelectedIndex(-1);
        inputRef.current?.blur();
        break;
    }
  };

  const handleClearSearch = () => {
    onSearchChange('');
    setShowSuggestions(false);
    setSelectedIndex(-1);
    inputRef.current?.focus();
  };

  const highlightMatch = (text: string, searchTerm: string) => {
    if (!searchTerm) return text;
    
    const index = text.toLowerCase().indexOf(searchTerm.toLowerCase());
    if (index === -1) return text;
    
    const before = text.slice(0, index);
    const match = text.slice(index, index + searchTerm.length);
    const after = text.slice(index + searchTerm.length);
    
    return (
      <>
        {before}
        <span className="bg-yellow-200 dark:bg-yellow-800 font-medium">
          {match}
        </span>
        {after}
      </>
    );
  };

  // Scroll selected suggestion into view
  useEffect(() => {
    if (selectedIndex >= 0 && suggestionRefs.current[selectedIndex]) {
      suggestionRefs.current[selectedIndex]?.scrollIntoView({
        block: 'nearest',
        behavior: 'smooth'
      });
    }
  }, [selectedIndex]);

  return (
    <div className={cn("relative", className)}>
      <div className="relative">
        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-muted-foreground" />
        <Input
          ref={inputRef}
          placeholder={placeholder}
          value={searchTerm}
          onChange={(e) => handleInputChange(e.target.value)}
          onKeyDown={handleKeyDown}
          onFocus={() => {
            if (searchTerm.length >= 2 && allSuggestions.length > 0) {
              setShowSuggestions(true);
            }
          }}
          onBlur={() => {
            // Delay hiding to allow suggestion clicks
            setTimeout(() => setShowSuggestions(false), 150);
          }}
          className="pl-10 pr-10 h-12 bg-muted/50 border-0 text-base"
        />
        {searchTerm && (
          <button
            onClick={handleClearSearch}
            className="absolute right-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-muted-foreground hover:text-foreground transition-colors"
          >
            <X className="h-4 w-4" />
          </button>
        )}
      </div>

      {/* Suggestions Dropdown */}
      {showSuggestions && (
        <div className="absolute top-full left-0 right-0 z-50 mt-1 bg-popover border rounded-md shadow-lg max-h-80 overflow-y-auto">
          {suggestionGroups.map((group) => (
            <div key={group.type} className="p-2">
              <div className="text-xs font-medium text-muted-foreground uppercase tracking-wider px-2 py-1">
                {group.label}
              </div>
              {group.suggestions.map((suggestion, groupIndex) => {
                const globalIndex = allSuggestions.findIndex(s => s.id === suggestion.id);
                return (
                  <div
                    key={suggestion.id}
                    ref={el => suggestionRefs.current[globalIndex] = el}
                    className={cn(
                      "px-2 py-2 cursor-pointer rounded text-sm transition-colors",
                      selectedIndex === globalIndex 
                        ? "bg-accent text-accent-foreground" 
                        : "hover:bg-accent/50"
                    )}
                    onClick={() => handleSuggestionSelect(suggestion)}
                  >
                    <div className="font-medium">
                      {highlightMatch(suggestion.label, searchTerm)}
                    </div>
                    {suggestion.type === 'phone_number' && suggestion.metadata?.customerName && (
                      <div className="text-xs text-muted-foreground">
                        Customer: {suggestion.metadata.customerName}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          ))}
          
          {allSuggestions.length === 0 && (
            <div className="p-4 text-center text-muted-foreground text-sm">
              No suggestions found
            </div>
          )}
        </div>
      )}
    </div>
  );
};