"use client";
import { Box, Toolbar } from '@mui/material';
import Navbar from './Navbar';
import ClientThemeProvider from './ClientThemeProvider';
import HeaderSearchBar from './components/HeaderSearchBar';
import React from 'react';
import { useRouter } from 'next/navigation';

export default function AppLayout({ children }: React.PropsWithChildren<{}>) {
  const router = useRouter();

  // Handle global search
  const handleGlobalSearch = (query: string) => {
    if (query.trim()) {
      router.push(`/books?search=${encodeURIComponent(query)}`);
    }
  };

  return (
    <ClientThemeProvider>
      <Navbar />
      <Box 
        component="main" 
        sx={{ 
          flexGrow: 1, 
          pt: 8, 
          px: 3, 
          pb: 3,
          minHeight: '100vh',
          background: 'linear-gradient(180deg, #fafbfc 0%, #f7fafc 100%)',
        }}
      >
        {children}
      </Box>
    </ClientThemeProvider>
  );
} 