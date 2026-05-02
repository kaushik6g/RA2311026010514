'use client';
import { Card, CardContent, Box, Typography, Chip } from '@mui/material';

const TYPE_COLORS = {
  Placement: '#3f51b5',
  Result:    '#2e7d32',
  Event:     '#e65100',
};

function parseUTC(ts) {
  return new Date(ts.replace(' ', 'T') + 'Z');
}

function relativeTime(ts) {
  const diff = Date.now() - parseUTC(ts).getTime();
  const m = Math.floor(diff / 60000);
  if (m < 1)  return 'just now';
  if (m < 60) return `${m}m ago`;
  const h = Math.floor(m / 60);
  if (h < 24) return `${h}h ago`;
  return `${Math.floor(h / 24)}d ago`;
}

export default function NotificationCard({ notification, isNew = false }) {
  const { Type, Message, Timestamp } = notification;
  const color = TYPE_COLORS[Type] ?? '#555';

  return (
    <Card
      variant="outlined"
      sx={{
        mb: 1.5,
        borderLeft: `4px solid ${color}`,
        backgroundColor: isNew ? '#fffbeb' : '#fff',
        borderTop: 'none',
        borderRight: 'none',
        borderBottom: 'none',
      }}
    >
      <CardContent sx={{ py: '12px !important', px: 2 }}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 0.5 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <Chip
              label={Type}
              size="small"
              sx={{
                backgroundColor: color,
                color: '#fff',
                fontSize: 11,
                height: 22,
                fontWeight: 500,
              }}
            />
            {isNew && (
              <Chip
                label="New"
                size="small"
                color="warning"
                variant="outlined"
                sx={{ height: 22, fontSize: 11 }}
              />
            )}
          </Box>
          <Typography variant="caption" color="text.secondary" sx={{ fontSize: 12 }}>
            {relativeTime(Timestamp)}
          </Typography>
        </Box>

        <Typography
          variant="body1"
          sx={{
            fontWeight: isNew ? 600 : 400,
            textTransform: 'capitalize',
            color: '#1a1a2e',
            mt: 0.5,
          }}
        >
          {Message}
        </Typography>

        <Typography variant="caption" color="text.disabled" sx={{ fontSize: 11 }}>
          {parseUTC(Timestamp).toLocaleString()}
        </Typography>
      </CardContent>
    </Card>
  );
}
