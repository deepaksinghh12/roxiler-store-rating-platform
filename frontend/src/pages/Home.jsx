import React from 'react';
import { Typography, Box, Button } from '@mui/material';
import { Link as RouterLink } from 'react-router-dom';

const Home = () => {
  return (
    <Box sx={{ textAlign: 'center', mt: 8 }}>
      <Typography variant="h2" component="h1" gutterBottom sx={{ fontWeight: 700 }}>
        Welcome to RateStore
      </Typography>
      <Typography variant="h5" sx={{ color: 'text.secondary', mb: 4 }}>
        A premium full-stack application to rate and review stores.
      </Typography>
      <Button 
        variant="contained" 
        size="large" 
        component={RouterLink} 
        to="/stores" 
        sx={{ px: 4, py: 1.5, borderRadius: '8px', fontSize: '1.1rem' }}
      >
        Explore Stores
      </Button>
    </Box>
  );
};

export default Home;
