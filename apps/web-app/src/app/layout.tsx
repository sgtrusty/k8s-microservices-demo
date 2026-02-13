import './globals.css';

import type { Metadata } from 'next';
import { Geist, Geist_Mono } from 'next/font/google';
import { Toaster } from 'sonner';

import { Footer } from './_components/layout/Footer';
import { Header } from './_components/layout/Header';
import { AppProvider } from './_context/AppProvider';

const geistSans = Geist({
  variable: '--font-geist-sans',
  subsets: ['latin'],
});

const geistMono = Geist_Mono({
  variable: '--font-geist-mono',
  subsets: ['latin'],
});

export const metadata: Metadata = {
  title: 'sgtrusty - User App',
  description: 'sgtrusty Technical Challenge k8s app',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className={`${geistSans.variable} ${geistMono.variable} antialiased`}>
        <AppProvider>
          <Header />
          <div className="min-h-screen bg-black font-sans text-white antialiased">{children}</div>
          <Footer />
          <Toaster richColors closeButton position="bottom-right" />
        </AppProvider>
      </body>
    </html>
  );
}
