import React from 'react';
import { Inter, Plus_Jakarta_Sans } from 'next/font/google';
import Providers from './Providers';
import './globals.css';

const inter = Inter({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700', '800'],
  variable: '--font-inter',
});

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ['latin'],
  weight: ['600', '700', '800'],
  variable: '--font-plus-jakarta',
});

export const metadata = {
  title: 'One Nation One Health Record – ABHA Integrated Platform',
  description:
    'One Nation One Health Record - ABHA Integrated Platform (Academic Frontend Demonstration)',
  icons: {
    icon: '/favicon.svg',
  },
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={`${inter.variable} ${plusJakarta.variable}`}>
      <body>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
