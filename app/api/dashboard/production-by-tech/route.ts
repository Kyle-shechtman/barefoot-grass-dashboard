import { NextResponse } from 'next/server';
import { realGreenClient } from '@/lib/realgreenClient';
import { dashboardCache } from '@/lib/cache';

const CACHE_KEY = 'dashboard:production-by-tech';

interface TechnicianProduction {
  employeeID: string | null;
  employeeName: string | null;
  sales: number;
  netAmount: number;
}

interface TimeframeData {
  technicians: TechnicianProduction[];
  companyTotal: number;
  totalServices: number;
}

interface ProductionResponse {
  weekToDate: TimeframeData;
  monthToDate: TimeframeData;
  yearToDate: TimeframeData;
}

export async function GET() {
  try {
    // Check cache first
    const cached = dashboardCache.get<ProductionResponse>(CACHE_KEY);
    if (cached) {
      return NextResponse.json(cached);
    }

    console.log('📅 Fetching production data for different timeframes...');

    // Use DoneDateRange parameter (same as Sales vs Cancels endpoint)
    // This is the correct way to filter by timeframe
    const [weekData, monthData, yearData] = await Promise.all([
      realGreenClient.getProductionBySalesPersonByDateRange('WeekToDate'),
      realGreenClient.getProductionBySalesPersonByDateRange('MonthToDate'),
      realGreenClient.getProductionBySalesPersonByDateRange('YearToDate')
    ]);

    console.log('📊 Raw API Response Counts:');
    console.log('Week:', weekData.length, 'records');
    console.log('Month:', monthData.length, 'records');
    console.log('Year:', yearData.length, 'records');

    // Process and sort data for each timeframe
    const processTimeframeData = (data: any[]): TimeframeData => {
      const technicians = data
        .filter(item => {
          // Filter out empty names and "Conversion" which tracks program sales, not service production
          if (!item.employeeName || item.employeeName.trim() === '') return false;
          if (item.employeeName.toLowerCase() === 'conversion') return false;
          return true;
        })
        .map(item => ({
          employeeID: item.employeeID,
          employeeName: item.employeeName,
          sales: item.sales || 0,
          netAmount: item.netAmount || 0
        }))
        .sort((a, b) => b.netAmount - a.netAmount); // Sort by highest revenue first

      const companyTotal = technicians.reduce((sum, tech) => sum + tech.netAmount, 0);
      const totalServices = technicians.reduce((sum, tech) => sum + tech.sales, 0);

      return {
        technicians,
        companyTotal,
        totalServices
      };
    };

    const response: ProductionResponse = {
      weekToDate: processTimeframeData(weekData),
      monthToDate: processTimeframeData(monthData),
      yearToDate: processTimeframeData(yearData)
    };

    // Cache for 24 hours
    dashboardCache.set(CACHE_KEY, response);

    return NextResponse.json(response);
  } catch (error) {
    console.error('Error fetching production by technician:', error);
    return NextResponse.json(
      { error: 'Failed to fetch production data' },
      { status: 500 }
    );
  }
}
