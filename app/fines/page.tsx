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

interface Fine {
  fineId: number;
  amount: number;
  reason: string;
  isPaid: boolean;
  paidAt?: string;
  createdAt: string;
  patron: {
    patronId: number;
    patronFirstName: string;
    patronLastName: string;
    patronEmail: string;
  };
  transaction?: {
    transactionId: number;
    item: {
      title: string;
      author: string;
    };
  };
}

interface Patron {
  patronId: number;
  patronFirstName: string;
  patronLastName: string;
  patronEmail: string;
}

interface Transaction {
  transactionId: number;
  item: {
    title: string;
    author: string;
  };
}

export default function FinesPage() {
  const [fines, setFines] = useState<Fine[]>([]);
  const [patrons, setPatrons] = useState<Patron[]>([]);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  
  // Dialog states
  const [addDialogOpen, setAddDialogOpen] = useState(false);
  const [editDialogOpen, setEditDialogOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [selectedFine, setSelectedFine] = useState<Fine | null>(null);
  const [deleteFineId, setDeleteFineId] = useState<number | null>(null);
  
  // Form states
  const [fineForm, setFineForm] = useState({
    amount: '',
    reason: '',
    patronId: '',
    transactionId: '',
  });

  // Snackbar states
  const [snackbar, setSnackbar] = useState({
    open: false,
    message: '',
    severity: 'success' as 'success' | 'error' | 'info' | 'warning'
  });

  // Define columns inside component to access handleEdit and handleDelete
  const columns: GridColDef[] = [
    { field: 'fineId', headerName: 'ID', width: 70 },
    { 
      field: 'patron', 
      headerName: 'Member', 
      flex: 1, 
      minWidth: 150,
      renderCell: (params) => `${params.value.patronFirstName} ${params.value.patronLastName}`
    },
    { 
      field: 'amount', 
      headerName: 'Amount', 
      width: 100,
      renderCell: (params) => `$${params.value.toFixed(2)}`
    },
    { field: 'reason', headerName: 'Reason', flex: 1, minWidth: 120 },
    { 
      field: 'isPaid', 
      headerName: 'Status', 
      width: 120,
      renderCell: (params) => (
        <Chip 
          label={params.value ? 'Paid' : 'Unpaid'}
          color={params.value ? 'success' : 'error'}
          size="small"
          onClick={() => handleTogglePaid(params.row)}
          sx={{ cursor: 'pointer' }}
        />
      )
    },
    { 
      field: 'createdAt', 
      headerName: 'Created', 
      width: 120,
      renderCell: (params) => new Date(params.value).toLocaleDateString()
    },
    { 
      field: 'paidAt', 
      headerName: 'Paid Date', 
      width: 120,
      renderCell: (params) => params.value ? new Date(params.value).toLocaleDateString() : '-'
    },
    { 
      field: 'transaction', 
      headerName: 'Related Transaction', 
      width: 150,
      renderCell: (params) => params.value ? `#${params.value.transactionId}` : '-'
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
            onClick={() => handleDelete(params.row.fineId)}
          >
            <DeleteIcon />
          </IconButton>
        </Stack>
      ),
    },
  ];

  // Fetch data on component mount
  useEffect(() => {
    fetchFines();
    fetchPatrons();
    fetchTransactions();
  }, []);

  const fetchFines = async () => {
    try {
      setLoading(true);
      const response = await fetch('/api/fines');
      if (!response.ok) throw new Error('Failed to fetch fines');
      const data = await response.json();
      setFines(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch fines');
    } finally {
      setLoading(false);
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

  const fetchTransactions = async () => {
    try {
      const response = await fetch('/api/transactions');
      if (!response.ok) throw new Error('Failed to fetch transactions');
      const data = await response.json();
      setTransactions(data);
    } catch (err) {
      console.error('Failed to fetch transactions:', err);
    }
  };

  const handleAddDialogOpen = () => {
    setFineForm({
      amount: '',
      reason: '',
      patronId: '',
      transactionId: '',
    });
    setAddDialogOpen(true);
  };

  const handleAddDialogClose = () => {
    setAddDialogOpen(false);
  };

  const handleEdit = (fine: Fine) => {
    setSelectedFine(fine);
    setFineForm({
      amount: fine.amount.toString(),
      reason: fine.reason,
      patronId: fine.patron.patronId.toString(),
      transactionId: fine.transaction?.transactionId.toString() || '',
    });
    setEditDialogOpen(true);
  };

  const handleEditDialogClose = () => {
    setEditDialogOpen(false);
    setSelectedFine(null);
  };

  const handleDelete = (fineId: number) => {
    setDeleteFineId(fineId);
    setDeleteDialogOpen(true);
  };

  const handleDeleteConfirm = async () => {
    if (deleteFineId === null) return;

    try {
      const response = await fetch(`/api/fines/${deleteFineId}`, {
        method: 'DELETE',
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to delete fine');
      }

      setFines(prev => prev.filter(fine => fine.fineId !== deleteFineId));
      setSnackbar({
        open: true,
        message: 'Fine deleted successfully',
        severity: 'success'
      });
    } catch (err) {
      setSnackbar({
        open: true,
        message: err instanceof Error ? err.message : 'Failed to delete fine',
        severity: 'error'
      });
    } finally {
      setDeleteDialogOpen(false);
      setDeleteFineId(null);
    }
  };

  const handleDeleteCancel = () => {
    setDeleteDialogOpen(false);
    setDeleteFineId(null);
  };

  const handleFormChange = (e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFineForm(prev => ({ ...prev, [name]: value }));
  };

  const handleSelectChange = (e: any) => {
    const { name, value } = e.target;
    setFineForm(prev => ({ ...prev, [name]: value }));
  };

  const handleAddFine = async () => {
    try {
      const response = await fetch('/api/fines', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          amount: parseFloat(fineForm.amount),
          reason: fineForm.reason,
          patronId: parseInt(fineForm.patronId),
          transactionId: fineForm.transactionId ? parseInt(fineForm.transactionId) : null,
        }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to create fine');
      }

      const newFine = await response.json();
      setFines(prev => [...prev, newFine]);
      setSnackbar({
        open: true,
        message: 'Fine created successfully',
        severity: 'success'
      });
      handleAddDialogClose();
    } catch (err) {
      setSnackbar({
        open: true,
        message: err instanceof Error ? err.message : 'Failed to create fine',
        severity: 'error'
      });
    }
  };

  const handleUpdateFine = async () => {
    if (!selectedFine) return;

    try {
      const response = await fetch(`/api/fines/${selectedFine.fineId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          amount: parseFloat(fineForm.amount),
          reason: fineForm.reason,
          patronId: parseInt(fineForm.patronId),
          transactionId: fineForm.transactionId ? parseInt(fineForm.transactionId) : null,
        }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to update fine');
      }

      const updatedFine = await response.json();
      setFines(prev => prev.map(fine => 
        fine.fineId === selectedFine.fineId ? updatedFine : fine
      ));
      setSnackbar({
        open: true,
        message: 'Fine updated successfully',
        severity: 'success'
      });
      handleEditDialogClose();
    } catch (err) {
      setSnackbar({
        open: true,
        message: err instanceof Error ? err.message : 'Failed to update fine',
        severity: 'error'
      });
    }
  };

  // Toggle paid status directly from grid chip
  const handleTogglePaid = async (fine: Fine) => {
    try {
      const response = await fetch(`/api/fines/${fine.fineId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ isPaid: !fine.isPaid }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to update fine status');
      }

      const updated = await response.json();
      setFines(prev => prev.map(f => f.fineId === fine.fineId ? updated : f));
      setSnackbar({ open: true, message: updated.isPaid ? 'Fine marked as paid' : 'Fine marked as unpaid', severity: 'success' });
    } catch (err) {
      setSnackbar({ open: true, message: err instanceof Error ? err.message : 'Failed to update fine status', severity: 'error' });
    }
  };

  const handleSnackbarClose = () => {
    setSnackbar(prev => ({ ...prev, open: false }));
  };

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '50vh' }}>
        <Typography>Loading fines...</Typography>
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
          Fines Management
        </Typography>
        <Button 
          variant="contained" 
          color="primary" 
          startIcon={<AddIcon />}
          onClick={handleAddDialogOpen}
        >
          Add Fine
        </Button>
      </Stack>

      <Box sx={{ height: 600, width: '100%', background: 'rgba(255,255,255,0.95)', borderRadius: 3, boxShadow: 3 }}>
        <DataGrid
          rows={fines}
          columns={columns}
          initialState={{
            pagination: {
              paginationModel: { page: 0, pageSize: 10 },
            },
          }}
          pageSizeOptions={[10, 25, 50]}
          disableRowSelectionOnClick
          getRowId={(row) => row.fineId}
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

      {/* Add Fine Dialog */}
      <Dialog open={addDialogOpen} onClose={handleAddDialogClose} maxWidth="sm" fullWidth>
        <DialogTitle sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          Add New Fine
          <IconButton onClick={handleAddDialogClose}>
            <CloseIcon />
          </IconButton>
        </DialogTitle>
        <DialogContent>
          <Stack spacing={2} sx={{ mt: 1 }}>
            <FormControl fullWidth>
              <InputLabel>Member</InputLabel>
              <Select
                name="patronId"
                value={fineForm.patronId}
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
              label="Amount"
              name="amount"
              type="number"
              value={fineForm.amount}
              onChange={handleFormChange}
              inputProps={{ min: 0, step: 0.01 }}
              required
            />
            <FormControl fullWidth>
              <InputLabel>Reason</InputLabel>
              <Select
                name="reason"
                value={fineForm.reason}
                onChange={handleSelectChange}
                label="Reason"
                required
              >
                <MenuItem value="overdue">Overdue</MenuItem>
                <MenuItem value="damage">Damage</MenuItem>
                <MenuItem value="lost">Lost</MenuItem>
                <MenuItem value="other">Other</MenuItem>
              </Select>
            </FormControl>
            <FormControl fullWidth>
              <InputLabel>Related Transaction (Optional)</InputLabel>
              <Select
                name="transactionId"
                value={fineForm.transactionId}
                onChange={handleSelectChange}
                label="Related Transaction (Optional)"
              >
                <MenuItem value="">None</MenuItem>
                {transactions.map((transaction) => (
                  <MenuItem key={transaction.transactionId} value={transaction.transactionId}>
                    #{transaction.transactionId} - {transaction.item.title}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
          </Stack>
          <Stack direction="row" spacing={2} sx={{ mt: 3, justifyContent: 'flex-end' }}>
            <Button onClick={handleAddDialogClose} variant="outlined">
              Cancel
            </Button>
            <Button onClick={handleAddFine} variant="contained" startIcon={<SaveIcon />}>
              Add Fine
            </Button>
          </Stack>
        </DialogContent>
      </Dialog>

      {/* Edit Fine Dialog */}
      <Dialog open={editDialogOpen} onClose={handleEditDialogClose} maxWidth="sm" fullWidth>
        <DialogTitle sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          Edit Fine
          <IconButton onClick={handleEditDialogClose}>
            <CloseIcon />
          </IconButton>
        </DialogTitle>
        <DialogContent>
          <Stack spacing={2} sx={{ mt: 1 }}>
            <FormControl fullWidth>
              <InputLabel>Member</InputLabel>
              <Select
                name="patronId"
                value={fineForm.patronId}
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
              label="Amount"
              name="amount"
              type="number"
              value={fineForm.amount}
              onChange={handleFormChange}
              inputProps={{ min: 0, step: 0.01 }}
              required
            />
            <FormControl fullWidth>
              <InputLabel>Reason</InputLabel>
              <Select
                name="reason"
                value={fineForm.reason}
                onChange={handleSelectChange}
                label="Reason"
                required
              >
                <MenuItem value="overdue">Overdue</MenuItem>
                <MenuItem value="damage">Damage</MenuItem>
                <MenuItem value="lost">Lost</MenuItem>
                <MenuItem value="other">Other</MenuItem>
              </Select>
            </FormControl>
            <FormControl fullWidth>
              <InputLabel>Related Transaction (Optional)</InputLabel>
              <Select
                name="transactionId"
                value={fineForm.transactionId}
                onChange={handleSelectChange}
                label="Related Transaction (Optional)"
              >
                <MenuItem value="">None</MenuItem>
                {transactions.map((transaction) => (
                  <MenuItem key={transaction.transactionId} value={transaction.transactionId}>
                    #{transaction.transactionId} - {transaction.item.title}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
          </Stack>
          <Stack direction="row" spacing={2} sx={{ mt: 3, justifyContent: 'flex-end' }}>
            <Button onClick={handleEditDialogClose} variant="outlined">
              Cancel
            </Button>
            <Button onClick={handleUpdateFine} variant="contained" startIcon={<SaveIcon />}>
              Update Fine
            </Button>
          </Stack>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <Dialog open={deleteDialogOpen} onClose={handleDeleteCancel} maxWidth="xs">
        <DialogTitle>Delete Fine</DialogTitle>
        <DialogContent>
          <DialogContentText>
            Are you sure you want to delete this fine? This action cannot be undone.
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