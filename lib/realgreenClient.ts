import { ProgramProductionBySalesPerson, CancelStatistic, Employee } from './types';

const REALGREEN_API_KEY = process.env.REALGREEN_API_KEY || '';
const REALGREEN_BASE_URL = process.env.REALGREEN_BASE_URL || 'https://saapi.realgreen.com';

interface RealGreenRequestOptions {
  method?: 'GET' | 'POST';
  body?: any;
}

class RealGreenClient {
  private apiKey: string;
  private baseUrl: string;

  constructor(apiKey: string, baseUrl: string) {
    this.apiKey = apiKey;
    this.baseUrl = baseUrl;
  }

  private async request<T>(endpoint: string, options: RealGreenRequestOptions = {}): Promise<T> {
    const { method = 'GET', body } = options;

    const url = `${this.baseUrl}${endpoint}`;

    const headers: Record<string, string> = {
      'apiKey': this.apiKey,
      'Content-Type': 'application/json',
    };

    const requestOptions: RequestInit = {
      method,
      headers,
      cache: 'no-store',
    };

    if (body && method === 'POST') {
      requestOptions.body = JSON.stringify(body);
    }

    try {
      const response = await fetch(url, requestOptions);

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`RealGreen API Error: ${response.status} - ${errorText}`);
      }

      // Check if response has content before trying to parse JSON
      const text = await response.text();
      if (!text || text.trim().length === 0) {
        console.warn(`Empty response from ${endpoint}, returning empty array`);
        return [] as T;
      }

      try {
        const data = JSON.parse(text);
        return data as T;
      } catch (parseError) {
        console.error(`Failed to parse JSON from ${endpoint}:`, text.substring(0, 100));
        throw new Error(`Invalid JSON response from ${endpoint}`);
      }
    } catch (error) {
      console.error(`Error calling RealGreen API endpoint ${endpoint}:`, error);
      throw error;
    }
  }

  // Get production data by sales person
  // DEPRECATED: This method doesn't work correctly - use getProductionBySalesPersonByDateRange instead
  async getProductionBySalesPerson(startDate?: Date, endDate?: Date): Promise<ProgramProductionBySalesPerson[]> {
    const params = new URLSearchParams();
    if (startDate) {
      params.append('startDate', startDate.toISOString());
    }
    if (endDate) {
      params.append('endDate', endDate.toISOString());
    }

    const endpoint = `/Reporting/Production/BySalesPerson${params.toString() ? `?${params.toString()}` : ''}`;
    return this.request<ProgramProductionBySalesPerson[]>(endpoint);
  }

  // Get production data by sales person with DateRange parameter (RECOMMENDED)
  // DateRange: Today, Yesterday, WeekToDate, MonthToDate, YearToDate, LastYear, Custom
  async getProductionBySalesPersonByDateRange(dateRange: string = 'YearToDate'): Promise<ProgramProductionBySalesPerson[]> {
    return this.request<ProgramProductionBySalesPerson[]>(`/Reporting/Production/BySalesPerson?DoneDateRange=${dateRange}`);
  }

  // Get cancel statistics by reason
  // DateRange: Today, Yesterday, WeekToDate, MonthToDate, YearToDate, LastYearToDateLastYear, LastYear, Custom
  async getCancelStatisticsByReason(dateRange: string = 'YearToDate'): Promise<any> {
    return this.request<any>(`/Reporting/CancelStatisticsByReason?DateRange=${dateRange}`);
  }

  // Get new sales and cancels data
  // DateRange: Today, Yesterday, WeekToDate, MonthToDate, YearToDate, LastYearToDateLastYear, LastYear, Custom
  // Returns: { salesCount, salesDollar, cancelCount, cancelDollar }
  async getNewSaleCancels(dateRange: string = 'YearToDate', startDate?: Date, endDate?: Date): Promise<any> {
    const body: any = {
      soldDateRange: dateRange,
      cancelDateRange: dateRange,
    };

    // If custom dates are provided and dateRange is Custom, add custom date range objects
    // Note: RealGreen API expects nested objects with minValue/maxValue properties
    if (dateRange === 'Custom' && startDate && endDate) {
      // Format as ISO 8601 date-time string
      // Start of day: 00:00:00, End of day: 23:59:59
      const startDateTime = new Date(startDate);
      startDateTime.setHours(0, 0, 0, 0);

      const endDateTime = new Date(endDate);
      endDateTime.setHours(23, 59, 59, 999);

      const startDateStr = startDateTime.toISOString();
      const endDateStr = endDateTime.toISOString();

      body.customSoldDateRange = {
        minValue: startDateStr,
        maxValue: endDateStr,
      };
      body.customCancelDateRange = {
        minValue: startDateStr,
        maxValue: endDateStr,
      };

      console.log('🔧 Custom date range body (correct format):', JSON.stringify(body, null, 2));
    }

    return this.request<any>('/Reporting/Financial/NewSaleCancels', {
      method: 'POST',
      body,
    });
  }

  // Get employees list
  async getEmployees(): Promise<any[]> {
    try {
      const employees = await this.request<any[]>('/Employee/Simple');
      // If we got an empty array, try the fallback endpoint
      if (!employees || employees.length === 0) {
        console.log('Empty response from /Employee/Simple, trying /Employee endpoint');
        return this.request<any[]>('/Employee');
      }
      return employees;
    } catch (error) {
      console.error('Error fetching employees from /Employee/Simple, trying /Employee endpoint:', error);
      try {
        return await this.request<any[]>('/Employee');
      } catch (fallbackError) {
        console.error('Error fetching employees from /Employee endpoint:', fallbackError);
        return []; // Return empty array as last resort
      }
    }
  }

  // Get sales by employee
  // DateRange: Today, Yesterday, WeekToDate, MonthToDate, YearToDate, LastYearToDateLastYear, LastYear, Custom
  async getSalesByEmployee(dateRange: string = 'YearToDate'): Promise<any> {
    return this.request<any>(`/Reporting/Sales/ByEmployee?DateRange=${dateRange}`);
  }

  // Get cancel reasons list
  async getCancelReasons(): Promise<any[]> {
    return this.request<any[]>('/CancelReason');
  }

  // Search programs (for finding cancelled programs)
  async searchPrograms(params: {
    Status?: string;
    cancelDateMinValue?: string;
    cancelDateMaxValue?: string;
  }): Promise<any[]> {
    const queryParams = new URLSearchParams();
    if (params.Status) queryParams.append('Status', params.Status);
    if (params.cancelDateMinValue) queryParams.append('cancelDateMinValue', params.cancelDateMinValue);
    if (params.cancelDateMaxValue) queryParams.append('cancelDateMaxValue', params.cancelDateMaxValue);

    return this.request<any[]>(`/Program/Search?${queryParams.toString()}`);
  }

  // Search services (for finding last service before cancel)
  async searchServices(params: {
    ProgramID?: string;
    CustomerNumber?: string;
    dateCompletedMaxValue?: string;
  }): Promise<any[]> {
    const queryParams = new URLSearchParams();
    if (params.ProgramID) queryParams.append('ProgramID', params.ProgramID);
    if (params.CustomerNumber) queryParams.append('CustomerNumber', params.CustomerNumber);
    if (params.dateCompletedMaxValue) queryParams.append('dateCompletedMaxValue', params.dateCompletedMaxValue);

    return this.request<any[]>(`/Service/Search?${queryParams.toString()}`);
  }
}

// Export singleton instance
export const realGreenClient = new RealGreenClient(REALGREEN_API_KEY, REALGREEN_BASE_URL);

export default RealGreenClient;
