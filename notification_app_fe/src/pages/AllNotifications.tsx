import { useState } from 'react';
import { 
  Box, Typography, Card, CardContent, Grid, 
  Select, MenuItem, FormControl, InputLabel, 
  Pagination, CircularProgress, Chip, Alert,
  Avatar, IconButton, Tooltip
} from '@mui/material';
import type { SelectChangeEvent } from '@mui/material/Select';
import EventIcon from '@mui/icons-material/Event';
import BusinessCenterIcon from '@mui/icons-material/BusinessCenter';
import AssessmentIcon from '@mui/icons-material/Assessment';
import CheckCircleOutlineIcon from '@mui/icons-material/CheckCircleOutlined';
import { useNotifications } from '../hooks/useNotifications';
import type { Notification } from '../hooks/useNotifications';

const getIcon = (type: string) => {
  switch (type) {
    case 'Event': return <EventIcon />;
    case 'Placement': return <BusinessCenterIcon />;
    case 'Result': return <AssessmentIcon />;
    default: return <EventIcon />;
  }
};

const getColor = (type: string): 'primary' | 'secondary' | 'success' | 'warning' | 'info' => {
  switch (type) {
    case 'Event': return 'info';
    case 'Placement': return 'success';
    case 'Result': return 'warning';
    default: return 'primary';
  }
};

const AllNotifications = () => {
  const [page, setPage] = useState(1);
  const [typeFilter, setTypeFilter] = useState('All');
  const limit = 5;

  const { notifications, loading, error, markAsRead } = useNotifications(limit, page, typeFilter);

  const handlePageChange = (_event: React.ChangeEvent<unknown>, value: number) => {
    setPage(value);
  };

  const handleTypeChange = (event: SelectChangeEvent<string>) => {
    setTypeFilter(event.target.value);
    setPage(1);
  };

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Typography variant="h4" component="h1">All Notifications</Typography>
        <FormControl size="small" sx={{ minWidth: 150 }}>
          <InputLabel>Type</InputLabel>
          <Select value={typeFilter} label="Type" onChange={handleTypeChange}>
            <MenuItem value="All">All Types</MenuItem>
            <MenuItem value="Event">Event</MenuItem>
            <MenuItem value="Placement">Placement</MenuItem>
            <MenuItem value="Result">Result</MenuItem>
          </Select>
        </FormControl>
      </Box>

      {error && <Alert severity="warning" sx={{ mb: 3 }}>{error}</Alert>}

      {loading ? (
        <Box sx={{ display: 'flex', justifyContent: 'center', p: 5 }}>
          <CircularProgress />
        </Box>
      ) : notifications.length === 0 ? (
        <Typography variant="body1" color="text.secondary" align="center" sx={{ py: 5 }}>
          No notifications found.
        </Typography>
      ) : (
        <Grid container spacing={2}>
          {notifications.map((notif: Notification) => (
            <Grid item xs={12} key={notif.ID}>
              <Card 
                variant="outlined" 
                sx={{ 
                  bgcolor: notif.isRead ? 'background.paper' : '#e3f2fd', 
                  borderLeft: notif.isRead ? '1px solid #e0e0e0' : '4px solid #1976d2',
                  transition: 'background-color 0.3s'
                }}
              >
                <CardContent sx={{ display: 'flex', alignItems: 'flex-start', gap: 2, pb: '16px !important' }}>
                   <Avatar sx={{ bgcolor: `${getColor(notif.Type)}.light`, color: `${getColor(notif.Type)}.dark` }}>
                     {getIcon(notif.Type)}
                   </Avatar>
                   <Box sx={{ flexGrow: 1 }}>
                     <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 0.5 }}>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                           <Chip label={notif.Type} color={getColor(notif.Type)} size="small" variant={notif.isRead ? "outlined" : "filled"} />
                           {!notif.isRead && <Chip label="New" color="error" size="small" />}
                        </Box>
                        <Typography variant="caption" color="text.secondary">
                          {notif.Timestamp}
                        </Typography>
                     </Box>
                     <Typography variant="body1" sx={{ fontWeight: notif.isRead ? 'normal' : 'bold', mt: 1 }}>
                       {notif.Message}
                     </Typography>
                   </Box>
                   {!notif.isRead && (
                     <Tooltip title="Mark as read">
                       <IconButton onClick={() => markAsRead(notif.ID)} color="primary">
                         <CheckCircleOutlineIcon />
                       </IconButton>
                     </Tooltip>
                   )}
                </CardContent>
              </Card>
            </Grid>
          ))}
        </Grid>
      )}

      {!loading && notifications.length > 0 && (
        <Box sx={{ display: 'flex', justifyContent: 'center', mt: 4 }}>
          <Pagination count={10} page={page} onChange={handlePageChange} color="primary" />
        </Box>
      )}
    </Box>
  );
};

export default AllNotifications;
