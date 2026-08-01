import React, { useState } from 'react';
import { useNavigate, Link as RouterLink } from 'react-router-dom';
import { 
  Box, 
  Paper, 
  Typography, 
  TextField, 
  Button, 
  Alert, 
  CircularProgress,
  MenuItem
} from '@mui/material';
import { useAuth } from '../context/AuthContext';

const Register = () => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [address, setAddress] = useState('');
  const [role, setRole] = useState('USER');
  const [validationErrors, setValidationErrors] = useState({});
  const [error, setError] = useState('');
  const [localLoading, setLocalLoading] = useState(false);

  const { register } = useAuth();
  const navigate = useNavigate();

  const validateForm = () => {
    const errors = {};

    if (name.length < 20 || name.length > 60) {
      errors.name = 'Name must be between 20 and 60 characters';
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      errors.email = 'Please enter a valid email address';
    }

    if (address.length === 0) {
      errors.address = 'Address is required';
    } else if (address.length > 400) {
      errors.address = 'Address must be 400 characters or less';
    }

    if (password.length < 8 || password.length > 16) {
      errors.password = 'Password must be between 8 and 16 characters';
    } else if (!/[A-Z]/.test(password)) {
      errors.password = 'Password must contain at least 1 uppercase letter';
    } else if (!/[^A-Za-z0-9]/.test(password)) {
      errors.password = 'Password must contain at least 1 special character';
    }

    setValidationErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validateForm()) return;

    setError('');
    setLocalLoading(true);

    try {
      const user = await register(name, email, password, address, role);
      // Redirection based on role
      if (user.role === 'ADMIN') {
        navigate('/admin');
      } else if (user.role === 'OWNER') {
        navigate('/owner');
      } else {
        navigate('/');
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Registration failed. Please check details.');
    } finally {
      setLocalLoading(false);
    }
  };

  return (
    <Box 
      sx={{ 
        display: 'flex', 
        justifyContent: 'center', 
        alignItems: 'center', 
        minHeight: '85vh',
        py: 4
      }}
    >
      <Paper 
        elevation={0}
        sx={{ 
          p: 5, 
          maxWidth: 480, 
          width: '100%',
          borderRadius: 4,
          border: '1px solid rgba(255, 255, 255, 0.08)',
          backgroundColor: 'background.paper',
          backgroundImage: 'radial-gradient(ellipse at 50% 0%, rgba(124, 77, 255, 0.08) 0%, rgba(0, 0, 0, 0) 70%)',
        }}
      >
        <Typography 
          variant="h4" 
          component="h1" 
          align="center" 
          gutterBottom 
          sx={{ fontWeight: 700, letterSpacing: '-0.5px' }}
        >
          Create Account
        </Typography>
        <Typography 
          variant="body2" 
          color="text.secondary" 
          align="center" 
          sx={{ mb: 4 }}
        >
          Sign up to get started with RateStore
        </Typography>

        {error && <Alert severity="error" sx={{ mb: 3, borderRadius: 2 }}>{error}</Alert>}

        <Box component="form" onSubmit={handleSubmit} noValidate>
          <TextField
            margin="normal"
            required
            fullWidth
            id="name"
            label="Full Name"
            name="name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            error={!!validationErrors.name}
            helperText={validationErrors.name || 'Must be 20-60 characters long'}
            disabled={localLoading}
            sx={{ mb: 1 }}
          />

          <TextField
            margin="normal"
            required
            fullWidth
            id="email"
            label="Email Address"
            name="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            error={!!validationErrors.email}
            helperText={validationErrors.email}
            disabled={localLoading}
            sx={{ mb: 1 }}
          />

          <TextField
            margin="normal"
            required
            fullWidth
            id="address"
            label="Address"
            name="address"
            multiline
            rows={2}
            value={address}
            onChange={(e) => setAddress(e.target.value)}
            error={!!validationErrors.address}
            helperText={validationErrors.address || `Characters: ${address.length}/400`}
            disabled={localLoading}
            sx={{ mb: 1 }}
          />

          <TextField
            margin="normal"
            required
            fullWidth
            name="password"
            label="Password"
            type="password"
            id="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            error={!!validationErrors.password}
            helperText={validationErrors.password || '8-16 chars, 1 uppercase, 1 special char'}
            disabled={localLoading}
            sx={{ mb: 2 }}
          />

          <TextField
            select
            fullWidth
            label="Account Role"
            value={role}
            onChange={(e) => setRole(e.target.value)}
            disabled={localLoading}
            sx={{ mb: 3 }}
          >
            <MenuItem value="USER">User (Standard Consumer)</MenuItem>
            <MenuItem value="OWNER">Store Owner</MenuItem>
            <MenuItem value="ADMIN">System Administrator</MenuItem>
          </TextField>

          <Button
            type="submit"
            fullWidth
            variant="contained"
            color="primary"
            disabled={localLoading}
            sx={{ 
              py: 1.5, 
              borderRadius: 2, 
              fontSize: '1rem',
              fontWeight: 600,
              boxShadow: '0 4px 14px rgba(124, 77, 255, 0.3)'
            }}
          >
            {localLoading ? <CircularProgress size={24} color="inherit" /> : 'Register'}
          </Button>

          <Box sx={{ mt: 3, textAlign: 'center' }}>
            <Typography variant="body2" color="text.secondary">
              Already have an account?{' '}
              <Button 
                component={RouterLink} 
                to="/login" 
                sx={{ p: 0, minWidth: 'auto', verticalAlign: 'baseline', fontWeight: 600 }}
              >
                Sign In
              </Button>
            </Typography>
          </Box>
        </Box>
      </Paper>
    </Box>
  );
};

export default Register;
