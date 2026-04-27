import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import './globals.css';
import { Navbar } from '@/components/layout/Navbar';
import { PlaybackController } from '@/components/layout/PlaybackController';
import { EEGProvider } from '@/lib/contexts/EEGContext';

const inter = Inter({ subsets: ['latin'] });

export const metadata: Metadata = {
  title: 'NeuroViz - BCI Data Visualization Platform',
  description: 'Professional EEG data analysis and visualization',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className={inter.className}>
        <Navbar />
        <main className="min-h-screen bg-gray-50 pb-24">
          <EEGProvider>
            {children}
            <PlaybackController />
          </EEGProvider>
        </main>
      </body>
    </html>
  );
}
