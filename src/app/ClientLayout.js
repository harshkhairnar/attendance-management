"use client";
import * as React from 'react';
import { CssBaseline, ThemeProvider, createTheme, Container, Typography } from '@mui/material';

const theme = createTheme({
  palette: {
    primary: { main: '#1976d2' },
    background: { default: '#f4f6fa' },
  },
});

export default function ClientLayout({ children }) {
  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <Container maxWidth="md" sx={{ py: 4 }}>
        <Typography variant="h3" align="center" gutterBottom>
          Attendance Management System
        </Typography>
        <nav style={{ display: 'flex', justifyContent: 'center', gap: 16, marginBottom: 32 }}>
          <a href="/students" style={{ textDecoration: 'none', color: '#1976d2', fontWeight: 500 }}>Students</a>
          <a href="/attendance" style={{ textDecoration: 'none', color: '#1976d2', fontWeight: 500 }}>Attendance</a>
          <a href="/charges" style={{ textDecoration: 'none', color: '#1976d2', fontWeight: 500 }}>Charges</a>
        </nav>
        {children}
      </Container>
    </ThemeProvider>
  );
}
