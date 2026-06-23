import './globals.css';
import Providers from './providers';
import React from 'react';

export const metadata = {
  title: 'LifeOS AI - Personal Life Prediction & Decision Engine',
  description: 'Analyze your life KPIs, predict academic performance, job readiness, financial futures, and simulate decisions with AI predictions.',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="bg-background text-foreground antialiased selection:bg-accentCyan/30 selection:text-white">
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
