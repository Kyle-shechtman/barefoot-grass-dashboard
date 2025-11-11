import { NextResponse } from 'next/server';
import { realGreenClient } from '@/lib/realgreenClient';
import { dashboardCache, CACHE_KEYS } from '@/lib/cache';

export interface ChartDataPoint {
  date: string;
  salesRevenue: number;
  cancelRevenue: number;
  netRevenue: number;
}

export async function GET() {
  try {
    // Check cache first
    const cacheKey = `${CACHE_KEYS.SALES_CANCELS}_chart`;
    const cached = dashboardCache.get<ChartDataPoint[]>(cacheKey);
    if (cached) {
      return NextResponse.json(cached);
    }

    // FOCUSED TEST: Try to get just August 2025 data with Custom date range
    console.log('🧪 FOCUSED TEST: Trying to fetch August 2025 specifically...');

    try {
      // August 2025: 08/01/2025 to 08/31/2025
      const augustStart = new Date(2025, 7, 1); // Month is 0-indexed, so 7 = August
      const augustEnd = new Date(2025, 7, 31);

      console.log('📅 Attempting to fetch August 2025:', {
        startDate: augustStart.toISOString(),
        endDate: augustEnd.toISOString(),
        startDateFormatted: `${augustStart.getMonth() + 1}/${augustStart.getDate()}/${augustStart.getFullYear()}`,
        endDateFormatted: `${augustEnd.getMonth() + 1}/${augustEnd.getDate()}/${augustEnd.getFullYear()}`,
      });

      const augustData = await realGreenClient.getNewSaleCancels('Custom', augustStart, augustEnd);

      console.log('✅ SUCCESS! August 2025 data received:', augustData);

      // If we got here, Custom dates work! Let's try all 6 months
      const chartData: ChartDataPoint[] = [];
      const now = new Date();

      for (let i = 5; i >= 0; i--) {
        const monthDate = new Date(now.getFullYear(), now.getMonth() - i, 1);
        const startOfMonth = new Date(monthDate.getFullYear(), monthDate.getMonth(), 1);
        const endOfMonth = new Date(monthDate.getFullYear(), monthDate.getMonth() + 1, 0);
        const monthLabel = monthDate.toLocaleDateString('en-US', { month: 'short', year: 'numeric' });

        const monthData = await realGreenClient.getNewSaleCancels('Custom', startOfMonth, endOfMonth);

        chartData.push({
          date: monthLabel,
          salesRevenue: monthData?.salesDollar || 0,
          cancelRevenue: monthData?.cancelDollar || 0,
          netRevenue: (monthData?.salesDollar || 0) - (monthData?.cancelDollar || 0),
        });
      }

      console.log('📊 All 6 months fetched successfully:', chartData);

      // Cache the result
      dashboardCache.set(cacheKey, chartData);

      return NextResponse.json(chartData);
    } catch (innerError) {
      console.error('Error in test approach:', innerError);
      throw innerError;
    }
  } catch (error) {
    console.error('Error fetching chart data:', error);
    return NextResponse.json(
      { error: 'Failed to fetch chart data', message: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    );
  }
}
