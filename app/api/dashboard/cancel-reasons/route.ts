import { NextResponse } from 'next/server';
import { realGreenClient } from '@/lib/realgreenClient';
import { dashboardCache, CACHE_KEYS } from '@/lib/cache';
import { CancelReasonData } from '@/lib/types';

export async function GET() {
  try {
    // Check cache first
    const cached = dashboardCache.get<CancelReasonData>(CACHE_KEYS.CANCEL_REASONS);
    if (cached) {
      return NextResponse.json(cached);
    }

    // Fetch cancel statistics and employee data
    const [cancelStats, employees] = await Promise.all([
      realGreenClient.getCancelStatisticsByReason('YearToDate'),
      realGreenClient.getEmployees().catch(() => []), // Gracefully handle if employees endpoint fails
    ]);

    // Build employee map for quick lookup
    const employeeMap = new Map<string, string>();
    if (Array.isArray(employees)) {
      employees.forEach((emp: any) => {
        const id = emp.employeeID || emp.id;
        const name = emp.fullName || `${emp.firstName || ''} ${emp.lastName || ''}`.trim() || emp.name;
        if (id) {
          employeeMap.set(id, name);
        }
      });
    }

    // Process cancel statistics
    let reasons: Array<{
      reasonType: string;
      technician: string;
      count: number;
      revenue: number;
    }> = [];

    if (Array.isArray(cancelStats)) {
      // Group by reason and technician
      const grouped: Map<string, { count: number; revenue: number }> = new Map();

      cancelStats.forEach((stat: any) => {
        const reason = stat.reason || stat.cancelReason || 'Unknown Reason';
        const techId = stat.employeeId || stat.technicianId || stat.salesPersonId;
        const techName = techId && employeeMap.has(techId)
          ? employeeMap.get(techId)!
          : stat.employeeName || stat.technicianName || 'Unassigned';

        const key = `${reason}|${techName}`;
        const existing = grouped.get(key) || { count: 0, revenue: 0 };

        grouped.set(key, {
          count: existing.count + 1,
          revenue: existing.revenue + (stat.revenue || stat.amount || 0),
        });
      });

      // Convert to array
      reasons = Array.from(grouped.entries()).map(([key, value]) => {
        const [reasonType, technician] = key.split('|');
        return {
          reasonType,
          technician,
          count: value.count,
          revenue: value.revenue,
        };
      });
    } else if (typeof cancelStats === 'object' && cancelStats !== null) {
      // Handle if API returns an object instead of array
      Object.entries(cancelStats).forEach(([reason, data]: [string, any]) => {
        if (typeof data === 'object' && data.count !== undefined) {
          reasons.push({
            reasonType: reason,
            technician: data.technician || 'Unassigned',
            count: data.count || 0,
            revenue: data.revenue || 0,
          });
        }
      });
    }

    // Sort by count descending
    reasons.sort((a, b) => b.count - a.count);

    const cancelReasonData: CancelReasonData = {
      reasons,
      lastRefresh: new Date().toISOString(),
    };

    // Cache the result
    dashboardCache.set(CACHE_KEYS.CANCEL_REASONS, cancelReasonData);

    return NextResponse.json(cancelReasonData);
  } catch (error) {
    console.error('Error fetching cancel reasons data:', error);
    return NextResponse.json(
      { error: 'Failed to fetch cancel reasons data', message: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    );
  }
}
