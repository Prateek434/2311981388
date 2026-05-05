import { useState, useMemo } from 'react';
import { 
  Box, Typography, Card, CardContent, Grid, 
  Select, MenuItem, FormControl, InputLabel, 
  CircularProgress, Chip, Alert,
  Avatar, IconButton, Tooltip, Slider
} from '@mui/material';
import EventIcon from '@mui/icons-material/Event';
import BusinessCenterIcon from '@mui/icons-material/BusinessCenter';
import AssessmentIcon from '@mui/icons-material/Assessment';
import CheckCircleOutlineIcon from '@mui/icons-material/CheckCircleOutlined';
import WhatshotIcon from '@mui/icons-material/Whatshot';
import { useNotifications } from '../hooks/useNotifications';
import type { Notification } from '../hooks/useNotifications';

const WEIGHTS: Record<string, number> = {
  'Placement': 3,
  'Result': 2,
  'Event': 1
};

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

const PriorityInbox = () => {
  const [topN, setTopN] = useState<number>(5);
  const [typeFilter, setTypeFilter] = useState('All');
  
  const { notifications, loading, error, markAsRead } = useNotifications(50, 1, typeFilter);

  const priorityNotifications = useMemo(() => {
    const list = [...notifications];
    
    list.sort((a, b) => {
      const wA = WEIGHTS[a.Type] || 0;
      const wB = WEIGHTS[b.Type] || 0;
      if (wA !== wB) return wB - wA;
      return new Date(b.Timestamp).getTime() - new Date(a.Timestamp).getTime();
    });

    return list.slice(0, topN);
  }, [notifications, topN]);

  const handleTopNChange = (_event: Event, newValue: number | number[]) => {
    setTopN(newValue as number);
  };

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 3, flexWrap: 'wrap', gap: 2 }}>
        <Typography variant="h4" component="h1" sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <WhatshotIcon color="error" fontSize="large" /> Priority Inbox
        </Typography>
        
        <Box sx={{ display: 'flex', gap: 3, alignItems: 'center', flexWrap: 'wrap' }}>
          <Box sx={{ width: 200 }}>
            <Typography id="top-n-slider" gutterBottom variant="body2" color="text.secondary">
              Display Top {topN}
            </Typography>
            <Slider
              value={topN}
              onChange={handleTopNChange}
              aria-labelledby="top-n-slider"
              valueLabelDisplay="auto"
              step={1}
              marks
              min={1}
              max={15}
            />
          </Box>
          <FormControl size="small" sx={{ minWidth: 150 }}>
            <InputLabel>Type</InputLabel>
            <Select value={typeFilter} label="Type" onChange={(e) => setTypeFilter(e.target.value)}>
              <MenuItem value="All">All Types</MenuItem>
              <MenuItem value="Event">Event</MenuItem>
              <MenuItem value="Placement">Placement</MenuItem>
              <MenuItem value="Result">Result</MenuItem>
            </Select>
          </FormControl>
        </Box>
      </Box>

      {error && <Alert severity="warning" sx={{ mb: 3 }}>{error}</Alert>}

      {loading ? (
        <Box sx={{ display: 'flex', justifyContent: 'center', p: 5 }}>
          <CircularProgress />
        </Box>
      ) : priorityNotifications.length === 0 ? (
        <Typography variant="body1" color="text.secondary" align="center" sx={{ py: 5 }}>
          No priority notifications found.
        </Typography>
      ) : (
        <Grid container spacing={2}>
          {priorityNotifications.map((notif: Notification, index: number) => (
            <Grid item xs={12} key={notif.ID}>
              <Card 
                variant="elevation" 
                elevation={notif.isRead ? 1 : 4}
                sx={{ 
                  bgcolor: notif.isRead ? 'background.paper' : '#fff3e0', 
                  borderLeft: notif.isRead ? '1px solid #e0e0e0' : '4px solid #ff9800',
                  transition: 'all 0.3s'
                }}
              >
                <CardContent sx={{ display: 'flex', alignItems: 'flex-start', gap: 2, pb: '16px !important' }}>
                   <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', minWidth: '40px' }}>
                      <Typography variant="h6" color="text.secondary">#{index + 1}</Typography>
                   </Box>
                   <Avatar sx={{ bgcolor: `${getColor(notif.Type)}.main`, color: 'white' }}>
                     {getIcon(notif.Type)}
                   </Avatar>
                   <Box sx={{ flexGrow: 1 }}>
                     <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 0.5 }}>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                           <Chip label={notif.Type} color={getColor(notif.Type)} size="small" variant={notif.isRead ? "outlined" : "filled"} />
                           {!notif.isRead && <Chip label="Action Required" color="error" size="small" />}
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
    </Box>
  );
};

export default PriorityInbox;
