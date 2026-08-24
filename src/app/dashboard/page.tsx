import React, { Suspense } from 'react';
import DashboardClient from './DashboardClient';

export default function DashboardPage() {
  return (
    <Suspense
      fallback={
        <div
          style={{
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            height: '100vh',
            background: '#f8fafc',
            color: '#64748b',
            fontFamily: "'Outfit', sans-serif",
            fontWeight: 700,
          }}
        >
          Loading Dashboard...
        </div>
      }
    >
      <DashboardClient />
    </Suspense>
  );
}
