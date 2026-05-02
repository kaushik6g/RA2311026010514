'use client';
import { useEffect, useState, useCallback } from 'react';
import {
  Box, Typography, Tabs, Tab, CircularProgress,
  Alert, Select, MenuItem, FormControl, InputLabel, Chip,
} from '@mui/material';
import NotificationCard from '@/components/NotificationCard';
import { scoreNotifications, getTopN } from '@/lib/priority';
import { Log } from '@/lib/logger';

const TYPES    = ['All', 'Placement', 'Result', 'Event'];
const N_OPTIONS = [5, 10, 15, 20];

export default function PriorityPage() {
  const [all, setAll]               = useState([]);
  const [topN, setTopN]             = useState([]);
  const [typeFilter, setTypeFilter] = useState('All');
  const [n, setN]                   = useState(10);
  const [loading, setLoading]       = useState(false);
  const [error, setError]           = useState(null);

  const fetchAll = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      let allNotifs = [];
      for (let page = 1; page <= 5; page++) {
        const params = new URLSearchParams({ limit: 10, page });
        if (typeFilter !== 'All') params.set('notification_type', typeFilter);
        const res  = await fetch(`/api/notifications?${params}`);
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || 'Failed to fetch');
        const batch = data.notifications ?? [];
        allNotifs = [...allNotifs, ...batch];
        if (batch.length < 10) break;
      }
      setAll(allNotifs);
      await Log('info', 'page', `Priority inbox: fetched ${allNotifs.length} notifications`);
    } catch (err) {
      setError(err.message);
      await Log('error', 'api', `Priority fetch failed: ${err.message}`);
    } finally {
      setLoading(false);
    }
  }, [typeFilter]);

  useEffect(() => {
    if (!all.length) return;
    setTopN(getTopN(scoreNotifications(all), n));
  }, [all, n]);

  useEffect(() => { fetchAll(); }, [fetchAll]);
  useEffect(() => { Log('info', 'page', 'Priority inbox page loaded'); }, []);

  return (
    <Box>
      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 2 }}>
        <Typography variant="h5" fontWeight={600}>
          Priority Inbox
        </Typography>
        <Chip label={`Top ${topN.length} shown`} color="primary" size="small" variant="outlined" />
      </Box>

      <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 2 }}>
        <FormControl size="small" sx={{ minWidth: 150 }}>
          <InputLabel>Show top N</InputLabel>
          <Select value={n} label="Show top N" onChange={e => setN(e.target.value)}>
            {N_OPTIONS.map(v => <MenuItem key={v} value={v}>{v} results</MenuItem>)}
          </Select>
        </FormControl>
        <Typography variant="caption" color="text.secondary">
          Ranked by: Placement {'>'} Result {'>'} Event, then recency
        </Typography>
      </Box>

      <Tabs
        value={TYPES.indexOf(typeFilter)}
        onChange={(_, v) => setTypeFilter(TYPES[v])}
        sx={{ mb: 2, borderBottom: 1, borderColor: 'divider' }}
      >
        {TYPES.map(t => <Tab key={t} label={t} />)}
      </Tabs>

      {loading && (
        <Box sx={{ textAlign: 'center', py: 4 }}>
          <CircularProgress size={28} />
        </Box>
      )}

      {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}

      {!loading && !error && topN.length === 0 && (
        <Alert severity="info">No notifications to rank.</Alert>
      )}

      {!loading && !error && topN.map((notif, i) => (
        <Box key={notif.ID} sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
          <Box
            sx={{
              width: 28, height: 28, borderRadius: '50%',
              backgroundColor: i < 3 ? '#3f51b5' : '#e0e0e0',
              color: i < 3 ? '#fff' : '#555',
              border: 'none',
              fontWeight: 700, fontSize: 12,
              display: { xs: 'none', sm: 'flex' },
              alignItems: 'center', justifyContent: 'center',
              flexShrink: 0,
            }}
          >
            {i + 1}
          </Box>
          <Box sx={{ flex: 1 }}>
            <NotificationCard notification={notif} isNew={false} />
          </Box>
        </Box>
      ))}
    </Box>
  );
}
