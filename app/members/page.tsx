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

interface Patron {
  patronId: number;
  patronEmail: string;
  patronFirstName: string;
  patronLastName: string;
  isStudent: boolean;
  isFaculty: boolean;
  isActive: boolean;
  patronCreatedAt: string;
  studentProfile?: {
    studentId: number;
    studentDepartment?: string;
    studentSemester?: number;
    studentRollNo?: number;
    studentEnrollmentNumber?: number;
    studentYear?: number;
  };
  facultyProfile?: {
    facultyId: number;
    facultyDepartment?: string;
    facultyDesignation?: string;
  };
  borrowedItems?: any[];
  reservations?: any[];
  fines?: any[];
}

export default function MembersPage() {
  const [patrons, setPatrons] = useState<Patron[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  
  // Dialog states
  const [addDialogOpen, setAddDialogOpen] = useState(false);
  const [editDialogOpen, setEditDialogOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [selectedPatron, setSelectedPatron] = useState<Patron | null>(null);
  const [deletePatronId, setDeletePatronId] = useState<number | null>(null);
  
  // Form states
  const [patronForm, setPatronForm] = useState({
    patronEmail: '',
    patronPassword: '',
    patronFirstName: '',
    patronLastName: '',
    isStudent: false,
    isFaculty: false,
    isActive: true,
    studentProfile: {
      studentDepartment: '',
      studentSemester: '',
      studentRollNo: '',
      studentEnrollmentNumber: '',
      studentYear: '',
    },
    facultyProfile: {
      facultyDepartment: '',
      facultyDesignation: '',
    },
  });

  // Snackbar states
  const [snackbar, setSnackbar] = useState({
    open: false,
    message: '',
    severity: 'success' as 'success' | 'error' | 'info' | 'warning'
  });

  // Define columns inside component to access handleEdit and handleDelete functions
  const columns: GridColDef[] = [
    { field: 'patronId', headerName: 'ID', width: 70 },
    { 
      field: 'name', 
      headerName: 'Name', 
      flex: 1, 
      minWidth: 150,
      renderCell: (params) => `${params.row.patronFirstName} ${params.row.patronLastName}`
    },
    { field: 'patronEmail', headerName: 'Email', flex: 1, minWidth: 200 },
    { 
      field: 'type', 
      headerName: 'Type', 
      width: 120,
      renderCell: (params) => {
        if (params.row.isStudent) return 'Student';
        if (params.row.isFaculty) return 'Faculty';
        return 'General';
      }
    },
    { 
      field: 'department', 
      headerName: 'Department', 
      width: 150,
      renderCell: (params) => {
        if (params.row.studentProfile?.studentDepartment) {
          return params.row.studentProfile.studentDepartment;
        }
        if (params.row.facultyProfile?.facultyDepartment) {
          return params.row.facultyProfile.facultyDepartment;
        }
        return '-';
      }
    },
    { 
      field: 'isActive', 
      headerName: 'Status', 
      width: 100,
      renderCell: (params) => (
        <Chip 
          label={params.value ? 'Active' : 'Inactive'}
          color={params.value ? 'success' : 'default'}
          size="small"
        />
      )
    },
    { 
      field: 'borrowedItems', 
      headerName: 'Borrowed', 
      width: 100,
      renderCell: (params) => params.value?.length || 0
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
            onClick={() => handleDelete(params.row.patronId)}
          >
            <DeleteIcon />
          </IconButton>
        </Stack>
      ),
    },
  ];

  // Fetch patrons on component mount
  useEffect(() => {
    fetchPatrons();
  }, []);

  const fetchPatrons = async () => {
    try {
      setLoading(true);
      const response = await fetch('/api/patrons');
      if (!response.ok) throw new Error('Failed to fetch patrons');
      const data = await response.json();
      setPatrons(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch patrons');
    } finally {
      setLoading(false);
    }
  };

  const handleAddDialogOpen = () => {
    setPatronForm({
      patronEmail: '',
      patronPassword: '',
      patronFirstName: '',
      patronLastName: '',
      isStudent: false,
      isFaculty: false,
      isActive: true,
      studentProfile: {
        studentDepartment: '',
        studentSemester: '',
        studentRollNo: '',
        studentEnrollmentNumber: '',
        studentYear: '',
      },
      facultyProfile: {
        facultyDepartment: '',
        facultyDesignation: '',
      },
    });
    setAddDialogOpen(true);
  };

  const handleAddDialogClose = () => {
    setAddDialogOpen(false);
  };

  const handleEdit = (patron: Patron) => {
    setSelectedPatron(patron);
    setPatronForm({
      patronEmail: patron.patronEmail,
      patronPassword: '',
      patronFirstName: patron.patronFirstName,
      patronLastName: patron.patronLastName,
      isStudent: patron.isStudent,
      isFaculty: patron.isFaculty,
      isActive: patron.isActive,
      studentProfile: {
        studentDepartment: patron.studentProfile?.studentDepartment || '',
        studentSemester: patron.studentProfile?.studentSemester?.toString() || '',
        studentRollNo: patron.studentProfile?.studentRollNo?.toString() || '',
        studentEnrollmentNumber: patron.studentProfile?.studentEnrollmentNumber?.toString() || '',
        studentYear: patron.studentProfile?.studentYear?.toString() || '',
      },
      facultyProfile: {
        facultyDepartment: patron.facultyProfile?.facultyDepartment || '',
        facultyDesignation: patron.facultyProfile?.facultyDesignation || '',
      },
    });
    setEditDialogOpen(true);
  };

  const handleEditDialogClose = () => {
    setEditDialogOpen(false);
    setSelectedPatron(null);
  };

  const handleDelete = (patronId: number) => {
    setDeletePatronId(patronId);
    setDeleteDialogOpen(true);
  };

  const handleDeleteConfirm = async () => {
    if (deletePatronId === null) return;

    try {
      const response = await fetch(`/api/patrons/${deletePatronId}`, {
        method: 'DELETE',
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to delete patron');
      }

      setPatrons(prev => prev.filter(patron => patron.patronId !== deletePatronId));
      setSnackbar({
        open: true,
        message: 'Patron deleted successfully',
        severity: 'success'
      });
    } catch (err) {
      setSnackbar({
        open: true,
        message: err instanceof Error ? err.message : 'Failed to delete patron',
        severity: 'error'
      });
    } finally {
      setDeleteDialogOpen(false);
      setDeletePatronId(null);
    }
  };

  const handleDeleteCancel = () => {
    setDeleteDialogOpen(false);
    setDeletePatronId(null);
  };

  const handleFormChange = (e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value, type } = e.target;
    setPatronForm(prev => ({ 
      ...prev, 
      [name]: type === 'checkbox' ? (e.target as HTMLInputElement).checked : value 
    }));
  };

  const handleSelectChange = (e: any) => {
    const { name, value } = e.target;
    setPatronForm(prev => ({ ...prev, [name]: value }));
  };

  const handleAddPatron = async () => {
    try {
      const response = await fetch('/api/patrons', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          ...patronForm,
          studentProfile: patronForm.isStudent ? {
            studentDepartment: patronForm.studentProfile.studentDepartment || null,
            studentSemester: patronForm.studentProfile.studentSemester ? parseInt(patronForm.studentProfile.studentSemester) : null,
            studentRollNo: patronForm.studentProfile.studentRollNo ? parseInt(patronForm.studentProfile.studentRollNo) : null,
            studentEnrollmentNumber: patronForm.studentProfile.studentEnrollmentNumber ? parseInt(patronForm.studentProfile.studentEnrollmentNumber) : null,
            studentYear: patronForm.studentProfile.studentYear ? parseInt(patronForm.studentProfile.studentYear) : null,
          } : undefined,
          facultyProfile: patronForm.isFaculty ? {
            facultyDepartment: patronForm.facultyProfile.facultyDepartment || null,
            facultyDesignation: patronForm.facultyProfile.facultyDesignation || null,
          } : undefined,
        }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to create patron');
      }

      const newPatron = await response.json();
      setPatrons(prev => [...prev, newPatron]);
      setSnackbar({
        open: true,
        message: 'Patron added successfully',
        severity: 'success'
      });
      handleAddDialogClose();
    } catch (err) {
      setSnackbar({
        open: true,
        message: err instanceof Error ? err.message : 'Failed to add patron',
        severity: 'error'
      });
    }
  };

  const handleUpdatePatron = async () => {
    if (!selectedPatron) return;

    try {
      const response = await fetch(`/api/patrons/${selectedPatron.patronId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          ...patronForm,
          studentProfile: patronForm.isStudent ? {
            studentDepartment: patronForm.studentProfile.studentDepartment || null,
            studentSemester: patronForm.studentProfile.studentSemester ? parseInt(patronForm.studentProfile.studentSemester) : null,
            studentRollNo: patronForm.studentProfile.studentRollNo ? parseInt(patronForm.studentProfile.studentRollNo) : null,
            studentEnrollmentNumber: patronForm.studentProfile.studentEnrollmentNumber ? parseInt(patronForm.studentProfile.studentEnrollmentNumber) : null,
            studentYear: patronForm.studentProfile.studentYear ? parseInt(patronForm.studentProfile.studentYear) : null,
          } : undefined,
          facultyProfile: patronForm.isFaculty ? {
            facultyDepartment: patronForm.facultyProfile.facultyDepartment || null,
            facultyDesignation: patronForm.facultyProfile.facultyDesignation || null,
          } : undefined,
        }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to update patron');
      }

      const updatedPatron = await response.json();
      setPatrons(prev => prev.map(patron => 
        patron.patronId === selectedPatron.patronId ? updatedPatron : patron
      ));
      setSnackbar({
        open: true,
        message: 'Patron updated successfully',
        severity: 'success'
      });
      handleEditDialogClose();
    } catch (err) {
      setSnackbar({
        open: true,
        message: err instanceof Error ? err.message : 'Failed to update patron',
        severity: 'error'
      });
    }
  };

  const handleSnackbarClose = () => {
    setSnackbar(prev => ({ ...prev, open: false }));
  };

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '50vh' }}>
        <Typography>Loading members...</Typography>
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
          Members Management
        </Typography>
        <Button 
          variant="contained" 
          color="primary" 
          startIcon={<AddIcon />}
          onClick={handleAddDialogOpen}
        >
          Add Member
        </Button>
      </Stack>

      <Box sx={{ height: 600, width: '100%', background: 'rgba(255,255,255,0.95)', borderRadius: 3, boxShadow: 3 }}>
        <DataGrid
          rows={patrons}
          columns={columns}
          initialState={{
            pagination: {
              paginationModel: { page: 0, pageSize: 10 },
            },
          }}
          pageSizeOptions={[10, 25, 50]}
          disableRowSelectionOnClick
          getRowId={(row) => row.patronId}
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

      {/* Add Patron Dialog */}
      <Dialog open={addDialogOpen} onClose={handleAddDialogClose} maxWidth="md" fullWidth>
        <DialogTitle sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          Add New Member
          <IconButton onClick={handleAddDialogClose}>
            <CloseIcon />
          </IconButton>
        </DialogTitle>
        <DialogContent>
          <Stack spacing={2} sx={{ mt: 1 }}>
            <Stack direction="row" spacing={2}>
              <TextField
                fullWidth
                label="First Name"
                name="patronFirstName"
                value={patronForm.patronFirstName}
                onChange={handleFormChange}
                required
              />
              <TextField
                fullWidth
                label="Last Name"
                name="patronLastName"
                value={patronForm.patronLastName}
                onChange={handleFormChange}
                required
              />
            </Stack>
            <TextField
              fullWidth
              label="Email"
              name="patronEmail"
              type="email"
              value={patronForm.patronEmail}
              onChange={handleFormChange}
              required
            />
            <TextField
              fullWidth
              label="Password"
              name="patronPassword"
              type="password"
              value={patronForm.patronPassword}
              onChange={handleFormChange}
              required
            />
            <Stack direction="row" spacing={2}>
              <FormControl fullWidth>
                <InputLabel>Member Type</InputLabel>
                <Select
                  name="isStudent"
                  value={patronForm.isStudent ? 'student' : patronForm.isFaculty ? 'faculty' : 'general'}
                  onChange={(e) => {
                    const value = e.target.value;
                    setPatronForm(prev => ({
                      ...prev,
                      isStudent: value === 'student',
                      isFaculty: value === 'faculty',
                    }));
                  }}
                  label="Member Type"
                >
                  <MenuItem value="general">General</MenuItem>
                  <MenuItem value="student">Student</MenuItem>
                  <MenuItem value="faculty">Faculty</MenuItem>
                </Select>
              </FormControl>
            </Stack>
            
            {patronForm.isStudent && (
              <Stack spacing={2} sx={{ pl: 2, borderLeft: '2px solid #e0e0e0' }}>
                <Typography variant="h6">Student Information</Typography>
                <Stack direction="row" spacing={2}>
                  <TextField
                    fullWidth
                    label="Department"
                    name="studentDepartment"
                    value={patronForm.studentProfile.studentDepartment}
                    onChange={(e) => setPatronForm(prev => ({
                      ...prev,
                      studentProfile: { ...prev.studentProfile, studentDepartment: e.target.value }
                    }))}
                  />
                  <TextField
                    fullWidth
                    label="Semester"
                    name="studentSemester"
                    type="number"
                    value={patronForm.studentProfile.studentSemester}
                    onChange={(e) => setPatronForm(prev => ({
                      ...prev,
                      studentProfile: { ...prev.studentProfile, studentSemester: e.target.value }
                    }))}
                  />
                </Stack>
                <Stack direction="row" spacing={2}>
                  <TextField
                    fullWidth
                    label="Roll Number"
                    name="studentRollNo"
                    type="number"
                    value={patronForm.studentProfile.studentRollNo}
                    onChange={(e) => setPatronForm(prev => ({
                      ...prev,
                      studentProfile: { ...prev.studentProfile, studentRollNo: e.target.value }
                    }))}
                  />
                  <TextField
                    fullWidth
                    label="Enrollment Number"
                    name="studentEnrollmentNumber"
                    type="number"
                    value={patronForm.studentProfile.studentEnrollmentNumber}
                    onChange={(e) => setPatronForm(prev => ({
                      ...prev,
                      studentProfile: { ...prev.studentProfile, studentEnrollmentNumber: e.target.value }
                    }))}
                  />
                </Stack>
                <TextField
                  fullWidth
                  label="Year"
                  name="studentYear"
                  type="number"
                  value={patronForm.studentProfile.studentYear}
                  onChange={(e) => setPatronForm(prev => ({
                    ...prev,
                    studentProfile: { ...prev.studentProfile, studentYear: e.target.value }
                  }))}
                />
              </Stack>
            )}

            {patronForm.isFaculty && (
              <Stack spacing={2} sx={{ pl: 2, borderLeft: '2px solid #e0e0e0' }}>
                <Typography variant="h6">Faculty Information</Typography>
                <Stack direction="row" spacing={2}>
                  <TextField
                    fullWidth
                    label="Department"
                    name="facultyDepartment"
                    value={patronForm.facultyProfile.facultyDepartment}
                    onChange={(e) => setPatronForm(prev => ({
                      ...prev,
                      facultyProfile: { ...prev.facultyProfile, facultyDepartment: e.target.value }
                    }))}
                  />
                  <TextField
                    fullWidth
                    label="Designation"
                    name="facultyDesignation"
                    value={patronForm.facultyProfile.facultyDesignation}
                    onChange={(e) => setPatronForm(prev => ({
                      ...prev,
                      facultyProfile: { ...prev.facultyProfile, facultyDesignation: e.target.value }
                    }))}
                  />
                </Stack>
              </Stack>
            )}
          </Stack>
          <Stack direction="row" spacing={2} sx={{ mt: 3, justifyContent: 'flex-end' }}>
            <Button onClick={handleAddDialogClose} variant="outlined">
              Cancel
            </Button>
            <Button onClick={handleAddPatron} variant="contained" startIcon={<SaveIcon />}>
              Add Member
            </Button>
          </Stack>
        </DialogContent>
      </Dialog>

      {/* Edit Patron Dialog */}
      <Dialog open={editDialogOpen} onClose={handleEditDialogClose} maxWidth="md" fullWidth>
        <DialogTitle sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          Edit Member
          <IconButton onClick={handleEditDialogClose}>
            <CloseIcon />
          </IconButton>
        </DialogTitle>
        <DialogContent>
          <Stack spacing={2} sx={{ mt: 1 }}>
            <Stack direction="row" spacing={2}>
              <TextField
                fullWidth
                label="First Name"
                name="patronFirstName"
                value={patronForm.patronFirstName}
                onChange={handleFormChange}
                required
              />
              <TextField
                fullWidth
                label="Last Name"
                name="patronLastName"
                value={patronForm.patronLastName}
                onChange={handleFormChange}
                required
              />
            </Stack>
            <TextField
              fullWidth
              label="Email"
              name="patronEmail"
              type="email"
              value={patronForm.patronEmail}
              onChange={handleFormChange}
              required
            />
            <TextField
              fullWidth
              label="Password (leave blank to keep current)"
              name="patronPassword"
              type="password"
              value={patronForm.patronPassword}
              onChange={handleFormChange}
            />
            <Stack direction="row" spacing={2}>
              <FormControl fullWidth>
                <InputLabel>Member Type</InputLabel>
                <Select
                  name="isStudent"
                  value={patronForm.isStudent ? 'student' : patronForm.isFaculty ? 'faculty' : 'general'}
                  onChange={(e) => {
                    const value = e.target.value;
                    setPatronForm(prev => ({
                      ...prev,
                      isStudent: value === 'student',
                      isFaculty: value === 'faculty',
                    }));
                  }}
                  label="Member Type"
                >
                  <MenuItem value="general">General</MenuItem>
                  <MenuItem value="student">Student</MenuItem>
                  <MenuItem value="faculty">Faculty</MenuItem>
                </Select>
              </FormControl>
            </Stack>
            
            {patronForm.isStudent && (
              <Stack spacing={2} sx={{ pl: 2, borderLeft: '2px solid #e0e0e0' }}>
                <Typography variant="h6">Student Information</Typography>
                <Stack direction="row" spacing={2}>
                  <TextField
                    fullWidth
                    label="Department"
                    name="studentDepartment"
                    value={patronForm.studentProfile.studentDepartment}
                    onChange={(e) => setPatronForm(prev => ({
                      ...prev,
                      studentProfile: { ...prev.studentProfile, studentDepartment: e.target.value }
                    }))}
                  />
                  <TextField
                    fullWidth
                    label="Semester"
                    name="studentSemester"
                    type="number"
                    value={patronForm.studentProfile.studentSemester}
                    onChange={(e) => setPatronForm(prev => ({
                      ...prev,
                      studentProfile: { ...prev.studentProfile, studentSemester: e.target.value }
                    }))}
                  />
                </Stack>
                <Stack direction="row" spacing={2}>
                  <TextField
                    fullWidth
                    label="Roll Number"
                    name="studentRollNo"
                    type="number"
                    value={patronForm.studentProfile.studentRollNo}
                    onChange={(e) => setPatronForm(prev => ({
                      ...prev,
                      studentProfile: { ...prev.studentProfile, studentRollNo: e.target.value }
                    }))}
                  />
                  <TextField
                    fullWidth
                    label="Enrollment Number"
                    name="studentEnrollmentNumber"
                    type="number"
                    value={patronForm.studentProfile.studentEnrollmentNumber}
                    onChange={(e) => setPatronForm(prev => ({
                      ...prev,
                      studentProfile: { ...prev.studentProfile, studentEnrollmentNumber: e.target.value }
                    }))}
                  />
                </Stack>
                <TextField
                  fullWidth
                  label="Year"
                  name="studentYear"
                  type="number"
                  value={patronForm.studentProfile.studentYear}
                  onChange={(e) => setPatronForm(prev => ({
                    ...prev,
                    studentProfile: { ...prev.studentProfile, studentYear: e.target.value }
                  }))}
                />
              </Stack>
            )}

            {patronForm.isFaculty && (
              <Stack spacing={2} sx={{ pl: 2, borderLeft: '2px solid #e0e0e0' }}>
                <Typography variant="h6">Faculty Information</Typography>
                <Stack direction="row" spacing={2}>
                  <TextField
                    fullWidth
                    label="Department"
                    name="facultyDepartment"
                    value={patronForm.facultyProfile.facultyDepartment}
                    onChange={(e) => setPatronForm(prev => ({
                      ...prev,
                      facultyProfile: { ...prev.facultyProfile, facultyDepartment: e.target.value }
                    }))}
                  />
                  <TextField
                    fullWidth
                    label="Designation"
                    name="facultyDesignation"
                    value={patronForm.facultyProfile.facultyDesignation}
                    onChange={(e) => setPatronForm(prev => ({
                      ...prev,
                      facultyProfile: { ...prev.facultyProfile, facultyDesignation: e.target.value }
                    }))}
                  />
                </Stack>
              </Stack>
            )}
          </Stack>
          <Stack direction="row" spacing={2} sx={{ mt: 3, justifyContent: 'flex-end' }}>
            <Button onClick={handleEditDialogClose} variant="outlined">
              Cancel
            </Button>
            <Button onClick={handleUpdatePatron} variant="contained" startIcon={<SaveIcon />}>
              Update Member
            </Button>
          </Stack>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <Dialog open={deleteDialogOpen} onClose={handleDeleteCancel} maxWidth="xs">
        <DialogTitle>Delete Member</DialogTitle>
        <DialogContent>
          <DialogContentText>
            Are you sure you want to delete this member? This action cannot be undone.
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