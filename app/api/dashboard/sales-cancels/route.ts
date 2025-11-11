import { NextResponse } from 'next/server';
import { realGreenClient } from '@/lib/realgreenClient';
import { dashboardCache, CACHE_KEYS } from '@/lib/cache';
import { SalesCancelsData, TimeframeMetrics } from '@/lib/types';

export async function GET() {
  try {
    // Check cache first
    const cached = dashboardCache.get<SalesCancelsData>(CACHE_KEYS.SALES_CANCELS);
    if (cached) {
      return NextResponse.json(cached);
    }

    // Fetch data for different timeframes using the NewSaleCancels endpoint
    // This endpoint returns { salesCount, salesDollar, cancelCount, cancelDollar }
    const [todayData, weekData, monthData, ytdData] = await Promise.all([
      realGreenClient.getNewSaleCancels('Today'),
      realGreenClient.getNewSaleCancels('WeekToDate'),
      realGreenClient.getNewSaleCancels('MonthToDate'),
      realGreenClient.getNewSaleCancels('YearToDate'),
    ]);

    // Helper function to transform API response to our format
    const transformData = (data: any): TimeframeMetrics => {
      if (!data) {
        return { salesCount: 0, salesRevenue: 0, cancelCount: 0, cancelRevenue: 0 };
      }

      return {
        salesCount: data.salesCount || 0,
        salesRevenue: data.salesDollar || 0,
        cancelCount: data.cancelCount || 0,
        cancelRevenue: data.cancelDollar || 0,
      };
    };

    // Build response data
    const salesCancelsData: SalesCancelsData = {
      today: transformData(todayData),
      thisWeek: transformData(weekData),
      thisMonth: transformData(monthData),
      yearToDate: transformData(ytdData),
      lastRefresh: new Date().toISOString(),
    };

    // Cache the result
    dashboardCache.set(CACHE_KEYS.SALES_CANCELS, salesCancelsData);

    return NextResponse.json(salesCancelsData);
  } catch (error) {
    console.error('Error fetching sales/cancels data:', error);
    return NextResponse.json(
      { error: 'Failed to fetch sales/cancels data', message: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    );
  }
}
