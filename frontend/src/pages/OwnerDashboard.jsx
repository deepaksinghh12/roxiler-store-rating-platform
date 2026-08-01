import React, { useState, useEffect } from 'react';
import {
  Box,
  Card,
  CardContent,
  Typography,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Rating,
  CircularProgress
} from '@mui/material';
import { Star as StarIcon } from '@mui/icons-material';
import api from '../api/axios';

const OwnerDashboard = () => {
  const [data, setData] = useState({ averageRating: 0, totalRatingsCount: 0, ratings: [] });
  const [loading, setLoading] = useState(true);

  const fetchDashboardData = async () => {
    try {
      const res = await api.get('/owner/dashboard');
      setData(res.data);
    } catch (err) {
      console.error('Error fetching owner dashboard data', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', mt: 8 }}>
        <CircularProgress />
      </Box>
    );
  }

  return (
    <Box>
      <Typography variant="h4" sx={{ fontWeight: 700, mb: 4 }}>
        Owner Dashboard
      </Typography>

      {/* Average Rating Card */}
      <Card 
        elevation={0}
        sx={{ 
          maxWidth: 340, 
          mb: 4, 
          borderRadius: 3, 
          border: '1px solid rgba(255, 255, 255, 0.08)',
          backgroundColor: 'background.paper',
          backgroundImage: 'radial-gradient(ellipse at 50% 0%, rgba(124, 77, 255, 0.06) 0%, rgba(0, 0, 0, 0) 70%)',
        }}
      >
        <CardContent sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', py: 3 }}>
          <Typography variant="body2" color="text.secondary" gutterBottom>
            Average Store Rating
          </Typography>
          <Typography variant="h3" sx={{ fontWeight: 700, mb: 1, color: '#7c4dff' }}>
            {data.averageRating || '0.0'}
          </Typography>
          <Rating 
            value={data.averageRating} 
            precision={0.1} 
            readOnly 
            emptyIcon={<StarIcon style={{ opacity: 0.25 }} fontSize="inherit" />}
            sx={{ mb: 1 }}
          />
          <Typography variant="body2" color="text.secondary">
            Based on {data.totalRatingsCount} user review(s)
          </Typography>
        </CardContent>
      </Card>

      {/* Ratings Table */}
      <Typography variant="h6" sx={{ fontWeight: 600, mb: 2 }}>
        Recent Ratings & Reviews
      </Typography>
      
      <TableContainer component={Paper} variant="outlined" sx={{ borderRadius: 3 }}>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell><strong>User</strong></TableCell>
              <TableCell><strong>Email</strong></TableCell>
              <TableCell><strong>Store Name</strong></TableCell>
              <TableCell><strong>Rating</strong></TableCell>
              <TableCell><strong>Comment</strong></TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {data.ratings.map((row) => (
              <TableRow key={row.id} hover>
                <TableCell>{row.userName}</TableCell>
                <TableCell>{row.userEmail}</TableCell>
                <TableCell>{row.storeName}</TableCell>
                <TableCell>
                  <Rating 
                    value={row.rating} 
                    readOnly 
                    size="small" 
                    emptyIcon={<StarIcon style={{ opacity: 0.25 }} fontSize="inherit" />}
                  />
                </TableCell>
                <TableCell sx={{ fontStyle: 'italic', color: 'text.secondary' }}>
                  {row.comment ? `"${row.comment}"` : '-'}
                </TableCell>
              </TableRow>
            ))}
            {data.ratings.length === 0 && (
              <TableRow>
                <TableCell colSpan={5} align="center">
                  No ratings have been submitted for your stores yet.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </TableContainer>
    </Box>
  );
};

export default OwnerDashboard;
