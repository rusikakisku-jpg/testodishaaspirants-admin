import type { Metadata, Viewport } from 'next';
import './globals.css';

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 5,
};

export const metadata: Metadata = {
  title: 'Admin Portal - Odisha Aspirants',
  description: 'Administration and Content Management Portal for Odisha Aspirants',
  icons: {
    icon: [
      { url: 'https://upload.odishaaspirants.com/oalogo.png', type: 'image/png' },
    ],
    apple: [
      { url: 'https://upload.odishaaspirants.com/oalogo.png', type: 'image/png' },
    ],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <head>
        <link rel="icon" href="https://upload.odishaaspirants.com/oalogo.png" type="image/png" />
        <link rel="apple-touch-icon" href="https://upload.odishaaspirants.com/oalogo.png" />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Outfit:wght@400;500;600;700;800&family=Poppins:wght@400;500;600;700;800&display=swap"
          rel="stylesheet"
        />
      </head>
      <body>
        {children}
      </body>
    </html>
  );
}
