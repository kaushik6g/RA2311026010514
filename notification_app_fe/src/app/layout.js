import ThemeRegistry from '@/components/ThemeRegistry';
import Navbar from '@/components/Navbar';
import { Container, Box } from '@mui/material';

export const metadata = {
  title: 'Campus Notifications',
  description: 'Campus notification platform for placements, events, and results.',
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="true" />
        <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap" rel="stylesheet" />
      </head>
      <body style={{ margin: 0, backgroundColor: '#f0f2f5', minHeight: '100vh' }}>
        <ThemeRegistry>
          <Navbar />
          <Container maxWidth="md">
            <Box sx={{ py: 3 }}>
              {children}
            </Box>
          </Container>
        </ThemeRegistry>
      </body>
    </html>
  );
}
