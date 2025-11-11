import { NextResponse } from 'next/server';
import { realGreenClient } from '@/lib/realgreenClient';
import { dashboardCache, CACHE_KEYS } from '@/lib/cache';

export async function GET(request: Request) {
  try {
    // Get date range from query params
    const { searchParams } = new URL(request.url);
    const startDateParam = searchParams.get('startDate');
    const endDateParam = searchParams.get('endDate');

    // Default to current month if no dates provided
    const now = new Date();
    const startDate = startDateParam
      ? new Date(startDateParam)
      : new Date(now.getFullYear(), now.getMonth(), 1);
    const endDate = endDateParam
      ? new Date(endDateParam)
      : new Date(now.getFullYear(), now.getMonth() + 1, 0, 23, 59, 59);

    // Set time boundaries
    startDate.setHours(0, 0, 0, 0);
    endDate.setHours(23, 59, 59, 999);

    // Create cache key based on date range
    const cacheKey = `${CACHE_KEYS.CANCEL_ATTRIBUTION}_${startDate.toISOString()}_${endDate.toISOString()}`;

    // Check cache first
    const cached = dashboardCache.get(cacheKey);
    if (cached) {
      return NextResponse.json(cached);
    }

    // Step 1: Get all canceled programs in date range
    const allPrograms = await realGreenClient.searchPrograms({
      cancelDateMinValue: startDate.toISOString(),
      cancelDateMaxValue: endDate.toISOString(),
    });

    const canceledPrograms = allPrograms.filter((p: any) => p.cancelCode && p.cancelDate);

    if (canceledPrograms.length === 0) {
      const emptyResponse = {
        byReason: [],
        byTechnician: [],
        summary: {
          totalCancels: 0,
          totalReasons: 0,
          totalTechnicians: 0,
          mostCommonReason: 'N/A',
          techWithMostCancels: 'N/A',
        },
        lastRefresh: new Date().toISOString(),
      };
      dashboardCache.set(cacheKey, emptyResponse);
      return NextResponse.json(emptyResponse);
    }

    // Step 2: Get cancel reasons for lookups
    const cancelReasons = await realGreenClient.getCancelReasons();

    // Build cancel reason lookup map
    const cancelReasonMap = new Map(
      cancelReasons.map((r: any) => [
        r.id,
        r.reason || r.cancelDescription || r.description || r.name || `Code ${r.id}`
      ])
    );

    // Step 3: For each canceled program, find the last service and technician
    const cancelData = new Map(); // reasonCode -> Map(techId -> count)

    for (let i = 0; i < canceledPrograms.length; i++) {
      const program = canceledPrograms[i];
      const cancelCode = program.cancelCode;
      const cancelDate = program.cancelDate;
      const programId = program.id;

      let techName = 'Unknown';

      try {
        // Find services for this program before cancellation
        const services = await realGreenClient.searchServices({
          ProgramID: String(programId),
          dateCompletedMaxValue: cancelDate,
        });

        // Get the most recent service - try both dateCompleted and doneDate
        if (services && services.length > 0) {
          const sortedServices = services
            .filter((s: any) => s.dateCompleted || s.doneDate)
            .sort((a: any, b: any) => {
              const dateA = new Date(a.dateCompleted || a.doneDate).getTime();
              const dateB = new Date(b.dateCompleted || b.doneDate).getTime();
              return dateB - dateA;
            });

          if (sortedServices.length > 0) {
            const lastService = sortedServices[0];

            // Extract technician name directly from doneByEmployees array
            if (Array.isArray(lastService.doneByEmployees) && lastService.doneByEmployees.length > 0) {
              const tech = lastService.doneByEmployees[0];
              techName = tech.employeeName || 'Unknown';
            }
          }
        }
      } catch (error) {
        console.error(`Error fetching services for program ${programId}:`, error);
      }

      // Store in our data structure using techName as key (since we have the name directly)
      if (!cancelData.has(cancelCode)) {
        cancelData.set(cancelCode, new Map());
      }
      const techMap = cancelData.get(cancelCode);
      techMap.set(techName, (techMap.get(techName) || 0) + 1);
    }

    // Step 4: Build response structure

    const byReason: any[] = [];
    cancelData.forEach((techMap: any, reasonCode: any) => {
      const technicianBreakdown: any[] = [];
      techMap.forEach((count: any, techName: any) => {
        technicianBreakdown.push({
          technicianId: techName, // Using name as ID since we have it directly
          technicianName: techName,
          count,
        });
      });
      technicianBreakdown.sort((a, b) => b.count - a.count);

      byReason.push({
        reasonCode,
        reasonName: cancelReasonMap.get(reasonCode) || `Code ${reasonCode}`,
        totalCount: technicianBreakdown.reduce((sum, t) => sum + t.count, 0),
        technicianBreakdown,
      });
    });
    byReason.sort((a, b) => b.totalCount - a.totalCount);

    // Build by-technician view
    const techTotals = new Map();
    cancelData.forEach((techMap: any, reasonCode: any) => {
      techMap.forEach((count: any, techName: any) => {
        if (!techTotals.has(techName)) {
          techTotals.set(techName, new Map());
        }
        techTotals.get(techName).set(reasonCode, count);
      });
    });

    const byTechnician: any[] = [];
    techTotals.forEach((reasonMap: any, techName: any) => {
      const reasonBreakdown: any[] = [];
      reasonMap.forEach((count: any, reasonCode: any) => {
        reasonBreakdown.push({
          reasonCode,
          reasonName: cancelReasonMap.get(reasonCode) || `Code ${reasonCode}`,
          count,
        });
      });
      reasonBreakdown.sort((a, b) => b.count - a.count);

      byTechnician.push({
        technicianId: techName, // Using name as ID
        technicianName: techName,
        totalCancels: reasonBreakdown.reduce((sum, r) => sum + r.count, 0),
        reasonBreakdown,
      });
    });
    byTechnician.sort((a, b) => b.totalCancels - a.totalCancels);

    const summary = {
      totalCancels: canceledPrograms.length,
      totalReasons: byReason.length,
      totalTechnicians: byTechnician.length,
      mostCommonReason: byReason[0]?.reasonName || 'N/A',
      techWithMostCancels: byTechnician[0]?.technicianName || 'N/A',
    };

    const response = {
      byReason,
      byTechnician,
      summary,
      lastRefresh: new Date().toISOString(),
    };

    // Cache the result with date-specific key
    dashboardCache.set(cacheKey, response);

    return NextResponse.json(response);
  } catch (error) {
    console.error('Error in cancel attribution:', error);
    return NextResponse.json(
      {
        error: 'Failed to fetch cancel attribution data',
        message: error instanceof Error ? error.message : 'Unknown error',
      },
      { status: 500 }
    );
  }
}
