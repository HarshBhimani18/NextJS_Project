"use client";
import { DataGrid, GridColDef } from '@mui/x-data-grid';
import { 
  Box, 
  Button, 
  Typography, 
  Stack, 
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
  Avatar
} from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import CloseIcon from '@mui/icons-material/Close';
import SaveIcon from '@mui/icons-material/Save';
import { useState, useEffect, ChangeEvent } from 'react';

interface Transaction {
  transactionId: number;
  borrowedAt: string;
  returnedAt?: string;
  dueDate: string;
  isReturned: boolean;
  finePaid?: number;
  notes?: string;
  item: {
    itemId: number;
    title: string;
    author: string;
  };
  patron: {
    patronId: number;
    patronFirstName: string;
    patronLastName: string;
    patronEmail: string;
  };
  processedBy?: {
    librarianId: number;
    librarianFirstName: string;
    librarianLastName: string;
  };
  fines?: any[];
}

interface Item {
  itemId: number;
  title: string;
  author: string;
  availableCopies: number;
}

interface Patron {
  patronId: number;
  patronFirstName: string;
  patronLastName: string;
  patronEmail: string;
}

export default function TransactionsPage() {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [items, setItems] = useState<Item[]>([]);
  const [patrons, setPatrons] = useState<Patron[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  
  // Dialog states
  const [addDialogOpen, setAddDialogOpen] = useState(false);
  const [editDialogOpen, setEditDialogOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [selectedTransaction, setSelectedTransaction] = useState<Transaction | null>(null);
  const [deleteTransactionId, setDeleteTransactionId] = useState<number | null>(null);
  
  // Form states
  const [transactionForm, setTransactionForm] = useState({
    itemId: '',
    patronId: '',
    dueDate: '',
    notes: '',
  });

  // Snackbar states
  const [snackbar, setSnackbar] = useState({
    open: false,
    message: '',
    severity: 'success' as 'success' | 'error' | 'info' | 'warning'
  });

  // Define columns inside component to access handleEdit and handleDelete
  const columns: GridColDef[] = [
    { field: 'transactionId', headerName: 'ID', width: 70 },
    { 
      field: 'item', 
      headerName: 'Book', 
      flex: 1, 
      minWidth: 200,
      renderCell: (params) => params.value.title
    },
    { 
      field: 'patron', 
      headerName: 'Member', 
      flex: 1, 
      minWidth: 150,
      renderCell: (params) => `${params.value.patronFirstName} ${params.value.patronLastName}`
    },
    { 
      field: 'borrowedAt', 
      headerName: 'Borrowed Date', 
      width: 120,
      renderCell: (params) => new Date(params.value).toLocaleDateString()
    },
    { 
      field: 'dueDate', 
      headerName: 'Due Date', 
      width: 120,
      renderCell: (params) => new Date(params.value).toLocaleDateString()
    },
    { 
      field: 'isReturned', 
      headerName: 'Status', 
      width: 120,
      renderCell: (params) => (
        <Chip 
          label={params.value ? 'Returned' : 'Borrowed'}
          color={params.value ? 'success' : 'warning'}
          size="small"
          onClick={() => handleToggleReturned(params.row)}
          sx={{ cursor: 'pointer' }}
        />
      )
    },
    { 
      field: 'returnedAt', 
      headerName: 'Returned Date', 
      width: 120,
      renderCell: (params) => params.value ? new Date(params.value).toLocaleDateString() : '-'
    },
    { 
      field: 'finePaid', 
      headerName: 'Fine Paid', 
      width: 100,
      renderCell: (params) => params.value ? `$${params.value}` : '-'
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
            onClick={() => handleDelete(params.row.transactionId)}
          >
            <DeleteIcon />
          </IconButton>
        </Stack>
      ),
    },
  ];

  // Fetch data on component mount
  useEffect(() => {
    fetchTransactions();
    fetchItems();
    fetchPatrons();
  }, []);

  const fetchTransactions = async () => {
    try {
      setLoading(true);
      const response = await fetch('/api/transactions');
      if (!response.ok) throw new Error('Failed to fetch transactions');
      const data = await response.json();
      setTransactions(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch transactions');
    } finally {
      setLoading(false);
    }
  };

  const fetchItems = async () => {
    try {
      const response = await fetch('/api/books');
      if (!response.ok) throw new Error('Failed to fetch items');
      const data = await response.json();
      setItems(data);
    } catch (err) {
      console.error('Failed to fetch items:', err);
    }
  };

  const fetchPatrons = async () => {
    try {
      const response = await fetch('/api/patrons');
      if (!response.ok) throw new Error('Failed to fetch patrons');
      const data = await response.json();
      setPatrons(data);
    } catch (err) {
      console.error('Failed to fetch patrons:', err);
    }
  };

  const handleAddDialogOpen = () => {
    setTransactionForm({
      itemId: '',
      patronId: '',
      dueDate: '',
      notes: '',
    });
    setAddDialogOpen(true);
  };

  const handleAddDialogClose = () => {
    setAddDialogOpen(false);
  };

  const handleEdit = (transaction: Transaction) => {
    setSelectedTransaction(transaction);
    setTransactionForm({
      itemId: transaction.item.itemId.toString(),
      patronId: transaction.patron.patronId.toString(),
      dueDate: transaction.dueDate.split('T')[0],
      notes: transaction.notes || '',
    });
    setEditDialogOpen(true);
  };

  const handleEditDialogClose = () => {
    setEditDialogOpen(false);
    setSelectedTransaction(null);
  };

  const handleDelete = (transactionId: number) => {
    setDeleteTransactionId(transactionId);
    setDeleteDialogOpen(true);
  };

  const handleDeleteConfirm = async () => {
    if (deleteTransactionId === null) return;

    try {
      const response = await fetch(`/api/transactions/${deleteTransactionId}`, {
        method: 'DELETE',
      });

      if (!response.ok) {
        const errorData = await response.json();
        // If the item is not returned, mark it returned and retry delete
        if (response.status === 400 && typeof errorData.error === 'string' && errorData.error.includes('unreturned item')) {
          const markReturned = await fetch(`/api/transactions/${deleteTransactionId}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ isReturned: true }),
          });

          if (!markReturned.ok) {
            const markErr = await markReturned.json();
            throw new Error(markErr.error || 'Failed to mark item as returned');
          }

          // Refresh items availability then retry delete
          await fetchItems();

          const retryDelete = await fetch(`/api/transactions/${deleteTransactionId}`, { method: 'DELETE' });
          if (!retryDelete.ok) {
            const retryErr = await retryDelete.json();
            throw new Error(retryErr.error || 'Failed to delete transaction');
          }

          setTransactions(prev => prev.filter(transaction => transaction.transactionId !== deleteTransactionId));
          setSnackbar({
            open: true,
            message: 'Transaction marked returned and deleted',
            severity: 'success'
          });
        } else {
          throw new Error(errorData.error || 'Failed to delete transaction');
        }
      } else {
        setTransactions(prev => prev.filter(transaction => transaction.transactionId !== deleteTransactionId));
        setSnackbar({
          open: true,
          message: 'Transaction deleted successfully',
          severity: 'success'
        });
      }
    } catch (err) {
      setSnackbar({
        open: true,
        message: err instanceof Error ? err.message : 'Failed to delete transaction',
        severity: 'error'
      });
    } finally {
      setDeleteDialogOpen(false);
      setDeleteTransactionId(null);
    }
  };

  const handleDeleteCancel = () => {
    setDeleteDialogOpen(false);
    setDeleteTransactionId(null);
  };

  const handleFormChange = (e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setTransactionForm(prev => ({ ...prev, [name]: value }));
  };

  const handleSelectChange = (e: any) => {
    const { name, value } = e.target;
    setTransactionForm(prev => ({ ...prev, [name]: value }));
  };

  const handleAddTransaction = async () => {
    try {
      const response = await fetch('/api/transactions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          itemId: parseInt(transactionForm.itemId),
          patronId: parseInt(transactionForm.patronId),
          dueDate: transactionForm.dueDate,
          notes: transactionForm.notes,
        }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to create transaction');
      }

      const newTransaction = await response.json();
      setTransactions(prev => [...prev, newTransaction]);
      setSnackbar({
        open: true,
        message: 'Transaction created successfully',
        severity: 'success'
      });
      handleAddDialogClose();
      fetchItems(); // Refresh items to update availability
    } catch (err) {
      setSnackbar({
        open: true,
        message: err instanceof Error ? err.message : 'Failed to create transaction',
        severity: 'error'
      });
    }
  };

  const handleUpdateTransaction = async () => {
    if (!selectedTransaction) return;

    try {
      const response = await fetch(`/api/transactions/${selectedTransaction.transactionId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          itemId: parseInt(transactionForm.itemId),
          patronId: parseInt(transactionForm.patronId),
          dueDate: transactionForm.dueDate,
          notes: transactionForm.notes,
        }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to update transaction');
      }

      const updatedTransaction = await response.json();
      setTransactions(prev => prev.map(transaction => 
        transaction.transactionId === selectedTransaction.transactionId ? updatedTransaction : transaction
      ));
      setSnackbar({
        open: true,
        message: 'Transaction updated successfully',
        severity: 'success'
      });
      handleEditDialogClose();
      fetchItems(); // Refresh items to update availability
    } catch (err) {
      setSnackbar({
        open: true,
        message: err instanceof Error ? err.message : 'Failed to update transaction',
        severity: 'error'
      });
    }
  };

  // Toggle returned status directly from grid chip
  const handleToggleReturned = async (transaction: Transaction) => {
    try {
      const response = await fetch(`/api/transactions/${transaction.transactionId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ isReturned: !transaction.isReturned }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to update return status');
      }

      const updated = await response.json();
      setTransactions(prev => prev.map(t => t.transactionId === transaction.transactionId ? updated : t));
      setSnackbar({ open: true, message: updated.isReturned ? 'Marked as returned' : 'Marked as borrowed', severity: 'success' });
      await fetchItems();
    } catch (err) {
      setSnackbar({ open: true, message: err instanceof Error ? err.message : 'Failed to update return status', severity: 'error' });
    }
  };

  const handleSnackbarClose = () => {
    setSnackbar(prev => ({ ...prev, open: false }));
  };

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '50vh' }}>
        <Typography>Loading transactions...</Typography>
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
          Transactions Management
        </Typography>
        <Button 
          variant="contained" 
          color="primary" 
          startIcon={<AddIcon />}
          onClick={handleAddDialogOpen}
        >
          Add Transaction
        </Button>
      </Stack>

      <Box sx={{ height: 600, width: '100%', background: 'rgba(255,255,255,0.95)', borderRadius: 3, boxShadow: 3 }}>
        <DataGrid
          rows={transactions}
          columns={columns}
          initialState={{
            pagination: {
              paginationModel: { page: 0, pageSize: 10 },
            },
          }}
          pageSizeOptions={[10, 25, 50]}
          disableRowSelectionOnClick
          getRowId={(row) => row.transactionId}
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

      {/* Add Transaction Dialog */}
      <Dialog open={addDialogOpen} onClose={handleAddDialogClose} maxWidth="sm" fullWidth>
        <DialogTitle sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          Add New Transaction
          <IconButton onClick={handleAddDialogClose}>
            <CloseIcon />
          </IconButton>
        </DialogTitle>
        <DialogContent>
          <Stack spacing={2} sx={{ mt: 1 }}>
            <FormControl fullWidth>
              <InputLabel>Book</InputLabel>
              <Select
                name="itemId"
                value={transactionForm.itemId}
                onChange={handleSelectChange}
                label="Book"
                required
              >
                {items
                  .filter(item => item.availableCopies > 0)
                  .map((item) => (
                    <MenuItem key={item.itemId} value={item.itemId}>
                      {item.title} by {item.author} (Available: {item.availableCopies})
                    </MenuItem>
                  ))}
              </Select>
            </FormControl>
            <FormControl fullWidth>
              <InputLabel>Member</InputLabel>
              <Select
                name="patronId"
                value={transactionForm.patronId}
                onChange={handleSelectChange}
                label="Member"
                required
              >
                {patrons
                  .filter(patron => patron.isActive)
                  .map((patron) => (
                    <MenuItem key={patron.patronId} value={patron.patronId}>
                      {patron.patronFirstName} {patron.patronLastName} ({patron.patronEmail})
                    </MenuItem>
                  ))}
              </Select>
            </FormControl>
            <TextField
              fullWidth
              label="Due Date"
              name="dueDate"
              type="date"
              value={transactionForm.dueDate}
              onChange={handleFormChange}
              required
              InputLabelProps={{ shrink: true }}
            />
            <TextField
              fullWidth
              label="Notes"
              name="notes"
              value={transactionForm.notes}
              onChange={handleFormChange}
              multiline
              rows={3}
            />
          </Stack>
          <Stack direction="row" spacing={2} sx={{ mt: 3, justifyContent: 'flex-end' }}>
            <Button onClick={handleAddDialogClose} variant="outlined">
              Cancel
            </Button>
            <Button onClick={handleAddTransaction} variant="contained" startIcon={<SaveIcon />}>
              Add Transaction
            </Button>
          </Stack>
        </DialogContent>
      </Dialog>

      {/* Edit Transaction Dialog */}
      <Dialog open={editDialogOpen} onClose={handleEditDialogClose} maxWidth="sm" fullWidth>
        <DialogTitle sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          Edit Transaction
          <IconButton onClick={handleEditDialogClose}>
            <CloseIcon />
          </IconButton>
        </DialogTitle>
        <DialogContent>
          <Stack spacing={2} sx={{ mt: 1 }}>
            <FormControl fullWidth>
              <InputLabel>Book</InputLabel>
              <Select
                name="itemId"
                value={transactionForm.itemId}
                onChange={handleSelectChange}
                label="Book"
                required
              >
                {items.map((item) => (
                  <MenuItem key={item.itemId} value={item.itemId}>
                    {item.title} by {item.author} (Available: {item.availableCopies})
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
            <FormControl fullWidth>
              <InputLabel>Member</InputLabel>
              <Select
                name="patronId"
                value={transactionForm.patronId}
                onChange={handleSelectChange}
                label="Member"
                required
              >
                {patrons
                  .filter(patron => patron.isActive)
                  .map((patron) => (
                    <MenuItem key={patron.patronId} value={patron.patronId}>
                      {patron.patronFirstName} {patron.patronLastName} ({patron.patronEmail})
                    </MenuItem>
                  ))}
              </Select>
            </FormControl>
            <TextField
              fullWidth
              label="Due Date"
              name="dueDate"
              type="date"
              value={transactionForm.dueDate}
              onChange={handleFormChange}
              required
              InputLabelProps={{ shrink: true }}
            />
            <TextField
              fullWidth
              label="Notes"
              name="notes"
              value={transactionForm.notes}
              onChange={handleFormChange}
              multiline
              rows={3}
            />
          </Stack>
          <Stack direction="row" spacing={2} sx={{ mt: 3, justifyContent: 'flex-end' }}>
            <Button onClick={handleEditDialogClose} variant="outlined">
              Cancel
            </Button>
            <Button onClick={handleUpdateTransaction} variant="contained" startIcon={<SaveIcon />}>
              Update Transaction
            </Button>
          </Stack>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <Dialog open={deleteDialogOpen} onClose={handleDeleteCancel} maxWidth="xs">
        <DialogTitle>Delete Transaction</DialogTitle>
        <DialogContent>
          <DialogContentText>
            Are you sure you want to delete this transaction? This action cannot be undone.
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