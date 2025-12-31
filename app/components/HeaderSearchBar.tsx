'use client';

import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  Box,
  TextField,
  Paper,
  List,
  ListItemButton,
  ListItemText,
  ListItemAvatar,
  Avatar,
  Typography,
  Chip,
  IconButton,
  InputAdornment,
  CircularProgress,
  Divider,
  InputBase
} from '@mui/material';
import {
  Search as SearchIcon,
  History as HistoryIcon,
  Clear as ClearIcon,
  Book as BookIcon,
  Category as CategoryIcon,
  Person as PersonIcon
} from '@mui/icons-material';
import { useRouter } from 'next/navigation';

interface SearchSuggestion {
  id: string;
  type: 'book' | 'category' | 'author';
  title: string;
  subtitle?: string;
  description?: string;
  imageUrl?: string;
  itemId?: number;
  categoryId?: number;
  available?: boolean;
  matchType: string;
  relevanceScore: number;
}

interface HeaderSearchBarProps {
  onSearch?: (query: string) => void;
  placeholder?: string;
}

const HeaderSearchBar: React.FC<HeaderSearchBarProps> = ({
  onSearch,
  placeholder = "Search library..."
}) => {
  const [query, setQuery] = useState('');
  const [suggestions, setSuggestions] = useState<SearchSuggestion[]>([]);
  const [recentSearches, setRecentSearches] = useState<string[]>([]);
  const [showDropdown, setShowDropdown] = useState(false);
  const [loading, setLoading] = useState(false);
  const [selectedIndex, setSelectedIndex] = useState(-1);
  
  const inputRef = useRef<HTMLInputElement>(null);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const debounceTimeout = useRef<NodeJS.Timeout>();
  const router = useRouter();

  // Load recent searches from localStorage
  useEffect(() => {
    const stored = localStorage.getItem('librarySearchHistory');
    if (stored) {
      try {
        setRecentSearches(JSON.parse(stored));
      } catch (error) {
        console.error('Error loading search history:', error);
      }
    }
  }, []);

  // Save search to history
  const saveSearchToHistory = useCallback((searchQuery: string) => {
    if (!searchQuery.trim()) return;
    
    const newHistory = [searchQuery, ...recentSearches.filter(s => s !== searchQuery)].slice(0, 8);
    setRecentSearches(newHistory);
    localStorage.setItem('librarySearchHistory', JSON.stringify(newHistory));
  }, [recentSearches]);

  // Track search analytics
  const trackSearch = useCallback(async (searchQuery: string) => {
    try {
      await fetch('/api/search/analytics', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          query: searchQuery
        }),
      });
    } catch (error) {
      console.log('Failed to track search:', error);
    }
  }, []);

  // Fetch suggestions
  const fetchSuggestions = useCallback(async (searchQuery: string) => {
    if (!searchQuery.trim() || searchQuery.length < 2) {
      setSuggestions([]);
      setLoading(false);
      return;
    }

    setLoading(true);
    try {
      const response = await fetch(`/api/search/suggestions?q=${encodeURIComponent(searchQuery)}&limit=6`);
      if (response.ok) {
        const data = await response.json();
        setSuggestions(data);
      }
    } catch (error) {
      console.error('Error fetching suggestions:', error);
    } finally {
      setLoading(false);
    }
  }, []);

  // Handle input change
  const handleInputChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const value = event.target.value;
    setQuery(value);
    setSelectedIndex(-1);

    if (debounceTimeout.current) {
      clearTimeout(debounceTimeout.current);
    }

    debounceTimeout.current = setTimeout(() => {
      fetchSuggestions(value);
    }, 300);

    if (value.trim()) {
      setShowDropdown(true);
    } else {
      setSuggestions([]);
      setShowDropdown(recentSearches.length > 0);
    }
  };

  // Execute search
  const executeSearch = (searchQuery: string = query) => {
    if (!searchQuery.trim()) return;
    
    saveSearchToHistory(searchQuery);
    trackSearch(searchQuery);
    setShowDropdown(false);
    setQuery('');

    if (onSearch) {
      onSearch(searchQuery);
    } else {
      router.push(`/books?search=${encodeURIComponent(searchQuery)}`);
    }
  };

  // Handle suggestion selection
  const handleSuggestionSelect = (suggestion: SearchSuggestion) => {
    if (suggestion.type === 'book' && suggestion.itemId) {
      router.push(`/books?search=${encodeURIComponent(suggestion.title)}`);
    } else if (suggestion.type === 'category' && suggestion.categoryId) {
      router.push(`/books?category=${suggestion.categoryId}`);
    } else {
      executeSearch(suggestion.title);
    }
    setShowDropdown(false);
    setQuery('');
  };

  // Handle keyboard navigation
  const handleKeyDown = (event: React.KeyboardEvent) => {
    if (!showDropdown) return;

    const totalItems = suggestions.length + recentSearches.length;

    switch (event.key) {
      case 'ArrowDown':
        event.preventDefault();
        setSelectedIndex(prev => Math.min(prev + 1, totalItems - 1));
        break;
      case 'ArrowUp':
        event.preventDefault();
        setSelectedIndex(prev => Math.max(prev - 1, -1));
        break;
      case 'Enter':
        event.preventDefault();
        if (selectedIndex >= 0) {
          if (selectedIndex < suggestions.length) {
            handleSuggestionSelect(suggestions[selectedIndex]);
          } else {
            const recentIndex = selectedIndex - suggestions.length;
            executeSearch(recentSearches[recentIndex]);
          }
        } else {
          executeSearch();
        }
        break;
      case 'Escape':
        setShowDropdown(false);
        setSelectedIndex(-1);
        setQuery('');
        break;
    }
  };

  const handleFocus = () => {
    if (query.trim() || recentSearches.length > 0) {
      setShowDropdown(true);
    }
  };

  const handleBlur = () => {
    setTimeout(() => {
      if (!dropdownRef.current?.contains(document.activeElement)) {
        setShowDropdown(false);
        setSelectedIndex(-1);
      }
    }, 150);
  };

  const getSuggestionIcon = (suggestion: SearchSuggestion) => {
    switch (suggestion.type) {
      case 'book':
        return suggestion.imageUrl ? (
          <Avatar src={suggestion.imageUrl} alt={suggestion.title} sx={{ width: 28, height: 28 }} />
        ) : (
          <Avatar sx={{ width: 28, height: 28, bgcolor: 'primary.main' }}>
            <BookIcon fontSize="small" />
          </Avatar>
        );
      case 'category':
        return (
          <Avatar sx={{ width: 28, height: 28, bgcolor: 'secondary.main' }}>
            <CategoryIcon fontSize="small" />
          </Avatar>
        );
      default:
        return (
          <Avatar sx={{ width: 28, height: 28, bgcolor: 'grey.500' }}>
            <SearchIcon fontSize="small" />
          </Avatar>
        );
    }
  };

  return (
    <Box sx={{ position: 'relative', width: '100%' }}>
      <Box
        sx={{
          display: 'flex',
          alignItems: 'center',
          background: 'rgba(255,255,255,0.15)',
          borderRadius: 2,
          px: 2,
          py: 0.5,
          backdropFilter: 'blur(4px)',
          border: '1px solid rgba(255,255,255,0.2)',
          transition: 'all 0.2s ease',
          '&:hover': {
            background: 'rgba(255,255,255,0.2)',
          },
          '&:focus-within': {
            background: 'rgba(255,255,255,0.25)',
            border: '1px solid rgba(255,255,255,0.4)',
          },
        }}
      >
        {loading ? (
          <CircularProgress size={20} sx={{ color: 'rgba(255,255,255,0.8)', mr: 1 }} />
        ) : (
          <SearchIcon sx={{ color: 'rgba(255,255,255,0.8)', mr: 1 }} />
        )}
        
        <InputBase
          ref={inputRef}
          placeholder={placeholder}
          value={query}
          onChange={handleInputChange}
          onKeyDown={handleKeyDown}
          onFocus={handleFocus}
          onBlur={handleBlur}
          sx={{
            flex: 1,
            color: 'white',
            '& ::placeholder': {
              color: 'rgba(255,255,255,0.7)',
              opacity: 1,
            },
          }}
        />
        
        {query && (
          <IconButton
            size="small"
            onClick={() => {
              setQuery('');
              setSuggestions([]);
              setShowDropdown(false);
            }}
            sx={{ color: 'rgba(255,255,255,0.8)', ml: 1, p: 0.5 }}
          >
            <ClearIcon fontSize="small" />
          </IconButton>
        )}
      </Box>

      {showDropdown && (
        <Paper
          ref={dropdownRef}
          elevation={12}
          sx={{
            position: 'absolute',
            top: '100%',
            left: 0,
            right: 0,
            zIndex: 1400,
            maxHeight: '350px',
            overflow: 'auto',
            mt: 1,
            bgcolor: 'background.paper',
          }}
        >
          <List dense>
            {/* Search Suggestions */}
            {suggestions.map((suggestion, index) => (
              <ListItemButton
                key={suggestion.id}
                selected={index === selectedIndex}
                onClick={() => handleSuggestionSelect(suggestion)}
                sx={{
                  '&.Mui-selected': {
                    backgroundColor: 'rgba(25, 118, 210, 0.12)',
                  },
                }}
              >
                <ListItemAvatar sx={{ minWidth: 40 }}>
                  {getSuggestionIcon(suggestion)}
                </ListItemAvatar>
                <ListItemText
                  primary={
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                      <Typography variant="body2" noWrap sx={{ flex: 1 }}>
                        {suggestion.title}
                      </Typography>
                      {suggestion.available !== undefined && (
                        <Chip
                          label={suggestion.available ? 'Available' : 'Unavailable'}
                          size="small"
                          color={suggestion.available ? 'success' : 'default'}
                          variant="outlined"
                        />
                      )}
                    </Box>
                  }
                  secondary={
                    <Typography variant="caption" color="text.secondary" noWrap>
                      {suggestion.subtitle} • {suggestion.description}
                    </Typography>
                  }
                />
              </ListItemButton>
            ))}

            {/* Recent Searches */}
            {recentSearches.length > 0 && (
              <>
                {suggestions.length > 0 && <Divider />}
                {recentSearches.slice(0, 4).map((recent, index) => {
                  const adjustedIndex = index + suggestions.length;
                  return (
                    <ListItemButton
                      key={`recent-${index}`}
                      selected={adjustedIndex === selectedIndex}
                      onClick={() => executeSearch(recent)}
                    >
                      <ListItemAvatar sx={{ minWidth: 40 }}>
                        <Avatar sx={{ width: 28, height: 28, bgcolor: 'grey.400' }}>
                          <HistoryIcon fontSize="small" />
                        </Avatar>
                      </ListItemAvatar>
                      <ListItemText
                        primary={
                          <Typography variant="body2" color="text.secondary">
                            {recent}
                          </Typography>
                        }
                        secondary="Recent search"
                      />
                    </ListItemButton>
                  );
                })}
              </>
            )}

            {/* No Results */}
            {!loading && query.trim() && suggestions.length === 0 && recentSearches.length === 0 && (
              <Box sx={{ p: 2, textAlign: 'center' }}>
                <Typography variant="body2" color="text.secondary">
                  No suggestions found for "{query}"
                </Typography>
              </Box>
            )}
          </List>
        </Paper>
      )}
    </Box>
  );
};

export default HeaderSearchBar;