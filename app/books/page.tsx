"use client";
import { DataGrid, GridColDef } from '@mui/x-data-grid';
import { 
  Box, 
  Button, 
  Typography, 
  Stack, 
  Card, 
  CardMedia, 
  CardContent, 
  Dialog, 
  DialogTitle, 
  DialogContent, 
  DialogContentText, 
  IconButton,
  TextField,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Alert,
  Snackbar,
  Chip,
  Avatar,
  Grid
} from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import CloseIcon from '@mui/icons-material/Close';
import SaveIcon from '@mui/icons-material/Save';
import { useState, useEffect, ChangeEvent } from 'react';
import Image from 'next/image';
import SearchBar from '../components/SearchBar';

// Types
interface Book {
  itemId: number;
  title: string;
  author: string;
  isbn?: string;
  subject?: string;
  keywords?: string;
  itemType: string;
  price: number;
  imageUrl?: string;
  totalCopies: number;
  availableCopies: number;
  description?: string;
  publicationYear?: number;
  publisher?: string;
  language?: string;
  location?: string;
  isVisible: boolean;
  category?: {
    categoryId: number;
    categoryName: string;
  };
}

interface Category {
  categoryId: number;
  categoryName: string;
  description?: string;
  isActive: boolean;
}

export default function BooksPage() {
  const [books, setBooks] = useState<Book[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  
  // Search and filter states
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');
  const [showAvailableOnly, setShowAvailableOnly] = useState(false);
  const [sortBy, setSortBy] = useState('title');
  const [sortOrder, setSortOrder] = useState('asc');
  
  // Dialog states
  const [addDialogOpen, setAddDialogOpen] = useState(false);
  const [editDialogOpen, setEditDialogOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [selectedBook, setSelectedBook] = useState<Book | null>(null);
  const [deleteBookId, setDeleteBookId] = useState<number | null>(null);
  
  // Form states
  const [bookForm, setBookForm] = useState({
    title: '',
    author: '',
    isbn: '',
    subject: '',
    keywords: '',
    itemType: 'book',
    price: '',
    imageUrl: '',
    totalCopies: '',
    description: '',
    publicationYear: '',
    publisher: '',
    language: 'English',
    location: '',
    categoryId: '',
  });

  // Snackbar states
  const [snackbar, setSnackbar] = useState({
    open: false,
    message: '',
    severity: 'success' as 'success' | 'error' | 'info' | 'warning'
  });

  // Define columns inside component to access handleEdit and handleDelete functions
  const columns: GridColDef[] = [
    { field: 'itemId', headerName: 'ID', width: 70 },
    { field: 'title', headerName: 'Title', flex: 1, minWidth: 150 },
    { field: 'author', headerName: 'Author', flex: 1, minWidth: 120 },
    { 
      field: 'category', 
      headerName: 'Category', 
      width: 120,
      renderCell: (params) => params.value?.categoryName || 'Uncategorized'
    },
    { field: 'publicationYear', headerName: 'Year', width: 90 },
    { 
      field: 'availableCopies', 
      headerName: 'Available', 
      width: 100,
      renderCell: (params) => (
        <Chip 
          label={`${params.row.availableCopies}/${params.row.totalCopies}`}
          color={params.row.availableCopies > 0 ? 'success' : 'error'}
          size="small"
        />
      )
    },
    { field: 'price', headerName: 'Price', width: 80, renderCell: (params) => `$${params.value}` },
    { 
      field: 'isVisible', 
      headerName: 'Status', 
      width: 100,
      renderCell: (params) => (
        <Chip 
          label={params.value ? 'Active' : 'Hidden'}
          color={params.value ? 'success' : 'default'}
          size="small"
        />
      )
    },
    {
      field: 'actions',
      headerName: 'Actions',
      width: 150,
      sortable: false,
      renderCell: (params) => (
        <Stack direction="row" spacing={1}>
          <IconButton 
            size="small" 
            color="primary" 
            onClick={() => handleEdit(params.row)}
          >
            <EditIcon />
          </IconButton>
          <IconButton 
            size="small" 
            color="error" 
            onClick={() => handleDelete(params.row.itemId)}
          >
            <DeleteIcon />
          </IconButton>
        </Stack>
      ),
    },
  ];

  // Fetch books and categories on component mount
  useEffect(() => {
    fetchBooks();
    fetchCategories();
  }, []);

  // Refetch books when search parameters change
  useEffect(() => {
    const delayedFetch = setTimeout(() => {
      fetchBooks();
    }, 300); // Debounce the API calls

    return () => clearTimeout(delayedFetch);
  }, [searchQuery, selectedCategory, showAvailableOnly, sortBy, sortOrder]);

  // Handle URL parameters on initial load
  useEffect(() => {
    const urlParams = new URLSearchParams(window.location.search);
    const search = urlParams.get('search');
    const category = urlParams.get('category');
    
    if (search) setSearchQuery(search);
    if (category) setSelectedCategory(category);
  }, []);

  const fetchBooks = async () => {
    try {
      setLoading(true);
      setError(null); // Clear previous errors
      
      // Build query parameters
      const params = new URLSearchParams();
      if (searchQuery.trim()) params.set('search', searchQuery.trim());
      if (selectedCategory) params.set('category', selectedCategory);
      if (showAvailableOnly) params.set('available', 'true');
      if (sortBy) params.set('sortBy', sortBy);
      if (sortOrder) params.set('sortOrder', sortOrder);
      
      const url = `/api/books${params.toString() ? '?' + params.toString() : ''}`;
      console.log('Fetching books from:', url); // Debug logging
      
      const response = await fetch(url);
      if (!response.ok) {
        const errorData = await response.json().catch(() => ({ error: 'Unknown error' }));
        throw new Error(errorData.error || `HTTP ${response.status}: ${response.statusText}`);
      }
      
      const data = await response.json();
      console.log('Books fetched:', data.length, 'items'); // Debug logging
      setBooks(data);
    } catch (err) {
      console.error('Error fetching books:', err); // Debug logging
      setError(err instanceof Error ? err.message : 'Failed to fetch books');
    } finally {
      setLoading(false);
    }
  };

  const fetchCategories = async () => {
    try {
      const response = await fetch('/api/categories');
      if (!response.ok) throw new Error('Failed to fetch categories');
      const data = await response.json();
      setCategories(data);
    } catch (err) {
      console.error('Failed to fetch categories:', err);
    }
  };

  const handleAddDialogOpen = () => {
    setBookForm({
      title: '',
      author: '',
      isbn: '',
      subject: '',
      keywords: '',
      itemType: 'book',
      price: '',
      imageUrl: '',
      totalCopies: '',
      description: '',
      publicationYear: '',
      publisher: '',
      language: 'English',
      location: '',
      categoryId: '',
    });
    setAddDialogOpen(true);
  };

  const handleAddDialogClose = () => {
    setAddDialogOpen(false);
  };

  const handleEdit = (book: Book) => {
    setSelectedBook(book);
    setBookForm({
      title: book.title,
      author: book.author,
      isbn: book.isbn || '',
      subject: book.subject || '',
      keywords: book.keywords || '',
      itemType: book.itemType,
      price: book.price.toString(),
      imageUrl: book.imageUrl || '',
      totalCopies: book.totalCopies.toString(),
      description: book.description || '',
      publicationYear: book.publicationYear?.toString() || '',
      publisher: book.publisher || '',
      language: book.language || 'English',
      location: book.location || '',
      categoryId: book.category?.categoryId.toString() || '',
    });
    setEditDialogOpen(true);
  };

  const handleEditDialogClose = () => {
    setEditDialogOpen(false);
    setSelectedBook(null);
  };

  const handleDelete = (bookId: number) => {
    setDeleteBookId(bookId);
    setDeleteDialogOpen(true);
  };

  const handleDeleteConfirm = async () => {
    if (deleteBookId === null) return;

    try {
      const response = await fetch(`/api/books/${deleteBookId}`, {
        method: 'DELETE',
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to delete book');
      }

      setBooks(prev => prev.filter(book => book.itemId !== deleteBookId));
      setSnackbar({
        open: true,
        message: 'Book deleted successfully',
        severity: 'success'
      });
    } catch (err) {
      setSnackbar({
        open: true,
        message: err instanceof Error ? err.message : 'Failed to delete book',
        severity: 'error'
      });
    } finally {
      setDeleteDialogOpen(false);
      setDeleteBookId(null);
    }
  };

  const handleDeleteCancel = () => {
    setDeleteDialogOpen(false);
    setDeleteBookId(null);
  };

  const handleFormChange = (e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setBookForm(prev => ({ ...prev, [name]: value }));
  };

  const handleSelectChange = (e: any) => {
    const { name, value } = e.target;
    setBookForm(prev => ({ ...prev, [name]: value }));
  };

  const handleAddBook = async () => {
    try {
      // Client-side validation
      const currentYear = new Date().getFullYear();
      const parsedTotal = parseInt(bookForm.totalCopies);
      const parsedPrice = parseFloat(bookForm.price);
      const parsedYear = bookForm.publicationYear ? parseInt(bookForm.publicationYear) : null;

      if (!bookForm.title.trim() || !bookForm.author.trim()) {
        setSnackbar({ open: true, message: 'Title and Author are required', severity: 'error' });
        return;
      }
      if (isNaN(parsedTotal) || parsedTotal < 1) {
        setSnackbar({ open: true, message: 'Total Copies must be at least 1', severity: 'error' });
        return;
      }
      if (!isNaN(parsedPrice) && parsedPrice < 0) {
        setSnackbar({ open: true, message: 'Price cannot be negative', severity: 'error' });
        return;
      }
      if (parsedYear !== null && (parsedYear < 1000 || parsedYear > currentYear)) {
        setSnackbar({ open: true, message: `Publication Year must be between 1000 and ${currentYear}`, severity: 'error' });
        return;
      }

      const response = await fetch('/api/books', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          ...bookForm,
          price: parseFloat(bookForm.price) || 0,
          totalCopies: parseInt(bookForm.totalCopies) || 1,
          publicationYear: bookForm.publicationYear ? parseInt(bookForm.publicationYear) : null,
          categoryId: bookForm.categoryId ? parseInt(bookForm.categoryId) : null,
        }),
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({ error: 'Failed to create book' }));
        // Prefer server-provided details
        const details = (errorData.details || '').toString().toLowerCase();
        let message = errorData.error || 'Failed to create book';
        if (message.toLowerCase().includes('duplicate') || details.includes('unique')) {
          if (details.includes('title')) message = 'Title already exists';
          else if (details.includes('isbn')) message = 'ISBN already exists';
          else message = 'Duplicate value for a unique field';
        }
        throw new Error(message);
      }

      const newBook = await response.json();
      setBooks(prev => [...prev, newBook]);
      setSnackbar({
        open: true,
        message: 'Book added successfully',
        severity: 'success'
      });
      handleAddDialogClose();
    } catch (err) {
      setSnackbar({
        open: true,
        message: err instanceof Error ? err.message : 'Failed to add book',
        severity: 'error'
      });
    }
  };

  const handleUpdateBook = async () => {
    if (!selectedBook) return;

    try {
      // Client-side validation
      const currentYear = new Date().getFullYear();
      const parsedTotal = parseInt(bookForm.totalCopies);
      const parsedPrice = parseFloat(bookForm.price);
      const parsedYear = bookForm.publicationYear ? parseInt(bookForm.publicationYear) : null;
      if (!bookForm.title.trim() || !bookForm.author.trim()) {
        setSnackbar({ open: true, message: 'Title and Author are required', severity: 'error' });
        return;
      }
      if (isNaN(parsedTotal) || parsedTotal < 1) {
        setSnackbar({ open: true, message: 'Total Copies must be at least 1', severity: 'error' });
        return;
      }
      if (!isNaN(parsedPrice) && parsedPrice < 0) {
        setSnackbar({ open: true, message: 'Price cannot be negative', severity: 'error' });
        return;
      }
      if (parsedYear !== null && (parsedYear < 1000 || parsedYear > currentYear)) {
        setSnackbar({ open: true, message: `Publication Year must be between 1000 and ${currentYear}`, severity: 'error' });
        return;
      }

      const response = await fetch(`/api/books/${selectedBook.itemId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          ...bookForm,
          price: parseFloat(bookForm.price) || 0,
          totalCopies: parseInt(bookForm.totalCopies) || 1,
          publicationYear: bookForm.publicationYear ? parseInt(bookForm.publicationYear) : null,
          categoryId: bookForm.categoryId ? parseInt(bookForm.categoryId) : null,
        }),
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({ error: 'Failed to update book' }));
        const details = (errorData.details || '').toString().toLowerCase();
        let message = errorData.error || 'Failed to update book';
        if (message.toLowerCase().includes('duplicate') || details.includes('unique')) {
          if (details.includes('title')) message = 'Title already exists';
          else if (details.includes('isbn')) message = 'ISBN already exists';
          else message = 'Duplicate value for a unique field';
        }
        throw new Error(message);
      }

      const updatedBook = await response.json();
      setBooks(prev => prev.map(book => 
        book.itemId === selectedBook.itemId ? updatedBook : book
      ));
      setSnackbar({
        open: true,
        message: 'Book updated successfully',
        severity: 'success'
      });
      handleEditDialogClose();
    } catch (err) {
      setSnackbar({
        open: true,
        message: err instanceof Error ? err.message : 'Failed to update book',
        severity: 'error'
      });
    }
  };

  const handleSnackbarClose = () => {
    setSnackbar(prev => ({ ...prev, open: false }));
  };

  // Handle search
  const handleSearch = (query: string) => {
    setSearchQuery(query);
  };

  // Handle category filter
  const handleCategoryChange = (categoryId: string) => {
    setSelectedCategory(categoryId);
  };

  // Handle availability filter
  const handleAvailabilityToggle = () => {
    setShowAvailableOnly(prev => !prev);
  };

  // Handle sort changes
  const handleSortChange = (field: string) => {
    if (sortBy === field) {
      setSortOrder(prev => prev === 'asc' ? 'desc' : 'asc');
    } else {
      setSortBy(field);
      setSortOrder('asc');
    }
  };

  // Clear all filters
  const handleClearFilters = () => {
    setSearchQuery('');
    setSelectedCategory('');
    setShowAvailableOnly(false);
    setSortBy('title');
    setSortOrder('asc');
  };

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '50vh' }}>
        <Typography>Loading books...</Typography>
      </Box>
    );
  }

  if (error) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '50vh' }}>
        <Alert severity="error">{error}</Alert>
      </Box>
    );
  }

  return (
    <Box sx={{ p: 3 }}>
      <Stack direction="row" justifyContent="space-between" alignItems="center" mb={3}>
        <Typography variant="h4" fontWeight={700}>
          Books Management
        </Typography>
        <Button 
          variant="contained" 
          color="primary" 
          startIcon={<AddIcon />}
          onClick={handleAddDialogOpen}
        >
          Add Book
        </Button>
      </Stack>

      {/* Advanced Search and Filters */}
      <Box sx={{ mb: 3 }}>
        <SearchBar
          onSearch={handleSearch}
          placeholder="Search books by title, author, ISBN, subject..."
          fullWidth
          size="medium"
        />
        
        {/* Filter Controls */}
        <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2} sx={{ mt: 2 }}>
          <FormControl size="small" sx={{ minWidth: 120 }}>
            <InputLabel>Category</InputLabel>
            <Select
              value={selectedCategory}
              label="Category"
              onChange={(e) => handleCategoryChange(e.target.value)}
            >
              <MenuItem value="">All Categories</MenuItem>
              {categories.map((category) => (
                <MenuItem key={category.categoryId} value={category.categoryId.toString()}>
                  {category.categoryName}
                </MenuItem>
              ))}
            </Select>
          </FormControl>
          
          <FormControl size="small" sx={{ minWidth: 120 }}>
            <InputLabel>Sort By</InputLabel>
            <Select
              value={sortBy}
              label="Sort By"
              onChange={(e) => setSortBy(e.target.value)}
            >
              <MenuItem value="title">Title</MenuItem>
              <MenuItem value="author">Author</MenuItem>
              <MenuItem value="publicationYear">Year</MenuItem>
              <MenuItem value="available">Availability</MenuItem>
              <MenuItem value="price">Price</MenuItem>
            </Select>
          </FormControl>
          
          <Button
            variant={showAvailableOnly ? 'contained' : 'outlined'}
            onClick={handleAvailabilityToggle}
            size="small"
          >
            Available Only
          </Button>
          
          <Button
            variant="outlined"
            onClick={handleClearFilters}
            size="small"
            color="secondary"
          >
            Clear Filters
          </Button>
        </Stack>
        
        {/* Active Filters Display */}
        {(searchQuery || selectedCategory || showAvailableOnly) && (
          <Box sx={{ mt: 2, display: 'flex', flexWrap: 'wrap', gap: 1 }}>
            <Typography variant="body2" sx={{ mr: 1, alignSelf: 'center' }}>Active filters:</Typography>
            {searchQuery && (
              <Chip 
                label={`Search: "${searchQuery}"`} 
                onDelete={() => setSearchQuery('')} 
                size="small" 
                color="primary"
              />
            )}
            {selectedCategory && (
              <Chip 
                label={`Category: ${categories.find(c => c.categoryId.toString() === selectedCategory)?.categoryName}`}
                onDelete={() => setSelectedCategory('')} 
                size="small" 
                color="secondary"
              />
            )}
            {showAvailableOnly && (
              <Chip 
                label="Available Only" 
                onDelete={handleAvailabilityToggle} 
                size="small" 
                color="success"
              />
            )}
          </Box>
        )}
      </Box>

      <Box sx={{ height: 600, width: '100%', background: 'rgba(255,255,255,0.95)', borderRadius: 3, boxShadow: 3 }}>
        <DataGrid
          rows={books}
          columns={columns}
          initialState={{
            pagination: {
              paginationModel: { page: 0, pageSize: 10 },
            },
          }}
          pageSizeOptions={[10, 25, 50]}
          disableRowSelectionOnClick
          getRowId={(row) => row.itemId}
          sx={{
            '& .MuiDataGrid-row:hover': {
              background: 'rgba(0,255,247,0.08)',
              transition: 'background 0.3s',
            },
            '& .MuiDataGrid-cell': {
              transition: 'color 0.3s',
            },
            '& .MuiDataGrid-cell:focus': {
              outline: 'none',
            },
          }}
        />
      </Box>

      {/* Add Book Dialog */}
      <Dialog open={addDialogOpen} onClose={handleAddDialogClose} maxWidth="md" fullWidth>
        <DialogTitle sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          Add New Book
          <IconButton onClick={handleAddDialogClose}>
            <CloseIcon />
          </IconButton>
        </DialogTitle>
        <DialogContent>
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, mt: 1 }}>
            <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap' }}>
              <TextField
                fullWidth
                label="Title"
                name="title"
                value={bookForm.title}
                onChange={handleFormChange}
                required
                sx={{ minWidth: '300px', flex: 1 }}
              />
              <TextField
                fullWidth
                label="Author"
                name="author"
                value={bookForm.author}
                onChange={handleFormChange}
                required
                sx={{ minWidth: '300px', flex: 1 }}
              />
            </Box>
            <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap' }}>
              <TextField
                fullWidth
                label="ISBN"
                name="isbn"
                value={bookForm.isbn}
                onChange={handleFormChange}
                sx={{ minWidth: '300px', flex: 1 }}
              />
              <FormControl fullWidth sx={{ minWidth: '300px', flex: 1 }}>
                <InputLabel>Category</InputLabel>
                <Select
                  name="categoryId"
                  value={bookForm.categoryId}
                  onChange={handleSelectChange}
                  label="Category"
                >
                  <MenuItem value="">None</MenuItem>
                  {categories.map((category) => (
                    <MenuItem key={category.categoryId} value={category.categoryId}>
                      {category.categoryName}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Box>
            <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap' }}>
              <TextField
                fullWidth
                label="Price"
                name="price"
                type="number"
                value={bookForm.price}
                onChange={handleFormChange}
                inputProps={{ min: 0, step: 0.01 }}
                sx={{ minWidth: '300px', flex: 1 }}
              />
              <TextField
                fullWidth
                label="Total Copies"
                name="totalCopies"
                type="number"
                value={bookForm.totalCopies}
                onChange={handleFormChange}
                inputProps={{ min: 1 }}
                required
                sx={{ minWidth: '300px', flex: 1 }}
              />
            </Box>
            <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap' }}>
              <TextField
                fullWidth
                label="Publication Year"
                name="publicationYear"
                type="number"
                value={bookForm.publicationYear}
                onChange={handleFormChange}
                inputProps={{ min: 1000, max: new Date().getFullYear() }}
                sx={{ minWidth: '300px', flex: 1 }}
              />
              <TextField
                fullWidth
                label="Publisher"
                name="publisher"
                value={bookForm.publisher}
                onChange={handleFormChange}
                sx={{ minWidth: '300px', flex: 1 }}
              />
            </Box>
            <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap' }}>
              <TextField
                fullWidth
                label="Language"
                name="language"
                value={bookForm.language}
                onChange={handleFormChange}
                sx={{ minWidth: '300px', flex: 1 }}
              />
              <TextField
                fullWidth
                label="Location"
                name="location"
                value={bookForm.location}
                onChange={handleFormChange}
                placeholder="Shelf location"
                sx={{ minWidth: '300px', flex: 1 }}
              />
            </Box>
            <TextField
              fullWidth
              label="Description"
              name="description"
              value={bookForm.description}
              onChange={handleFormChange}
              multiline
              rows={3}
            />
            <TextField
              fullWidth
              label="Image URL"
              name="imageUrl"
              value={bookForm.imageUrl}
              onChange={handleFormChange}
              placeholder="https://example.com/image.jpg"
            />
          </Box>
          <Stack direction="row" spacing={2} sx={{ mt: 3, justifyContent: 'flex-end' }}>
            <Button onClick={handleAddDialogClose} variant="outlined">
              Cancel
            </Button>
            <Button onClick={handleAddBook} variant="contained" startIcon={<SaveIcon />}>
              Add Book
            </Button>
          </Stack>
        </DialogContent>
      </Dialog>

      {/* Edit Book Dialog */}
      <Dialog open={editDialogOpen} onClose={handleEditDialogClose} maxWidth="md" fullWidth>
        <DialogTitle sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          Edit Book
          <IconButton onClick={handleEditDialogClose}>
            <CloseIcon />
          </IconButton>
        </DialogTitle>
        <DialogContent>
          <Grid container spacing={2} sx={{ mt: 1 }}>
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label="Title"
                name="title"
                value={bookForm.title}
                onChange={handleFormChange}
                required
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label="Author"
                name="author"
                value={bookForm.author}
                onChange={handleFormChange}
                required
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label="ISBN"
                name="isbn"
                value={bookForm.isbn}
                onChange={handleFormChange}
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <FormControl fullWidth>
                <InputLabel>Category</InputLabel>
                <Select
                  name="categoryId"
                  value={bookForm.categoryId}
                  onChange={handleSelectChange}
                  label="Category"
                >
                  <MenuItem value="">None</MenuItem>
                  {categories.map((category) => (
                    <MenuItem key={category.categoryId} value={category.categoryId}>
                      {category.categoryName}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label="Price"
                name="price"
                type="number"
                value={bookForm.price}
                onChange={handleFormChange}
                inputProps={{ min: 0, step: 0.01 }}
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label="Total Copies"
                name="totalCopies"
                type="number"
                value={bookForm.totalCopies}
                onChange={handleFormChange}
                inputProps={{ min: 1 }}
                required
              />
            </Grid>
            <Grid xs={12} sm={6}>
              <TextField
                fullWidth
                label="Publication Year"
                name="publicationYear"
                type="number"
                value={bookForm.publicationYear}
                onChange={handleFormChange}
                inputProps={{ min: 1000, max: new Date().getFullYear() }}
              />
            </Grid>
            <Grid xs={12} sm={6}>
              <TextField
                fullWidth
                label="Publisher"
                name="publisher"
                value={bookForm.publisher}
                onChange={handleFormChange}
              />
            </Grid>
            <Grid xs={12} sm={6}>
              <TextField
                fullWidth
                label="Language"
                name="language"
                value={bookForm.language}
                onChange={handleFormChange}
              />
            </Grid>
            <Grid xs={12} sm={6}>
              <TextField
                fullWidth
                label="Location"
                name="location"
                value={bookForm.location}
                onChange={handleFormChange}
                placeholder="Shelf location"
              />
            </Grid>
            <Grid item xs={12}>
              <TextField
                fullWidth
                label="Description"
                name="description"
                value={bookForm.description}
                onChange={handleFormChange}
                multiline
                rows={3}
              />
            </Grid>
            <Grid item xs={12}>
              <TextField
                fullWidth
                label="Image URL"
                name="imageUrl"
                value={bookForm.imageUrl}
                onChange={handleFormChange}
                placeholder="https://example.com/image.jpg"
              />
            </Grid>
          </Grid>
          <Stack direction="row" spacing={2} sx={{ mt: 3, justifyContent: 'flex-end' }}>
            <Button onClick={handleEditDialogClose} variant="outlined">
              Cancel
            </Button>
            <Button onClick={handleUpdateBook} variant="contained" startIcon={<SaveIcon />}>
              Update Book
            </Button>
          </Stack>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <Dialog open={deleteDialogOpen} onClose={handleDeleteCancel} maxWidth="xs">
        <DialogTitle>Delete Book</DialogTitle>
        <DialogContent>
          <DialogContentText>
            Are you sure you want to delete this book? This action cannot be undone.
          </DialogContentText>
          <Stack direction="row" spacing={2} mt={2} justifyContent="flex-end">
            <Button onClick={handleDeleteCancel} variant="outlined">
              Cancel
            </Button>
            <Button onClick={handleDeleteConfirm} variant="contained" color="error">
              Delete
            </Button>
          </Stack>
        </DialogContent>
      </Dialog>

      {/* Snackbar for notifications */}
      <Snackbar
        open={snackbar.open}
        autoHideDuration={6000}
        onClose={handleSnackbarClose}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
      >
        <Alert onClose={handleSnackbarClose} severity={snackbar.severity}>
          {snackbar.message}
        </Alert>
      </Snackbar>
    </Box>
  );
} 