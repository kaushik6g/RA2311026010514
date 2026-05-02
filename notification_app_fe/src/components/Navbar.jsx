'use client';
import { AppBar, Toolbar, Typography, Button, Box } from '@mui/material';
import NotificationsIcon from '@mui/icons-material/Notifications';
import Link from 'next/link';
import { usePathname } from 'next/navigation';

export default function Navbar() {
  const path = usePathname();
  return (
    <AppBar position="sticky" color="primary" elevation={2}>
      <Toolbar>
        <NotificationsIcon sx={{ mr: 1 }} />
        <Typography variant="h6" sx={{ flexGrow: 1, fontWeight: 600 }}>
          Campus Notifications
        </Typography>
        <Box sx={{ display: 'flex', gap: 1 }}>
          <Button
            component={Link}
            href="/"
            color="inherit"
            variant={path === '/' ? 'outlined' : 'text'}
            size="small"
          >
            All
          </Button>
          <Button
            component={Link}
            href="/priority"
            color="inherit"
            variant={path === '/priority' ? 'outlined' : 'text'}
            size="small"
          >
            Priority
          </Button>
        </Box>
      </Toolbar>
    </AppBar>
  );
}
