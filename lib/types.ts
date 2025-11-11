// RealGreen API Response Types
export interface ProgramProductionBySalesPerson {
  employeeID: string | null;
  employeeName: string | null;
  sales: number;
  grossAmount: number;
  netAmount: number;
}

export interface CancelStatistic {
  reason: string;
  count: number;
  revenue: number;
  customerId?: string;
  employeeId?: string;
  employeeName?: string;
}

export interface Employee {
  employeeID: string;
  firstName: string;
  lastName: string;
  fullName?: string;
}

// Dashboard Data Types
export interface TimeframeMetrics {
  salesCount: number;
  salesRevenue: number;
  cancelCount: number;
  cancelRevenue: number;
}

export interface SalesCancelsData {
  today: TimeframeMetrics;
  thisWeek: TimeframeMetrics;
  thisMonth: TimeframeMetrics;
  yearToDate: TimeframeMetrics;
  lastRefresh: string;
}

export interface CancelReasonData {
  reasons: Array<{
    reasonType: string;
    technician: string;
    count: number;
    revenue: number;
  }>;
  lastRefresh: string;
}

export interface CancelAttributionData {
  byReason: {
    reasonName: string;
    reasonCode: number;
    totalCount: number;
    technicianBreakdown: {
      technicianId: string;
      technicianName: string;
      count: number;
    }[];
  }[];
  byTechnician: {
    technicianId: string;
    technicianName: string;
    totalCancels: number;
    reasonBreakdown: {
      reasonName: string;
      reasonCode: number;
      count: number;
    }[];
  }[];
  summary: {
    totalCancels: number;
    totalReasons: number;
    totalTechnicians: number;
    mostCommonReason: string;
    techWithMostCancels: string;
  };
}

// API Error Response
export interface APIError {
  error: string;
  message: string;
  statusCode: number;
}

// Timeframe Types
export type Timeframe = 'today' | 'week' | 'month' | 'ytd';
