import React from 'react';
import { Outlet, useNavigate, Link as RouterLink } from 'react-router-dom';
import { 
  AppBar, 
  Toolbar, 
  Typography, 
  Button, 
  Container, 
  Box, 
  CssBaseline, 
  ThemeProvider, 
  createTheme 
} from '@mui/material';
import { useAuth } from '../context/AuthContext';

// Define a premium modern dark theme
const darkTheme = createTheme({
  palette: {
    mode: 'dark',
    primary: {
      main: '#7c4dff', // Deep Purple Accent
    },
    background: {
      default: '#0a0b0d',
      paper: '#121318',
    },
    text: {
      primary: '#f3f4f6',
      secondary: '#9ca3af',
    },
  },
  typography: {
    fontFamily: '"Outfit", "Roboto", "Helvetica", "Arial", sans-serif',
    button: {
      textTransform: 'none',
      fontWeight: 500,
    },
  },
  components: {
    MuiAppBar: {
      styleOverrides: {
        root: {
          backgroundImage: 'none',
          backgroundColor: 'rgba(18, 19, 24, 0.8)',
          backdropFilter: 'blur(10px)',
          borderBottom: '1px solid rgba(255, 255, 255, 0.08)',
        },
      },
    },
  },
});

const Layout = () => {
  const { user, logout, isAuthenticated } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <ThemeProvider theme={darkTheme}>
      <CssBaseline />
      <Box sx={{ display: 'flex', flexDirection: 'column', minHeight: '100vh' }}>
        <AppBar position="sticky" elevation={0}>
          <Toolbar>
            <Typography 
              variant="h6" 
              component={RouterLink} 
              to="/" 
              sx={{ 
                flexGrow: 1, 
                textDecoration: 'none', 
                color: 'inherit',
                fontWeight: 700,
                letterSpacing: '-0.5px' 
              }}
            >
              RateStore
            </Typography>

            <Box sx={{ display: 'flex', gap: 2, alignItems: 'center' }}>
              {isAuthenticated ? (
                <>
                  <Typography variant="body2" sx={{ color: 'text.secondary' }}>
                    Welcome, <strong>{user?.name}</strong> ({user?.role})
                  </Typography>
                  <Button color="inherit" component={RouterLink} to="/stores">
                    Stores
                  </Button>
                  {user?.role === 'OWNER' && (
                    <Button color="inherit" component={RouterLink} to="/owner">
                      Owner Dashboard
                    </Button>
                  )}
                  {user?.role === 'ADMIN' && (
                    <Button color="inherit" component={RouterLink} to="/admin">
                      Admin Panel
                    </Button>
                  )}
                  <Button 
                    variant="outlined" 
                    color="primary" 
                    onClick={handleLogout}
                    sx={{ borderRadius: '8px' }}
                  >
                    Logout
                  </Button>
                </>
              ) : (
                <>
                  <Button color="inherit" component={RouterLink} to="/login">
                    Login
                  </Button>
                  <Button 
                    variant="contained" 
                    color="primary" 
                    component={RouterLink} 
                    to="/register"
                    sx={{ borderRadius: '8px' }}
                  >
                    Register
                  </Button>
                </>
              )}
            </Box>
          </Toolbar>
        </AppBar>

        <Box component="main" sx={{ flexGrow: 1, py: 4 }}>
          <Container maxWidth="lg">
            <Outlet />
          </Container>
        </Box>
      </Box>
    </ThemeProvider>
  );
};

export default Layout;
