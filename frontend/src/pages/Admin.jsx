import React, { useState, useEffect } from 'react';
import {
  Box,
  Grid,
  Card,
  CardContent,
  Typography,
  Tabs,
  Tab,
  Button,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  TextField,
  MenuItem,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Alert,
  IconButton,
  Tooltip
} from '@mui/material';
import { 
  People as PeopleIcon, 
  Store as StoreIcon, 
  Star as StarIcon, 
  Add as AddIcon,
  Refresh as RefreshIcon,
  Visibility as VisibilityIcon
} from '@mui/icons-material';
import api from '../api/axios';

const Admin = () => {
  const [tabIndex, setTabIndex] = useState(0);
  const [stats, setStats] = useState({ totalUsers: 0, totalStores: 0, totalRatings: 0 });
  const [users, setUsers] = useState([]);
  const [stores, setStores] = useState([]);
  
  // Filter & Sort States
  const [userFilters, setUserFilters] = useState({ name: '', email: '', role: '', address: '', sortBy: 'name', sortOrder: 'asc' });
  const [storeFilters, setStoreFilters] = useState({ name: '', address: '' });

  // Dialog States
  const [userModalOpen, setUserModalOpen] = useState(false);
  const [storeModalOpen, setStoreModalOpen] = useState(false);
  const [detailsModalOpen, setDetailsModalOpen] = useState(false);
  const [selectedUserDetails, setSelectedUserDetails] = useState(null);

  // Form States
  const [newUser, setNewUser] = useState({ name: '', email: '', password: '', address: '', role: 'USER' });
  const [newStore, setNewStore] = useState({ name: '', email: '', address: '', ownerId: '' });
  const [formError, setFormError] = useState('');
  const [validationErrors, setValidationErrors] = useState({});

  useEffect(() => {
    fetchStats();
    fetchUsers();
    fetchStores();
  }, []);

  // Fetch Dashboard Stats
  const fetchStats = async () => {
    try {
      const res = await api.get('/admin/dashboard');
      setStats(res.data);
    } catch (err) {
      console.error('Error fetching dashboard stats', err);
    }
  };

  // Fetch Users list
  const fetchUsers = async () => {
    try {
      const params = {};
      if (userFilters.name) params.name = userFilters.name;
      if (userFilters.email) params.email = userFilters.email;
      if (userFilters.role) params.role = userFilters.role;
      if (userFilters.address) params.address = userFilters.address;
      params.sortBy = userFilters.sortBy;
      params.sortOrder = userFilters.sortOrder;

      const res = await api.get('/admin/users', { params });
      setUsers(res.data);
    } catch (err) {
      console.error('Error fetching users', err);
    }
  };

  // Fetch Stores list
  const fetchStores = async () => {
    try {
      const params = {};
      if (storeFilters.name) params.name = storeFilters.name;
      if (storeFilters.address) params.address = storeFilters.address;

      const res = await api.get('/admin/stores', { params });
      setStores(res.data);
    } catch (err) {
      console.error('Error fetching stores', err);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, [userFilters]);

  useEffect(() => {
    fetchStores();
  }, [storeFilters]);

  const handleUserFilterChange = (e) => {
    setUserFilters({ ...userFilters, [e.target.name]: e.target.value });
  };

  const handleStoreFilterChange = (e) => {
    setStoreFilters({ ...storeFilters, [e.target.name]: e.target.value });
  };

  // Show User details
  const viewUserDetails = async (id) => {
    try {
      const res = await api.get(`/admin/users/${id}`);
      setSelectedUserDetails(res.data);
      setDetailsModalOpen(true);
    } catch (err) {
      console.error('Error getting user details', err);
    }
  };

  // Create User
  const handleCreateUser = async (e) => {
    e.preventDefault();
    setFormError('');
    setValidationErrors({});

    // Client side validation
    const errors = {};
    if (newUser.name.length < 20 || newUser.name.length > 60) {
      errors.name = 'Name must be 20-60 characters';
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(newUser.email)) {
      errors.email = 'Valid email is required';
    }
    if (newUser.address.length === 0 || newUser.address.length > 400) {
      errors.address = 'Address required and max 400 characters';
    }
    if (newUser.password.length < 8 || newUser.password.length > 16) {
      errors.password = 'Password must be 8-16 characters';
    } else if (!/[A-Z]/.test(newUser.password)) {
      errors.password = 'Must contain at least 1 uppercase letter';
    } else if (!/[^A-Za-z0-9]/.test(newUser.password)) {
      errors.password = 'Must contain at least 1 special character';
    }

    if (Object.keys(errors).length > 0) {
      setValidationErrors(errors);
      return;
    }

    try {
      await api.post('/admin/users', newUser);
      setUserModalOpen(false);
      setNewUser({ name: '', email: '', password: '', address: '', role: 'USER' });
      fetchUsers();
      fetchStats();
    } catch (err) {
      setFormError(err.response?.data?.message || 'Error creating user');
    }
  };

  // Create Store
  const handleCreateStore = async (e) => {
    e.preventDefault();
    setFormError('');

    if (!newStore.name || !newStore.email || !newStore.address || !newStore.ownerId) {
      setFormError('All fields are required');
      return;
    }

    try {
      await api.post('/admin/stores', newStore);
      setStoreModalOpen(false);
      setNewStore({ name: '', email: '', address: '', ownerId: '' });
      fetchStores();
      fetchStats();
    } catch (err) {
      setFormError(err.response?.data?.message || 'Error creating store');
    }
  };

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 4 }}>
        <Typography variant="h4" sx={{ fontWeight: 700 }}>
          Admin Control Center
        </Typography>
        <Tooltip title="Refresh Stats">
          <IconButton onClick={fetchStats} color="primary">
            <RefreshIcon />
          </IconButton>
        </Tooltip>
      </Box>

      {/* Stats Summary Cards */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        <Grid item xs={12} sm={4}>
          <Card sx={{ display: 'flex', alignItems: 'center', p: 2, borderRadius: 3, border: '1px solid rgba(255, 255, 255, 0.08)' }}>
            <Box sx={{ p: 1.5, borderRadius: 2, bgcolor: 'rgba(124, 77, 255, 0.1)', color: '#7c4dff', mr: 2 }}>
              <PeopleIcon fontSize="large" />
            </Box>
            <CardContent sx={{ p: 0, '&:last-child': { pb: 0 } }}>
              <Typography variant="body2" color="text.secondary">Total Users</Typography>
              <Typography variant="h5" sx={{ fontWeight: 700 }}>{stats.totalUsers}</Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} sm={4}>
          <Card sx={{ display: 'flex', alignItems: 'center', p: 2, borderRadius: 3, border: '1px solid rgba(255, 255, 255, 0.08)' }}>
            <Box sx={{ p: 1.5, borderRadius: 2, bgcolor: 'rgba(3, 169, 244, 0.1)', color: '#03a9f4', mr: 2 }}>
              <StoreIcon fontSize="large" />
            </Box>
            <CardContent sx={{ p: 0, '&:last-child': { pb: 0 } }}>
              <Typography variant="body2" color="text.secondary">Total Stores</Typography>
              <Typography variant="h5" sx={{ fontWeight: 700 }}>{stats.totalStores}</Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} sm={4}>
          <Card sx={{ display: 'flex', alignItems: 'center', p: 2, borderRadius: 3, border: '1px solid rgba(255, 255, 255, 0.08)' }}>
            <Box sx={{ p: 1.5, borderRadius: 2, bgcolor: 'rgba(255, 193, 7, 0.1)', color: '#ffc107', mr: 2 }}>
              <StarIcon fontSize="large" />
            </Box>
            <CardContent sx={{ p: 0, '&:last-child': { pb: 0 } }}>
              <Typography variant="body2" color="text.secondary">Total Ratings</Typography>
              <Typography variant="h5" sx={{ fontWeight: 700 }}>{stats.totalRatings}</Typography>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Tabs */}
      <Box sx={{ borderBottom: 1, borderColor: 'divider', mb: 3 }}>
        <Tabs value={tabIndex} onChange={(e, val) => setTabIndex(val)} aria-label="admin tabs">
          <Tab label="Manage Users" />
          <Tab label="Manage Stores" />
        </Tabs>
      </Box>

      {/* User Management Panel */}
      {tabIndex === 0 && (
        <Box>
          <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 2, mb: 3, alignItems: 'center' }}>
            <TextField
              size="small"
              label="Search Name"
              name="name"
              value={userFilters.name}
              onChange={handleUserFilterChange}
            />
            <TextField
              size="small"
              label="Search Email"
              name="email"
              value={userFilters.email}
              onChange={handleUserFilterChange}
            />
            <TextField
              size="small"
              select
              label="Role"
              name="role"
              value={userFilters.role}
              onChange={handleUserFilterChange}
              sx={{ minWidth: 120 }}
            >
              <MenuItem value="">All Roles</MenuItem>
              <MenuItem value="USER">USER</MenuItem>
              <MenuItem value="OWNER">OWNER</MenuItem>
              <MenuItem value="ADMIN">ADMIN</MenuItem>
            </TextField>
            <TextField
              size="small"
              label="Search Address"
              name="address"
              value={userFilters.address}
              onChange={handleUserFilterChange}
            />
            <TextField
              size="small"
              select
              label="Sort By"
              name="sortBy"
              value={userFilters.sortBy}
              onChange={handleUserFilterChange}
              sx={{ minWidth: 120 }}
            >
              <MenuItem value="name">Name</MenuItem>
              <MenuItem value="email">Email</MenuItem>
            </TextField>
            <TextField
              size="small"
              select
              label="Order"
              name="sortOrder"
              value={userFilters.sortOrder}
              onChange={handleUserFilterChange}
              sx={{ minWidth: 100 }}
            >
              <MenuItem value="asc">Ascending</MenuItem>
              <MenuItem value="desc">Descending</MenuItem>
            </TextField>

            <Box sx={{ flexGrow: 1 }} />

            <Button 
              variant="contained" 
              startIcon={<AddIcon />} 
              onClick={() => setUserModalOpen(true)}
              sx={{ borderRadius: 2 }}
            >
              Add User
            </Button>
          </Box>

          <TableContainer component={Paper} variant="outlined" sx={{ borderRadius: 3 }}>
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell><strong>Name</strong></TableCell>
                  <TableCell><strong>Email</strong></TableCell>
                  <TableCell><strong>Role</strong></TableCell>
                  <TableCell><strong>Address</strong></TableCell>
                  <TableCell align="right"><strong>Actions</strong></TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {users.map((row) => (
                  <TableRow key={row.id} hover>
                    <TableCell>{row.name}</TableCell>
                    <TableCell>{row.email}</TableCell>
                    <TableCell>{row.role}</TableCell>
                    <TableCell sx={{ maxWidth: 200, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                      {row.address}
                    </TableCell>
                    <TableCell align="right">
                      <Tooltip title="View Details">
                        <IconButton size="small" onClick={() => viewUserDetails(row.id)}>
                          <VisibilityIcon fontSize="small" />
                        </IconButton>
                      </Tooltip>
                    </TableCell>
                  </TableRow>
                ))}
                {users.length === 0 && (
                  <TableRow>
                    <TableCell colSpan={5} align="center">No users found</TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </TableContainer>
        </Box>
      )}

      {/* Store Management Panel */}
      {tabIndex === 1 && (
        <Box>
          <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 2, mb: 3, alignItems: 'center' }}>
            <TextField
              size="small"
              label="Search Store Name"
              name="name"
              value={storeFilters.name}
              onChange={handleStoreFilterChange}
            />
            <TextField
              size="small"
              label="Search Address"
              name="address"
              value={storeFilters.address}
              onChange={handleStoreFilterChange}
            />

            <Box sx={{ flexGrow: 1 }} />

            <Button 
              variant="contained" 
              startIcon={<AddIcon />} 
              onClick={() => setStoreModalOpen(true)}
              sx={{ borderRadius: 2 }}
            >
              Add Store
            </Button>
          </Box>

          <TableContainer component={Paper} variant="outlined" sx={{ borderRadius: 3 }}>
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell><strong>Store Name</strong></TableCell>
                  <TableCell><strong>Email</strong></TableCell>
                  <TableCell><strong>Address</strong></TableCell>
                  <TableCell><strong>Owner Name</strong></TableCell>
                  <TableCell><strong>Owner Email</strong></TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {stores.map((row) => (
                  <TableRow key={row.id} hover>
                    <TableCell>{row.name}</TableCell>
                    <TableCell>{row.email}</TableCell>
                    <TableCell>{row.address}</TableCell>
                    <TableCell>{row.owner?.name}</TableCell>
                    <TableCell>{row.owner?.email}</TableCell>
                  </TableRow>
                ))}
                {stores.length === 0 && (
                  <TableRow>
                    <TableCell colSpan={5} align="center">No stores found</TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </TableContainer>
        </Box>
      )}

      {/* Add User Modal */}
      <Dialog open={userModalOpen} onClose={() => setUserModalOpen(false)} maxWidth="xs" fullWidth>
        <DialogTitle sx={{ fontWeight: 700 }}>Add New User</DialogTitle>
        <Box component="form" onSubmit={handleCreateUser}>
          <DialogContent dividers>
            {formError && <Alert severity="error" sx={{ mb: 2 }}>{formError}</Alert>}
            <TextField
              margin="dense"
              label="Full Name"
              fullWidth
              required
              value={newUser.name}
              onChange={(e) => setNewUser({ ...newUser, name: e.target.value })}
              error={!!validationErrors.name}
              helperText={validationErrors.name || 'Must be 20-60 characters'}
            />
            <TextField
              margin="dense"
              label="Email Address"
              type="email"
              fullWidth
              required
              value={newUser.email}
              onChange={(e) => setNewUser({ ...newUser, email: e.target.value })}
              error={!!validationErrors.email}
              helperText={validationErrors.email}
            />
            <TextField
              margin="dense"
              label="Password"
              type="password"
              fullWidth
              required
              value={newUser.password}
              onChange={(e) => setNewUser({ ...newUser, password: e.target.value })}
              error={!!validationErrors.password}
              helperText={validationErrors.password || '8-16 chars, 1 uppercase, 1 special char'}
            />
            <TextField
              margin="dense"
              label="Address"
              fullWidth
              required
              multiline
              rows={2}
              value={newUser.address}
              onChange={(e) => setNewUser({ ...newUser, address: e.target.value })}
              error={!!validationErrors.address}
              helperText={validationErrors.address}
            />
            <TextField
              margin="dense"
              select
              label="Role"
              fullWidth
              value={newUser.role}
              onChange={(e) => setNewUser({ ...newUser, role: e.target.value })}
            >
              <MenuItem value="USER">USER</MenuItem>
              <MenuItem value="OWNER">OWNER</MenuItem>
              <MenuItem value="ADMIN">ADMIN</MenuItem>
            </TextField>
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setUserModalOpen(false)}>Cancel</Button>
            <Button type="submit" variant="contained">Create</Button>
          </DialogActions>
        </Box>
      </Dialog>

      {/* Add Store Modal */}
      <Dialog open={storeModalOpen} onClose={() => setStoreModalOpen(false)} maxWidth="xs" fullWidth>
        <DialogTitle sx={{ fontWeight: 700 }}>Add New Store</DialogTitle>
        <Box component="form" onSubmit={handleCreateStore}>
          <DialogContent dividers>
            {formError && <Alert severity="error" sx={{ mb: 2 }}>{formError}</Alert>}
            <TextField
              margin="dense"
              label="Store Name"
              fullWidth
              required
              value={newStore.name}
              onChange={(e) => setNewStore({ ...newStore, name: e.target.value })}
            />
            <TextField
              margin="dense"
              label="Store Email"
              type="email"
              fullWidth
              required
              value={newStore.email}
              onChange={(e) => setNewStore({ ...newStore, email: e.target.value })}
            />
            <TextField
              margin="dense"
              label="Store Address"
              fullWidth
              required
              multiline
              rows={2}
              value={newStore.address}
              onChange={(e) => setNewStore({ ...newStore, address: e.target.value })}
            />
            <TextField
              margin="dense"
              label="Owner User ID"
              fullWidth
              required
              value={newStore.ownerId}
              onChange={(e) => setNewStore({ ...newStore, ownerId: e.target.value })}
              helperText="Enter the UUID of an OWNER role user"
            />
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setStoreModalOpen(false)}>Cancel</Button>
            <Button type="submit" variant="contained">Create</Button>
          </DialogActions>
        </Box>
      </Dialog>

      {/* User Details & Ratings Modal */}
      <Dialog open={detailsModalOpen} onClose={() => setDetailsModalOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle sx={{ fontWeight: 700 }}>User Details</DialogTitle>
        <DialogContent dividers>
          {selectedUserDetails && (
            <Box>
              <Typography variant="body1"><strong>Name:</strong> {selectedUserDetails.name}</Typography>
              <Typography variant="body1"><strong>Email:</strong> {selectedUserDetails.email}</Typography>
              <Typography variant="body1"><strong>Role:</strong> {selectedUserDetails.role}</Typography>
              <Typography variant="body1" sx={{ mb: 3 }}><strong>Address:</strong> {selectedUserDetails.address}</Typography>
              
              <Typography variant="h6" sx={{ mb: 1, fontWeight: 600 }}>Ratings Submitted</Typography>
              {selectedUserDetails.ratings?.length > 0 ? (
                <TableContainer component={Paper} variant="outlined" sx={{ mb: 3 }}>
                  <Table size="small">
                    <TableHead>
                      <TableRow>
                        <TableCell><strong>Store</strong></TableCell>
                        <TableCell><strong>Rating</strong></TableCell>
                        <TableCell><strong>Comment</strong></TableCell>
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {selectedUserDetails.ratings.map((rate) => (
                        <TableRow key={rate.id}>
                          <TableCell>{rate.store?.name}</TableCell>
                          <TableCell>{rate.rating} / 5</TableCell>
                          <TableCell>{rate.comment || '-'}</TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </TableContainer>
              ) : (
                <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>No ratings submitted yet.</Typography>
              )}

              <Typography variant="h6" sx={{ mb: 1, fontWeight: 600 }}>Owned Stores</Typography>
              {selectedUserDetails.stores?.length > 0 ? (
                <TableContainer component={Paper} variant="outlined">
                  <Table size="small">
                    <TableHead>
                      <TableRow>
                        <TableCell><strong>Store Name</strong></TableCell>
                        <TableCell><strong>Address</strong></TableCell>
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {selectedUserDetails.stores.map((store) => (
                        <TableRow key={store.id}>
                          <TableCell>{store.name}</TableCell>
                          <TableCell>{store.address}</TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </TableContainer>
              ) : (
                <Typography variant="body2" color="text.secondary">No stores owned.</Typography>
              )}
            </Box>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDetailsModalOpen(false)}>Close</Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default Admin;
