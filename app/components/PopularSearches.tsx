'use client';

import React, { useState, useEffect } from 'react';
import {
  Box,
  Card,
  CardContent,
  Typography,
  List,
  ListItem,
  ListItemText,
  ListItemSecondaryAction,
  Chip,
  Tabs,
  Tab,
  IconButton,
  Avatar,
  ListItemAvatar,
  Skeleton
} from '@mui/material';
import {
  TrendingUp as TrendingUpIcon,
  Search as SearchIcon,
  Category as CategoryIcon,
  Person as PersonIcon,
  Refresh as RefreshIcon
} from '@mui/icons-material';
import { useRouter } from 'next/navigation';

interface PopularSearch {
  query: string;
  count: number;
  trend?: string;
}

interface CategoryStats {
  categoryId: number;
  categoryName: string;
  description?: string;
  bookCount: number;
}

interface AuthorStats {
  author: string;
  bookCount: number;
}

interface PopularSearchesProps {
  maxHeight?: number;
  showTabs?: boolean;
  defaultTab?: number;
}

const PopularSearches: React.FC<PopularSearchesProps> = ({
  maxHeight = 400,
  showTabs = true,
  defaultTab = 0
}) => {
  const [activeTab, setActiveTab] = useState(defaultTab);
  const [popularSearches, setPopularSearches] = useState<PopularSearch[]>([]);
  const [trendingSearches, setTrendingSearches] = useState<PopularSearch[]>([]);
  const [categoryStats, setCategoryStats] = useState<CategoryStats[]>([]);
  const [authorStats, setAuthorStats] = useState<AuthorStats[]>([]);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  const fetchAnalytics = async () => {
    setLoading(true);
    try {
      const [popularRes, trendingRes, categoriesRes, authorsRes] = await Promise.all([
        fetch('/api/search/analytics?type=popular&limit=8'),
        fetch('/api/search/analytics?type=trending&limit=5'),
        fetch('/api/search/analytics?type=categories&limit=6'),
        fetch('/api/search/analytics?type=authors&limit=6')
      ]);

      if (popularRes.ok) {
        const popularData = await popularRes.json();
        setPopularSearches(popularData);
      }

      if (trendingRes.ok) {
        const trendingData = await trendingRes.json();
        setTrendingSearches(trendingData);
      }

      if (categoriesRes.ok) {
        const categoriesData = await categoriesRes.json();
        setCategoryStats(categoriesData);
      }

      if (authorsRes.ok) {
        const authorsData = await authorsRes.json();
        setAuthorStats(authorsData);
      }
    } catch (error) {
      console.error('Failed to fetch analytics:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAnalytics();
  }, []);

  const handleSearchClick = (query: string) => {
    router.push(`/books?search=${encodeURIComponent(query)}`);
  };

  const handleCategoryClick = (categoryId: number) => {
    router.push(`/books?category=${categoryId}`);
  };

  const renderSkeletons = (count: number) => (
    <>
      {Array.from({ length: count }).map((_, index) => (
        <ListItem key={index}>
          <ListItemAvatar>
            <Skeleton variant="circular" width={32} height={32} />
          </ListItemAvatar>
          <ListItemText
            primary={<Skeleton variant="text" width="70%" />}
            secondary={<Skeleton variant="text" width="50%" />}
          />
          <ListItemSecondaryAction>
            <Skeleton variant="rectangular" width={40} height={24} />
          </ListItemSecondaryAction>
        </ListItem>
      ))}
    </>
  );

  const renderPopularSearches = () => (
    <List dense>
      {loading ? renderSkeletons(6) : (
        <>
          {popularSearches.map((search, index) => (
            <ListItem 
              key={search.query}
              button
              onClick={() => handleSearchClick(search.query)}
              sx={{
                '&:hover': {
                  bgcolor: 'action.hover',
                },
              }}
            >
              <ListItemAvatar>
                <Avatar sx={{ width: 32, height: 32, bgcolor: 'primary.main' }}>
                  <Typography variant="caption" fontWeight="bold">
                    {index + 1}
                  </Typography>
                </Avatar>
              </ListItemAvatar>
              <ListItemText
                primary={search.query}
                secondary={`${search.count} searches`}
              />
              <ListItemSecondaryAction>
                <SearchIcon color="action" />
              </ListItemSecondaryAction>
            </ListItem>
          ))}
        </>
      )}
    </List>
  );

  const renderTrendingSearches = () => (
    <List dense>
      {loading ? renderSkeletons(4) : (
        <>
          {trendingSearches.map((search, index) => (
            <ListItem 
              key={search.query}
              button
              onClick={() => handleSearchClick(search.query)}
              sx={{
                '&:hover': {
                  bgcolor: 'action.hover',
                },
              }}
            >
              <ListItemAvatar>
                <Avatar sx={{ width: 32, height: 32, bgcolor: 'success.main' }}>
                  <TrendingUpIcon fontSize="small" />
                </Avatar>
              </ListItemAvatar>
              <ListItemText
                primary={search.query}
                secondary={`${search.count} searches • ${search.trend}`}
              />
              <ListItemSecondaryAction>
                <Chip 
                  label={search.trend} 
                  size="small" 
                  color="success" 
                  variant="outlined"
                />
              </ListItemSecondaryAction>
            </ListItem>
          ))}
        </>
      )}
    </List>
  );

  const renderCategoryStats = () => (
    <List dense>
      {loading ? renderSkeletons(5) : (
        <>
          {categoryStats.map((category) => (
            <ListItem 
              key={category.categoryId}
              button
              onClick={() => handleCategoryClick(category.categoryId)}
              sx={{
                '&:hover': {
                  bgcolor: 'action.hover',
                },
              }}
            >
              <ListItemAvatar>
                <Avatar sx={{ width: 32, height: 32, bgcolor: 'secondary.main' }}>
                  <CategoryIcon fontSize="small" />
                </Avatar>
              </ListItemAvatar>
              <ListItemText
                primary={category.categoryName}
                secondary={`${category.bookCount} books`}
              />
            </ListItem>
          ))}
        </>
      )}
    </List>
  );

  const renderAuthorStats = () => (
    <List dense>
      {loading ? renderSkeletons(5) : (
        <>
          {authorStats.map((author) => (
            <ListItem 
              key={author.author}
              button
              onClick={() => handleSearchClick(author.author)}
              sx={{
                '&:hover': {
                  bgcolor: 'action.hover',
                },
              }}
            >
              <ListItemAvatar>
                <Avatar sx={{ width: 32, height: 32, bgcolor: 'info.main' }}>
                  <PersonIcon fontSize="small" />
                </Avatar>
              </ListItemAvatar>
              <ListItemText
                primary={author.author}
                secondary={`${author.bookCount} books`}
              />
            </ListItem>
          ))}
        </>
      )}
    </List>
  );

  const tabContent = [
    { label: 'Popular', content: renderPopularSearches },
    { label: 'Trending', content: renderTrendingSearches },
    { label: 'Categories', content: renderCategoryStats },
    { label: 'Authors', content: renderAuthorStats },
  ];

  return (
    <Card elevation={2}>
      <CardContent>
        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 2 }}>
          <Typography variant="h6" fontWeight={600}>
            {showTabs ? 'Library Insights' : 'Popular Searches'}
          </Typography>
          <IconButton 
            size="small" 
            onClick={fetchAnalytics}
            disabled={loading}
          >
            <RefreshIcon />
          </IconButton>
        </Box>

        {showTabs && (
          <Tabs 
            value={activeTab} 
            onChange={(e, newValue) => setActiveTab(newValue)}
            variant="scrollable"
            scrollButtons="auto"
            sx={{ mb: 2, borderBottom: 1, borderColor: 'divider' }}
          >
            {tabContent.map((tab, index) => (
              <Tab key={index} label={tab.label} />
            ))}
          </Tabs>
        )}

        <Box sx={{ maxHeight, overflow: 'auto' }}>
          {showTabs ? tabContent[activeTab].content() : renderPopularSearches()}
        </Box>
      </CardContent>
    </Card>
  );
};

export default PopularSearches;