"use client";
import { AppBar, Toolbar, Typography, Box, Button, useMediaQuery, Menu, MenuItem, IconButton } from '@mui/material';
import LibraryBooksIcon from '@mui/icons-material/LibraryBooks';
import PeopleIcon from '@mui/icons-material/People';
import AssignmentIcon from '@mui/icons-material/Assignment';
import MonetizationOnIcon from '@mui/icons-material/MonetizationOn';
import HomeIcon from '@mui/icons-material/Home';
import MenuIcon from '@mui/icons-material/Menu';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useState } from 'react';
import { useTheme } from '@mui/material/styles';

const navItems = [
  { text: "Dashboard", icon: <HomeIcon />, href: "/" },
  { text: "Books", icon: <LibraryBooksIcon />, href: "/books" },
  { text: "Authors", icon: <PeopleIcon />, href: "/authors" },
  { text: "Members", icon: <PeopleIcon />, href: "/members" },
  { text: "Transactions", icon: <AssignmentIcon />, href: "/transactions" },
  { text: "Fines", icon: <MonetizationOnIcon />, href: "/fines" },
];

export default function Navbar() {
  const pathname = usePathname();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));
  const [mobileMenuAnchor, setMobileMenuAnchor] = useState<null | HTMLElement>(null);

  const handleMobileMenuOpen = (event: React.MouseEvent<HTMLElement>) => {
    setMobileMenuAnchor(event.currentTarget);
  };

  const handleMobileMenuClose = () => {
    setMobileMenuAnchor(null);
  };

  return (
    <AppBar 
      position="fixed" 
      sx={{ 
        backgroundColor: '#ffffff',
        background: 'linear-gradient(135deg, #ffffff 0%, #f7fafc 100%)',
        boxShadow: '0 1px 3px 0 rgba(0, 0, 0, 0.1), 0 1px 2px 0 rgba(0, 0, 0, 0.06)',
        borderBottom: '1px solid #e2e8f0',
        zIndex: 1200,
        backdropFilter: 'blur(10px)',
      }}
    >
      <Toolbar sx={{ 
        minHeight: '64px',
        px: { xs: 2, sm: 3 },
        justifyContent: 'space-between'
      }}>
        {/* Logo/Brand */}
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <LibraryBooksIcon sx={{ color: '#3182ce', fontSize: 28 }} />
          <Typography 
            variant="h6" 
            sx={{ 
              fontWeight: 700, 
              color: '#1a202c',
              fontSize: { xs: '1.1rem', sm: '1.25rem' }
            }}
          >
            Library Management
          </Typography>
        </Box>

        {/* Desktop Navigation */}
        {!isMobile && (
          <Box sx={{ display: 'flex', gap: 1 }}>
            {navItems.map((item) => {
              const isActive = pathname === item.href;
              return (
                <Button
                  key={item.text}
                  component={Link}
                  href={item.href}
                  startIcon={item.icon}
                  sx={{
                    color: isActive ? '#3182ce' : '#4a5568',
                    backgroundColor: isActive ? 'rgba(49, 130, 206, 0.1)' : 'transparent',
                    fontWeight: isActive ? 600 : 500,
                    px: 2,
                    py: 1,
                    borderRadius: 2,
                    textTransform: 'none',
                    fontSize: '0.9rem',
                    border: isActive ? '1px solid rgba(49, 130, 206, 0.2)' : '1px solid transparent',
                    '&:hover': {
                      backgroundColor: 'rgba(49, 130, 206, 0.08)',
                      color: '#3182ce',
                      border: '1px solid rgba(49, 130, 206, 0.3)',
                      transform: 'translateY(-1px)',
                    },
                    transition: 'all 0.2s ease-in-out',
                  }}
                >
                  {item.text}
                </Button>
              );
            })}
          </Box>
        )}

        {/* Mobile Menu Button */}
        {isMobile && (
          <IconButton
            onClick={handleMobileMenuOpen}
            sx={{ 
              color: '#4a5568',
              '&:hover': { 
                backgroundColor: 'rgba(49, 130, 206, 0.08)',
                color: '#3182ce'
              }
            }}
          >
            <MenuIcon />
          </IconButton>
        )}
      </Toolbar>

      {/* Mobile Menu */}
      <Menu
        anchorEl={mobileMenuAnchor}
        open={Boolean(mobileMenuAnchor)}
        onClose={handleMobileMenuClose}
        sx={{
          '& .MuiPaper-root': {
            mt: 1,
            minWidth: 200,
            backgroundColor: '#ffffff',
            background: 'linear-gradient(135deg, #ffffff 0%, #f7fafc 100%)',
            boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06)',
            borderRadius: 2,
            border: '1px solid #e2e8f0',
          }
        }}
      >
        {navItems.map((item) => {
          const isActive = pathname === item.href;
          return (
            <MenuItem
              key={item.text}
              component={Link}
              href={item.href}
              onClick={handleMobileMenuClose}
              sx={{
                color: isActive ? '#3182ce' : '#4a5568',
                backgroundColor: isActive ? 'rgba(49, 130, 206, 0.1)' : 'transparent',
                fontWeight: isActive ? 600 : 500,
                py: 1.5,
                px: 2,
                borderLeft: isActive ? '3px solid #3182ce' : '3px solid transparent',
                '&:hover': {
                  backgroundColor: 'rgba(49, 130, 206, 0.08)',
                  color: '#3182ce',
                },
              }}
            >
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                {item.icon}
                {item.text}
              </Box>
            </MenuItem>
          );
        })}
      </Menu>
    </AppBar>
  );
}
