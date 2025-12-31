'use client';

import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  Box,
  TextField,
  Paper,
  List,
  ListItem,
  ListItemText,
  ListItemAvatar,
  Avatar,
  Typography,
  Chip,
  IconButton,
  InputAdornment,
  CircularProgress,
  Divider,
  ListItemButton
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

interface SearchBarProps {
  onSearch?: (query: string, filters?: any) => void;
  onSuggestionSelect?: (suggestion: SearchSuggestion) => void;
  placeholder?: string;
  showRecentSearches?: boolean;
  autoFocus?: boolean;
  fullWidth?: boolean;
  variant?: 'outlined' | 'filled' | 'standard';
  size?: 'small' | 'medium';
  redirectOnSearch?: boolean;
}

const SearchBar: React.FC<SearchBarProps> = ({
  onSearch,
  onSuggestionSelect,
  placeholder = "Search books, authors, categories...",
  showRecentSearches = true,
  autoFocus = false,
  fullWidth = true,
  variant = 'outlined',
  size = 'medium',
  redirectOnSearch = false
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

  // Load recent searches from localStorage on mount
  useEffect(() => {
    if (showRecentSearches) {
      const stored = localStorage.getItem('librarySearchHistory');
      if (stored) {
        try {
          setRecentSearches(JSON.parse(stored));
        } catch (error) {
          console.error('Error loading search history:', error);
        }
      }
    }
  }, [showRecentSearches]);

  // Save search to history
  const saveSearchToHistory = useCallback((searchQuery: string) => {
    if (!showRecentSearches || !searchQuery.trim()) return;
    
    const newHistory = [searchQuery, ...recentSearches.filter(s => s !== searchQuery)].slice(0, 10);
    setRecentSearches(newHistory);
    localStorage.setItem('librarySearchHistory', JSON.stringify(newHistory));
  }, [recentSearches, showRecentSearches]);

  // Track search analytics
  const trackSearch = useCallback(async (searchQuery: string, results?: number, filters?: any) => {
    try {
      await fetch('/api/search/analytics', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          query: searchQuery,
          results,
          filters
        }),
      });
    } catch (error) {
      // Silently fail - analytics shouldn't break the search functionality
      console.log('Failed to track search:', error);
    }
  }, []);

  // Fetch suggestions with debouncing
  const fetchSuggestions = useCallback(async (searchQuery: string) => {
    if (!searchQuery.trim() || searchQuery.length < 2) {
      setSuggestions([]);
      setLoading(false);
      return;
    }

    setLoading(true);
    try {
      const response = await fetch(`/api/search/suggestions?q=${encodeURIComponent(searchQuery)}&limit=8`);
      if (response.ok) {
        const data = await response.json();
        setSuggestions(data);
      } else {
        setSuggestions([]);
      }
    } catch (error) {
      console.error('Error fetching suggestions:', error);
      setSuggestions([]);
    } finally {
      setLoading(false);
    }
  }, []);

  // Handle input change with debouncing
  const handleInputChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const value = event.target.value;
    setQuery(value);
    setSelectedIndex(-1);

    // Clear existing timeout
    if (debounceTimeout.current) {
      clearTimeout(debounceTimeout.current);
    }

    // Set new timeout for debounced API call
    debounceTimeout.current = setTimeout(() => {
      fetchSuggestions(value);
    }, 300);

    // Show dropdown if we have input
    if (value.trim()) {
      setShowDropdown(true);
    } else {
      setSuggestions([]);
      setShowDropdown(showRecentSearches && recentSearches.length > 0);
    }
  };

  // Handle search execution
  const executeSearch = (searchQuery: string = query) => {
    if (!searchQuery.trim()) return;
    
    saveSearchToHistory(searchQuery);
    trackSearch(searchQuery);
    setShowDropdown(false);
    setQuery(searchQuery);

    if (onSearch) {
      onSearch(searchQuery);
    } else if (redirectOnSearch) {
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

    if (onSuggestionSelect) {
      onSuggestionSelect(suggestion);
    }

    setShowDropdown(false);
  };

  // Handle recent search selection
  const handleRecentSearchSelect = (searchTerm: string) => {
    setQuery(searchTerm);
    executeSearch(searchTerm);
  };

  // Handle keyboard navigation
  const handleKeyDown = (event: React.KeyboardEvent) => {
    if (!showDropdown) return;

    const totalItems = suggestions.length + (showRecentSearches ? recentSearches.length : 0);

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
            handleRecentSearchSelect(recentSearches[recentIndex]);
          }
        } else {
          executeSearch();
        }
        break;
      case 'Escape':
        setShowDropdown(false);
        setSelectedIndex(-1);
        break;
    }
  };

  // Handle focus/blur events
  const handleFocus = () => {
    if (query.trim() || (showRecentSearches && recentSearches.length > 0)) {
      setShowDropdown(true);
    }
  };

  const handleBlur = (event: React.FocusEvent) => {
    // Delay hiding dropdown to allow for clicks
    setTimeout(() => {
      if (!dropdownRef.current?.contains(document.activeElement)) {
        setShowDropdown(false);
        setSelectedIndex(-1);
      }
    }, 150);
  };

  // Clear search
  const handleClear = () => {
    setQuery('');
    setSuggestions([]);
    setShowDropdown(false);
    inputRef.current?.focus();
  };

  // Get icon for suggestion type
  const getSuggestionIcon = (suggestion: SearchSuggestion) => {
    switch (suggestion.type) {
      case 'book':
        return suggestion.imageUrl ? (
          <Avatar src={suggestion.imageUrl} alt={suggestion.title} sx={{ width: 32, height: 32 }} />
        ) : (
          <Avatar sx={{ width: 32, height: 32, bgcolor: 'primary.main' }}>
            <BookIcon fontSize="small" />
          </Avatar>
        );
      case 'category':
        return (
          <Avatar sx={{ width: 32, height: 32, bgcolor: 'secondary.main' }}>
            <CategoryIcon fontSize="small" />
          </Avatar>
        );
      case 'author':
        return (
          <Avatar sx={{ width: 32, height: 32, bgcolor: 'info.main' }}>
            <PersonIcon fontSize="small" />
          </Avatar>
        );
      default:
        return (
          <Avatar sx={{ width: 32, height: 32, bgcolor: 'grey.500' }}>
            <SearchIcon fontSize="small" />
          </Avatar>
        );
    }
  };

  return (
    <Box sx={{ position: 'relative', width: fullWidth ? '100%' : 'auto' }}>
      <TextField
        ref={inputRef}
        fullWidth={fullWidth}
        variant={variant}
        size={size}
        placeholder={placeholder}
        value={query}
        onChange={handleInputChange}
        onKeyDown={handleKeyDown}
        onFocus={handleFocus}
        onBlur={handleBlur}
        autoFocus={autoFocus}
        InputProps={{
          startAdornment: (
            <InputAdornment position="start">
              {loading ? <CircularProgress size={20} /> : <SearchIcon />}
            </InputAdornment>
          ),
          endAdornment: query && (
            <InputAdornment position="end">
              <IconButton
                size="small"
                onClick={handleClear}
                edge="end"
              >
                <ClearIcon />
              </IconButton>
            </InputAdornment>
          ),
        }}
      />

      {showDropdown && (
        <Paper
          ref={dropdownRef}
          elevation={8}
          sx={{
            position: 'absolute',
            top: '100%',
            left: 0,
            right: 0,
            zIndex: 1300,
            maxHeight: '400px',
            overflow: 'auto',
            mt: 1,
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
                <ListItemAvatar>
                  {getSuggestionIcon(suggestion)}
                </ListItemAvatar>
                <ListItemText
                  primary={
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                      <Typography variant="body2" noWrap>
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
                    <Typography variant="caption" color="text.secondary">
                      {suggestion.subtitle} • {suggestion.description}
                    </Typography>
                  }
                />
              </ListItemButton>
            ))}

            {/* Recent Searches */}
            {showRecentSearches && recentSearches.length > 0 && (
              <>
                {suggestions.length > 0 && <Divider />}
                {recentSearches.map((recent, index) => {
                  const adjustedIndex = index + suggestions.length;
                  return (
                    <ListItemButton
                      key={`recent-${index}`}
                      selected={adjustedIndex === selectedIndex}
                      onClick={() => handleRecentSearchSelect(recent)}
                      sx={{
                        '&.Mui-selected': {
                          backgroundColor: 'rgba(25, 118, 210, 0.12)',
                        },
                      }}
                    >
                      <ListItemAvatar>
                        <Avatar sx={{ width: 32, height: 32, bgcolor: 'grey.400' }}>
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
            {!loading && query.trim() && suggestions.length === 0 && (
              <ListItem>
                <ListItemText
                  primary={
                    <Typography variant="body2" color="text.secondary" align="center">
                      No suggestions found for "{query}"
                    </Typography>
                  }
                />
              </ListItem>
            )}
          </List>
        </Paper>
      )}
    </Box>
  );
};

export default SearchBar;