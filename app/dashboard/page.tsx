'use client';

import { useState, useEffect } from 'react';
import {
  Box,
  Container,
  Typography,
  Grid,
  Card,
  CardContent,
  CardActions,
  Button,
  Chip,
  List,
  ListItem,
  ListItemText,
  Divider,
  Alert,
} from '@mui/material';
import {
  Book as BookIcon,
  People as PeopleIcon,
  SwapHoriz as TransactionIcon,
  Category as CategoryIcon,
  TrendingUp as StatsIcon,
} from '@mui/icons-material';

interface DashboardStats {
  totalBooks: number;
  totalPatrons: number;
  activeTransactions: number;
  totalCategories: number;
  availableBooks: number;
}

interface RecentBook {
  itemId: number;
  title: string;
  author: string;
  availableCopies: number;
  totalCopies: number;
  category?: {
    categoryName: string;
  };
}

interface RecentTransaction {
  transactionId: number;
  borrowedAt: string;
  dueDate: string;
  isReturned: boolean;
  item: {
    title: string;
  };
  patron: {
    patronFirstName: string;
    patronLastName: string;
  };
}

export default function Dashboard() {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [recentBooks, setRecentBooks] = useState<RecentBook[]>([]);
  const [recentTransactions, setRecentTransactions] = useState<RecentTransaction[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      
      // Fetch books
      const booksResponse = await fetch('/api/books');
      const books = await booksResponse.json();
      
      // Fetch patrons
      const patronsResponse = await fetch('/api/patrons');
      const patrons = await patronsResponse.json();
      
      // Fetch transactions
      const transactionsResponse = await fetch('/api/transactions');
      const transactions = await transactionsResponse.json();
      
      // Fetch categories
      const categoriesResponse = await fetch('/api/categories');
      const categories = await categoriesResponse.json();

      // Calculate stats
      const totalBooks = books.length;
      const totalPatrons = patrons.length;
      const activeTransactions = transactions.filter((t: any) => !t.isReturned).length;
      const totalCategories = categories.length;
      const availableBooks = books.reduce((sum: number, book: any) => sum + book.availableCopies, 0);

      setStats({
        totalBooks,
        totalPatrons,
        activeTransactions,
        totalCategories,
        availableBooks,
      });

      // Set recent data
      setRecentBooks(books.slice(0, 5));
      setRecentTransactions(transactions.slice(0, 5));
      
    } catch (err) {
      setError('Failed to load dashboard data');
      console.error('Dashboard data error:', err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <Container maxWidth="lg" sx={{ mt: 4, mb: 4 }}>
        <Typography variant="h4" gutterBottom>
          Loading Dashboard...
        </Typography>
      </Container>
    );
  }

  if (error) {
    return (
      <Container maxWidth="lg" sx={{ mt: 4, mb: 4 }}>
        <Alert severity="error">{error}</Alert>
      </Container>
    );
  }

  return (
    <Container maxWidth="lg" sx={{ mt: 4, mb: 4 }}>
      <Typography variant="h3" gutterBottom sx={{ mb: 4 }}>
        📚 Library Management Dashboard
      </Typography>

      {/* Stats Cards */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        <Grid item xs={12} sm={6} md={2.4}>
          <Card>
            <CardContent>
              <Box display="flex" alignItems="center">
                <BookIcon color="primary" sx={{ mr: 1 }} />
                <Typography variant="h6" component="div">
                  {stats?.totalBooks}
                </Typography>
              </Box>
              <Typography color="text.secondary">
                Total Books
              </Typography>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} sm={6} md={2.4}>
          <Card>
            <CardContent>
              <Box display="flex" alignItems="center">
                <PeopleIcon color="primary" sx={{ mr: 1 }} />
                <Typography variant="h6" component="div">
                  {stats?.totalPatrons}
                </Typography>
              </Box>
              <Typography color="text.secondary">
                Total Patrons
              </Typography>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} sm={6} md={2.4}>
          <Card>
            <CardContent>
              <Box display="flex" alignItems="center">
                <TransactionIcon color="primary" sx={{ mr: 1 }} />
                <Typography variant="h6" component="div">
                  {stats?.activeTransactions}
                </Typography>
              </Box>
              <Typography color="text.secondary">
                Active Loans
              </Typography>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} sm={6} md={2.4}>
          <Card>
            <CardContent>
              <Box display="flex" alignItems="center">
                <CategoryIcon color="primary" sx={{ mr: 1 }} />
                <Typography variant="h6" component="div">
                  {stats?.totalCategories}
                </Typography>
              </Box>
              <Typography color="text.secondary">
                Categories
              </Typography>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} sm={6} md={2.4}>
          <Card>
            <CardContent>
              <Box display="flex" alignItems="center">
                <StatsIcon color="primary" sx={{ mr: 1 }} />
                <Typography variant="h6" component="div">
                  {stats?.availableBooks}
                </Typography>
              </Box>
              <Typography color="text.secondary">
                Available
              </Typography>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Recent Books and Transactions */}
      <Grid container spacing={3}>
        <Grid item xs={12} md={6}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                📖 Recent Books
              </Typography>
              <List>
                {recentBooks.map((book, index) => (
                  <Box key={book.itemId}>
                    <ListItem>
                      <ListItemText
                        primary={book.title}
                        secondary={
                          <>
                            <Typography variant="body2" color="text.secondary" component="span">
                              by {book.author}
                            </Typography>
                            <Box component="span" sx={{ mt: 1, display: 'block' }}>
                              <Chip 
                                label={`${book.availableCopies}/${book.totalCopies} available`}
                                size="small"
                                color={book.availableCopies > 0 ? "success" : "error"}
                              />
                              {book.category && (
                                <Chip 
                                  label={book.category.categoryName}
                                  size="small"
                                  variant="outlined"
                                  sx={{ ml: 1 }}
                                />
                              )}
                            </Box>
                          </>
                        }
                      />
                    </ListItem>
                    {index < recentBooks.length - 1 && <Divider />}
                  </Box>
                ))}
              </List>
            </CardContent>
            <CardActions>
              <Button size="small" href="/books">View All Books</Button>
            </CardActions>
          </Card>
        </Grid>

        <Grid item xs={12} md={6}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                🔄 Recent Transactions
              </Typography>
              <List>
                {recentTransactions.map((transaction, index) => (
                  <Box key={transaction.transactionId}>
                    <ListItem>
                      <ListItemText
                        primary={transaction.item.title}
                        secondary={
                          <>
                            <Typography variant="body2" color="text.secondary" component="span">
                              Borrowed by {transaction.patron.patronFirstName} {transaction.patron.patronLastName}
                            </Typography>
                            <br />
                            <Typography variant="body2" color="text.secondary" component="span">
                              Due: {new Date(transaction.dueDate).toLocaleDateString()}
                            </Typography>
                            <Box component="span" sx={{ mt: 1, display: 'block' }}>
                              <Chip 
                                label={transaction.isReturned ? "Returned" : "Active"}
                                size="small"
                                color={transaction.isReturned ? "success" : "warning"}
                              />
                            </Box>
                          </>
                        }
                      />
                    </ListItem>
                    {index < recentTransactions.length - 1 && <Divider />}
                  </Box>
                ))}
              </List>
            </CardContent>
            <CardActions>
              <Button size="small" href="/transactions">View All Transactions</Button>
            </CardActions>
          </Card>
        </Grid>
      </Grid>

      {/* Quick Actions */}
      <Box sx={{ mt: 4 }}>
        <Typography variant="h6" gutterBottom>
          ⚡ Quick Actions
        </Typography>
        <Grid container spacing={2}>
          <Grid item>
            <Button variant="contained" href="/books" startIcon={<BookIcon />}>
              Manage Books
            </Button>
          </Grid>
          <Grid item>
            <Button variant="contained" href="/members" startIcon={<PeopleIcon />}>
              Manage Patrons
            </Button>
          </Grid>
          <Grid item>
            <Button variant="contained" href="/transactions" startIcon={<TransactionIcon />}>
              View Transactions
            </Button>
          </Grid>
          <Grid item>
            <Button variant="contained" href="/categories" startIcon={<CategoryIcon />}>
              Manage Categories
            </Button>
          </Grid>
        </Grid>
      </Box>
    </Container>
  );
} 