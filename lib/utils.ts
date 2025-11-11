import {
  startOfDay,
  startOfWeek,
  startOfMonth,
  startOfYear,
  endOfDay,
  isWithinInterval,
  parseISO
} from 'date-fns';

// Date helper functions for timeframe filtering
export function getTimeframeStart(timeframe: 'today' | 'week' | 'month' | 'ytd'): Date {
  const now = new Date();

  switch (timeframe) {
    case 'today':
      return startOfDay(now);
    case 'week':
      return startOfWeek(now, { weekStartsOn: 0 }); // Sunday
    case 'month':
      return startOfMonth(now);
    case 'ytd':
      return startOfYear(now);
    default:
      return startOfDay(now);
  }
}

export function getTimeframeEnd(): Date {
  return endOfDay(new Date());
}

// Check if a date string is within a timeframe
export function isInTimeframe(dateString: string, timeframe: 'today' | 'week' | 'month' | 'ytd'): boolean {
  try {
    const date = parseISO(dateString);
    const start = getTimeframeStart(timeframe);
    const end = getTimeframeEnd();

    return isWithinInterval(date, { start, end });
  } catch (error) {
    console.error('Error parsing date:', dateString, error);
    return false;
  }
}

// Format currency
export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount);
}

// Format number with commas
export function formatNumber(num: number): string {
  return new Intl.NumberFormat('en-US').format(num);
}

// Format date for display
export function formatDate(date: Date | string): string {
  const d = typeof date === 'string' ? new Date(date) : date;
  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  }).format(d);
}

// Calculate percentage change
export function calculatePercentChange(current: number, previous: number): number {
  if (previous === 0) return current > 0 ? 100 : 0;
  return ((current - previous) / previous) * 100;
}

// Sort array by property
export function sortBy<T>(array: T[], key: keyof T, order: 'asc' | 'desc' = 'desc'): T[] {
  return [...array].sort((a, b) => {
    const aVal = a[key];
    const bVal = b[key];

    if (typeof aVal === 'number' && typeof bVal === 'number') {
      return order === 'asc' ? aVal - bVal : bVal - aVal;
    }

    if (typeof aVal === 'string' && typeof bVal === 'string') {
      return order === 'asc'
        ? aVal.localeCompare(bVal)
        : bVal.localeCompare(aVal);
    }

    return 0;
  });
}

// Group array by property
export function groupBy<T>(array: T[], key: keyof T): Record<string, T[]> {
  return array.reduce((groups, item) => {
    const groupKey = String(item[key]);
    if (!groups[groupKey]) {
      groups[groupKey] = [];
    }
    groups[groupKey].push(item);
    return groups;
  }, {} as Record<string, T[]>);
}
