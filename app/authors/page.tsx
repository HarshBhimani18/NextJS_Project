"use client";
import { DataGrid, GridColDef } from '@mui/x-data-grid';
import { Box, Button, Typography, Stack, Paper, TextField, Snackbar, Alert } from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import { useEffect, useMemo, useState } from 'react';

interface AuthorRow {
  id: string; // author name as id
  author: string;
  bookCount: number;
}

export default function AuthorsPage() {
  const [authors, setAuthors] = useState<AuthorRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' as 'success' | 'error' | 'info' | 'warning' });

  const columns: GridColDef[] = useMemo(() => ([
    { field: 'author', headerName: 'Author', flex: 1, minWidth: 220 },
    { field: 'bookCount', headerName: 'Books', width: 110 },
  ]), []);

  useEffect(() => {
    const fetchAuthors = async () => {
      try {
        setLoading(true);
        const url = search ? `/api/authors?search=${encodeURIComponent(search)}` : '/api/authors';
        const res = await fetch(url);
        if (!res.ok) {
          const err = await res.json();
          throw new Error(err.error || 'Failed to fetch authors');
        }
        const data = await res.json();
        const rows: AuthorRow[] = data.map((a: any) => ({ id: a.author, author: a.author, bookCount: a.bookCount }));
        setAuthors(rows);
      } catch (e) {
        setSnackbar({ open: true, message: e instanceof Error ? e.message : 'Failed to fetch authors', severity: 'error' });
      } finally {
        setLoading(false);
      }
    };
    fetchAuthors();
  }, [search]);

  return (
    <Box sx={{ maxWidth: 1100, mx: 'auto', mt: 4 }}>
      <Stack direction="row" justifyContent="space-between" alignItems="center" mb={3}>
        <Typography variant="h4" fontWeight={700} color="primary.main">
          Authors
        </Typography>
        <TextField size="small" placeholder="Search author" value={search} onChange={(e) => setSearch(e.target.value)} />
      </Stack>
      <Paper elevation={3} sx={{ borderRadius: 3, p: 2 }}>
        <DataGrid
          rows={authors}
          columns={columns}
          loading={loading}
          pageSizeOptions={[10, 25, 50]}
          initialState={{ pagination: { paginationModel: { page: 0, pageSize: 10 } } }}
          disableRowSelectionOnClick
          autoHeight
          sx={{
            background: 'white',
            borderRadius: 2,
            '& .MuiDataGrid-row:hover': {
              background: 'rgba(25, 118, 210, 0.08)',
              transition: 'background 0.3s',
            },
            '& .MuiDataGrid-columnHeaders': {
              background: 'rgba(25, 118, 210, 0.07)',
              fontWeight: 700,
              fontSize: 16,
            },
            '& .MuiDataGrid-cell': {
              fontSize: 15,
            },
            '& .MuiDataGrid-cell:focus': {
              outline: 'none',
            },
          }}
        />
      </Paper>
      <Snackbar open={snackbar.open} autoHideDuration={5000} onClose={() => setSnackbar((s) => ({ ...s, open: false }))} anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}>
        <Alert severity={snackbar.severity} onClose={() => setSnackbar((s) => ({ ...s, open: false }))}>{snackbar.message}</Alert>
      </Snackbar>
    </Box>
  );
}