'use client';
import { useEffect, useState, useCallback } from 'react';
import {
  Box, Typography, Tabs, Tab, Pagination,
  CircularProgress, Alert, Chip,
} from '@mui/material';
import NotificationCard from '@/components/NotificationCard';
import { Log } from '@/lib/logger';

const TYPES = ['All', 'Placement', 'Result', 'Event'];
const LIMIT = 10;
const VIEWED_KEY = 'campus_viewed_ids';

function getViewed() {
  try { return new Set(JSON.parse(localStorage.getItem(VIEWED_KEY) || '[]')); }
  catch { return new Set(); }
}
function markViewed(ids) {
  try {
    const prev = getViewed();
    ids.forEach(id => prev.add(id));
    localStorage.setItem(VIEWED_KEY, JSON.stringify([...prev]));
  } catch {}
}

export default function AllNotificationsPage() {
  const [notifications, setNotifications] = useState([]);
  const [typeFilter, setTypeFilter]       = useState('All');
  const [page, setPage]                   = useState(1);
  const [totalPages, setTotalPages]       = useState(1);
  const [loading, setLoading]             = useState(false);
  const [error, setError]                 = useState(null);
  const [viewedIds, setViewedIds]         = useState(new Set());
  const [newCount, setNewCount]           = useState(0);

  useEffect(() => {
    setViewedIds(getViewed());
    Log('info', 'page', 'All Notifications page loaded');
  }, []);

  const fetchNotifications = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const params = new URLSearchParams({ limit: LIMIT, page });
      if (typeFilter !== 'All') params.set('notification_type', typeFilter);

      await Log('debug', 'api', `Fetching page=${page} type=${typeFilter}`);
      const res  = await fetch(`/api/notifications?${params}`);
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to fetch');

      const raw = data.notifications ?? [];
      const items = [...raw].sort((a, b) => {
        const ta = new Date(a.Timestamp.replace(' ', 'T') + 'Z').getTime();
        const tb = new Date(b.Timestamp.replace(' ', 'T') + 'Z').getTime();
        return tb - ta;
      });

      setNotifications(items);
      setTotalPages(items.length < LIMIT ? page : page + 1);

      const viewed = getViewed();
      setNewCount(items.filter(n => !viewed.has(n.ID)).length);

      setTimeout(() => {
        markViewed(items.map(n => n.ID));
        setViewedIds(getViewed());
      }, 2000);

      await Log('info', 'page', `Loaded ${items.length} notifications`);
    } catch (err) {
      setError(err.message);
      await Log('error', 'api', `Fetch failed: ${err.message}`);
    } finally {
      setLoading(false);
    }
  }, [page, typeFilter]);

  useEffect(() => { fetchNotifications(); }, [fetchNotifications]);

  return (
    <Box>
      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 2 }}>
        <Typography variant="h5" fontWeight={600}>
          All Notifications
        </Typography>
        {newCount > 0 && (
          <Chip label={`${newCount} New`} color="warning" size="small" />
        )}
      </Box>

      <Tabs
        value={TYPES.indexOf(typeFilter)}
        onChange={(_, v) => { setTypeFilter(TYPES[v]); setPage(1); }}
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

      {!loading && !error && notifications.length === 0 && (
        <Alert severity="info">No notifications found.</Alert>
      )}

      {!loading && !error && notifications.map(n => (
        <NotificationCard
          key={n.ID}
          notification={n}
          isNew={!viewedIds.has(n.ID)}
        />
      ))}

      {!loading && totalPages > 1 && (
        <Box sx={{ display: 'flex', justifyContent: 'center', mt: 2 }}>
          <Pagination
            count={totalPages}
            page={page}
            onChange={(_, p) => setPage(p)}
            color="primary"
          />
        </Box>
      )}
    </Box>
  );
}
