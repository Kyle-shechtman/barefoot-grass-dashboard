'use client';

import React, { useState, useEffect } from 'react';
import { Card, Text } from '@tremor/react';
import { formatCurrency, formatNumber } from '@/lib/utils';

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

interface ProductionData {
  weekToDate: TimeframeData;
  monthToDate: TimeframeData;
  yearToDate: TimeframeData;
}

type Timeframe = 'weekToDate' | 'monthToDate' | 'yearToDate';

const timeframeLabels: Record<Timeframe, string> = {
  weekToDate: 'Week-to-Date',
  monthToDate: 'Month-to-Date',
  yearToDate: 'Year-to-Date'
};

export default function ProductionTechSection() {
  const [data, setData] = useState<ProductionData | null>(null);
  const [loading, setLoading] = useState(true);
  const [selectedTimeframe, setSelectedTimeframe] = useState<Timeframe>('monthToDate');
  const [showAllTechs, setShowAllTechs] = useState(false);

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        const response = await fetch('/api/dashboard/production-by-tech');
        if (!response.ok) throw new Error('Failed to fetch data');
        const result = await response.json();
        setData(result);
      } catch (error) {
        console.error('Error fetching production data:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  if (loading) {
    return (
      <div className="bg-white rounded-lg shadow p-6">
        <div className="animate-pulse space-y-4">
          <div className="h-8 bg-gray-200 rounded w-1/3"></div>
          <div className="h-64 bg-gray-200 rounded"></div>
        </div>
      </div>
    );
  }

  if (!data) {
    return (
      <div className="bg-white rounded-lg shadow p-6">
        <Text>Unable to load production data</Text>
      </div>
    );
  }

  const currentData = data[selectedTimeframe];
  const topTechnicians = currentData.technicians.slice(0, 10);
  const displayTechnicians = showAllTechs ? currentData.technicians : topTechnicians;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white rounded-lg shadow p-6">
        <h2 className="text-2xl font-bold text-gray-900 mb-4">
          Production by Technician
        </h2>

        {/* Timeframe Tabs */}
        <div className="flex space-x-1 border-b border-gray-200 mb-6">
          {(Object.keys(timeframeLabels) as Timeframe[]).map((timeframe) => (
            <button
              key={timeframe}
              onClick={() => {
                setSelectedTimeframe(timeframe);
                setShowAllTechs(false);
              }}
              className={`px-4 py-2 text-sm font-medium transition-colors ${
                selectedTimeframe === timeframe
                  ? 'text-blue-600 border-b-2 border-blue-600'
                  : 'text-gray-500 hover:text-gray-700'
              }`}
            >
              {timeframeLabels[timeframe]}
            </button>
          ))}
        </div>

        {/* Company Totals Summary Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
          <Card decoration="top" decorationColor="slate">
            <Text className="text-sm text-gray-500">Company Total Revenue</Text>
            <p className="text-2xl font-bold text-gray-900 mt-2">
              {formatCurrency(currentData.companyTotal)}
            </p>
          </Card>
          <Card decoration="top" decorationColor="slate">
            <Text className="text-sm text-gray-500">Total Services</Text>
            <p className="text-2xl font-bold text-gray-900 mt-2">
              {formatNumber(currentData.totalServices)}
            </p>
          </Card>
          <Card decoration="top" decorationColor="slate">
            <Text className="text-sm text-gray-500">Active Technicians</Text>
            <p className="text-2xl font-bold text-gray-900 mt-2">
              {currentData.technicians.length}
            </p>
          </Card>
        </div>

        {/* Data Table */}
        <div>
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-lg font-semibold text-gray-900">
              Detailed Breakdown
            </h3>
            {currentData.technicians.length > 10 && (
              <button
                onClick={() => setShowAllTechs(!showAllTechs)}
                className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 rounded-md hover:bg-gray-200 transition-colors"
              >
                {showAllTechs ? 'Show Top 10' : `Show All ${currentData.technicians.length}`}
              </button>
            )}
          </div>

          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Rank
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Technician
                  </th>
                  <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Services
                  </th>
                  <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Net Revenue
                  </th>
                  <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Avg per Service
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {displayTechnicians.map((tech, index) => {
                  const avgPerService = tech.sales > 0 ? tech.netAmount / tech.sales : 0;
                  return (
                    <tr key={tech.employeeID || index} className="hover:bg-gray-50">
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {index + 1}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                        {tech.employeeName || 'Unknown'}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 text-right">
                        {formatNumber(tech.sales)}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-semibold text-gray-900 text-right">
                        {formatCurrency(tech.netAmount)}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 text-right">
                        {formatCurrency(avgPerService)}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
              <tfoot className="bg-gray-50">
                <tr className="font-bold">
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900" colSpan={2}>
                    TOTAL
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 text-right">
                    {formatNumber(currentData.totalServices)}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 text-right">
                    {formatCurrency(currentData.companyTotal)}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 text-right">
                    {formatCurrency(currentData.companyTotal / currentData.totalServices)}
                  </td>
                </tr>
              </tfoot>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
