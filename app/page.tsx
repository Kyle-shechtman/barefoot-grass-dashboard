'use client';

import React, { useEffect, useState } from 'react';
import SalesCancelsSection from './components/SalesCancelsSection';
import CancelReasonSection from './components/CancelReasonSection';
import ProductionTechSection from './components/ProductionTechSection';
import LoadingState from './components/common/LoadingState';
import ErrorState from './components/common/ErrorState';
import { SalesCancelsData } from '@/lib/types';
import { formatDate } from '@/lib/utils';

export default function Dashboard() {
  const [salesCancelsData, setSalesCancelsData] = useState<SalesCancelsData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [lastRefresh, setLastRefresh] = useState<string | null>(null);

  const fetchData = async () => {
    setLoading(true);
    setError(null);

    try {
      const salesCancelsRes = await fetch('/api/dashboard/sales-cancels');

      if (!salesCancelsRes.ok) {
        throw new Error('Failed to fetch dashboard data');
      }

      const salesCancels = await salesCancelsRes.json();

      setSalesCancelsData(salesCancels);
      setLastRefresh(salesCancels.lastRefresh || new Date().toISOString());
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An unknown error occurred');
      console.error('Error fetching dashboard data:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-100 flex items-center justify-center">
        <LoadingState message="Loading dashboard data..." />
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gray-100 flex items-center justify-center">
        <ErrorState message={error} onRetry={fetchData} />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-100">
      {/* Header */}
      <header className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Barefoot Grass Dashboard</h1>
              <p className="text-sm text-gray-600 mt-1">Live Performance Metrics</p>
            </div>
            <div className="text-right">
              <p className="text-xs text-gray-500">Last Updated</p>
              <p className="text-sm font-medium text-gray-700">
                {lastRefresh ? formatDate(lastRefresh) : 'N/A'}
              </p>
              <button
                onClick={fetchData}
                className="mt-2 px-3 py-1 text-xs bg-blue-600 text-white rounded hover:bg-blue-700 transition-colors"
              >
                Refresh Data
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="space-y-6">
          {/* Sales vs Cancels Section */}
          {salesCancelsData && <SalesCancelsSection data={salesCancelsData} />}

          {/* Cancel Reason Section */}
          <CancelReasonSection />

          {/* Production by Technician Section */}
          <ProductionTechSection />
        </div>
      </main>

      {/* Footer */}
      <footer className="bg-white border-t border-gray-200 mt-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <p className="text-center text-sm text-gray-500">
            Barefoot Grass Lawn Care Company - Dashboard v1.0
          </p>
        </div>
      </footer>
    </div>
  );
}
