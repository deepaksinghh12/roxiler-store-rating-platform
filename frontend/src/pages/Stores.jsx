import React, { useState, useEffect } from 'react';
import {
  Box,
  Typography,
  Grid,
  Card,
  CardContent,
  CardActions,
  TextField,
  Button,
  Rating,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Alert,
  CircularProgress
} from '@mui/material';
import { 
  Star as StarIcon, 
  RateReview as RateIcon,
  Edit as EditIcon
} from '@mui/icons-material';
import api from '../api/axios';

const Stores = () => {
  const [stores, setStores] = useState([]);
  const [searchName, setSearchName] = useState('');
  const [searchAddress, setSearchAddress] = useState('');
  const [loading, setLoading] = useState(false);

  // Rating Modal states
  const [ratingModalOpen, setRatingModalOpen] = useState(false);
  const [selectedStore, setSelectedStore] = useState(null);
  const [userRating, setUserRating] = useState(5);
  const [userComment, setUserComment] = useState('');
  const [isUpdate, setIsUpdate] = useState(false);
  const [error, setError] = useState('');
  const [modalLoading, setModalLoading] = useState(false);

  const fetchStores = async () => {
    setLoading(true);
    try {
      const params = {};
      if (searchName) params.name = searchName;
      if (searchAddress) params.address = searchAddress;

      const res = await api.get('/stores', { params });
      setStores(res.data);
    } catch (err) {
      console.error('Error fetching stores', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const delayDebounce = setTimeout(() => {
      fetchStores();
    }, 400);

    return () => clearTimeout(delayDebounce);
  }, [searchName, searchAddress]);

  const handleOpenRatingModal = (store, isEditMode = false) => {
    setSelectedStore(store);
    setIsUpdate(isEditMode);
    setUserRating(isEditMode ? store.myRating || 5 : 5);
    setUserComment(isEditMode ? store.myComment || '' : '');
    setError('');
    setRatingModalOpen(true);
  };

  const handleRatingSubmit = async (e) => {
    e.preventDefault();
    if (!userRating) {
      setError('Please select a rating value');
      return;
    }

    setError('');
    setModalLoading(true);

    try {
      if (isUpdate) {
        // PUT /api/ratings/:storeId
        await api.put(`/ratings/${selectedStore.id}`, {
          rating: userRating,
          comment: userComment
        });
      } else {
        // POST /api/ratings
        await api.post('/ratings', {
          storeId: selectedStore.id,
          rating: userRating,
          comment: userComment
        });
      }
      setRatingModalOpen(false);
      fetchStores();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to submit rating. Please try again.');
    } finally {
      setModalLoading(false);
    }
  };

  return (
    <Box>
      <Typography variant="h4" sx={{ fontWeight: 700, mb: 4 }}>
        Stores Directory
      </Typography>

      {/* Search Filters */}
      <Grid container spacing={2} sx={{ mb: 4 }}>
        <Grid item xs={12} sm={6}>
          <TextField
            fullWidth
            label="Search by Store Name"
            value={searchName}
            onChange={(e) => setSearchName(e.target.value)}
          />
        </Grid>
        <Grid item xs={12} sm={6}>
          <TextField
            fullWidth
            label="Search by Address / Location"
            value={searchAddress}
            onChange={(e) => setSearchAddress(e.target.value)}
          />
        </Grid>
      </Grid>

      {loading ? (
        <Box sx={{ display: 'flex', justifyContent: 'center', mt: 8 }}>
          <CircularProgress />
        </Box>
      ) : (
        <Grid container spacing={3}>
          {stores.map((store) => (
            <Grid item xs={12} sm={6} md={4} key={store.id}>
              <Card 
                elevation={0}
                sx={{ 
                  height: '100%', 
                  display: 'flex', 
                  flexDirection: 'column', 
                  justifyContent: 'space-between',
                  borderRadius: 3,
                  border: '1px solid rgba(255, 255, 255, 0.08)',
                  backgroundColor: 'background.paper',
                  backgroundImage: store.myRating 
                    ? 'radial-gradient(ellipse at 50% 100%, rgba(124, 77, 255, 0.05) 0%, rgba(0, 0, 0, 0) 70%)'
                    : 'none',
                  transition: 'transform 0.2s, box-shadow 0.2s',
                  '&:hover': {
                    transform: 'translateY(-4px)',
                    boxShadow: '0 8px 24px rgba(0,0,0,0.3)',
                    borderColor: 'rgba(124, 77, 255, 0.3)'
                  }
                }}
              >
                <CardContent sx={{ pb: 1 }}>
                  <Typography variant="h6" sx={{ fontWeight: 600, mb: 1, letterSpacing: '-0.3px' }}>
                    {store.name}
                  </Typography>
                  <Typography variant="body2" color="text.secondary" sx={{ mb: 2, minHeight: '40px' }}>
                    {store.address}
                  </Typography>

                  <Box sx={{ display: 'flex', alignItems: 'center', mb: 1.5, gap: 1 }}>
                    <Typography variant="body2" color="text.secondary">Avg Rating:</Typography>
                    <Rating 
                      value={store.averageRating} 
                      precision={0.1} 
                      readOnly 
                      size="small" 
                      emptyIcon={<StarIcon style={{ opacity: 0.25 }} fontSize="inherit" />}
                    />
                    <Typography variant="body2" sx={{ fontWeight: 600 }}>
                      ({store.averageRating || 'No ratings'})
                    </Typography>
                  </Box>

                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <Typography variant="body2" color="text.secondary">My Rating:</Typography>
                    {store.myRating ? (
                      <>
                        <Rating 
                          value={store.myRating} 
                          readOnly 
                          size="small" 
                          emptyIcon={<StarIcon style={{ opacity: 0.25 }} fontSize="inherit" />}
                        />
                        {store.myComment && (
                          <Typography variant="caption" sx={{ fontStyle: 'italic', display: 'block', color: 'text.secondary' }}>
                            "{store.myComment}"
                          </Typography>
                        )}
                      </>
                    ) : (
                      <Typography variant="body2" color="text.secondary" sx={{ fontStyle: 'italic' }}>
                        Not rated yet
                      </Typography>
                    )}
                  </Box>
                </CardContent>

                <CardActions sx={{ p: 2, pt: 0 }}>
                  {store.myRating ? (
                    <Button 
                      fullWidth 
                      variant="outlined" 
                      color="primary"
                      startIcon={<EditIcon />}
                      onClick={() => handleOpenRatingModal(store, true)}
                      sx={{ borderRadius: 2 }}
                    >
                      Update Rating
                    </Button>
                  ) : (
                    <Button 
                      fullWidth 
                      variant="contained" 
                      color="primary"
                      startIcon={<RateIcon />}
                      onClick={() => handleOpenRatingModal(store, false)}
                      sx={{ borderRadius: 2 }}
                    >
                      Rate Store
                    </Button>
                  )}
                </CardActions>
              </Card>
            </Grid>
          ))}
          {stores.length === 0 && (
            <Grid item xs={12}>
              <Typography align="center" color="text.secondary" sx={{ mt: 4 }}>
                No stores found matching search criteria.
              </Typography>
            </Grid>
          )}
        </Grid>
      )}

      {/* Rate/Update Dialog Modal */}
      <Dialog open={ratingModalOpen} onClose={() => setRatingModalOpen(false)} maxWidth="xs" fullWidth>
        <DialogTitle sx={{ fontWeight: 700 }}>
          {isUpdate ? `Update Rating for ${selectedStore?.name}` : `Rate ${selectedStore?.name}`}
        </DialogTitle>
        <Box component="form" onSubmit={handleRatingSubmit}>
          <DialogContent dividers>
            {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}
            <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 2, mb: 3 }}>
              <Typography variant="body2" color="text.secondary">Select your rating score:</Typography>
              <Rating
                name="store-rating-input"
                value={userRating}
                onChange={(event, newValue) => {
                  setUserRating(newValue);
                }}
                size="large"
                emptyIcon={<StarIcon style={{ opacity: 0.25 }} fontSize="inherit" />}
              />
            </Box>
            <TextField
              label="Write a Review (Optional)"
              fullWidth
              multiline
              rows={3}
              value={userComment}
              onChange={(e) => setUserComment(e.target.value)}
              placeholder="Tell others about your experience..."
            />
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setRatingModalOpen(false)}>Cancel</Button>
            <Button 
              type="submit" 
              variant="contained" 
              disabled={modalLoading}
            >
              {modalLoading ? <CircularProgress size={24} color="inherit" /> : 'Submit'}
            </Button>
          </DialogActions>
        </Box>
      </Dialog>
    </Box>
  );
};

export default Stores;
