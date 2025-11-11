'use client';

import React, { useState, useEffect } from 'react';
import { Card, Text, BarChart } from '@tremor/react';
import { SalesCancelsData, Timeframe } from '@/lib/types';
import { formatCurrency, formatNumber } from '@/lib/utils';

interface SalesCancelsSectionProps {
  data: SalesCancelsData;
}

interface ChartDataPoint {
  date: string;
  'Sales Revenue': number;
  'Cancel Revenue': number;
  'Net Revenue': number;
}

// Custom tooltip component for the chart
const CustomTooltip = ({
  payload,
  active,
  label
}: {
  payload: any;
  active: boolean | undefined;
  label: any;
}) => {
  if (!active || !payload || payload.length === 0) return null;

  // Color mapping for each category
  const colorMap: Record<string, string> = {
    'Sales Revenue': 'bg-emerald-500',
    'Cancel Revenue': 'bg-rose-500',
  };

  return (
    <div className="rounded-lg border-2 border-gray-900 bg-white p-4 shadow-2xl">
      {/* Date label */}
      <p className="mb-3 text-sm font-bold text-gray-900">
        {label}
      </p>

      {/* Data items */}
      <div className="space-y-2">
        {payload.map((item: any, idx: number) => (
          <div key={idx} className="flex items-center justify-between gap-4">
            <div className="flex items-center gap-2">
              <span className={`h-3 w-3 shrink-0 rounded-sm ${colorMap[item.dataKey] || 'bg-gray-500'}`} />
              <span className="text-sm font-medium text-gray-900">
                {item.dataKey}
              </span>
            </div>
            <span className="text-sm font-bold text-gray-900">
              {formatCurrency(item.value)}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
};

export default function SalesCancelsSection({ data }: SalesCancelsSectionProps) {
  const [selectedTimeframe, setSelectedTimeframe] = useState<Timeframe>('month');
  const [chartData, setChartData] = useState<ChartDataPoint[]>([]);
  const [chartLoading, setChartLoading] = useState(true);

  useEffect(() => {
    // Fetch chart data for timeframe comparison
    setChartLoading(true);
    fetch('/api/dashboard/sales-cancels-chart')
      .then((res) => res.json())
      .then((data) => {
        console.log('📊 Received chart data from API:', data);

        // Transform for Tremor format
        const transformed = data.map((item: any) => ({
          date: item.date,
          'Sales Revenue': item.salesRevenue,
          'Cancel Revenue': item.cancelRevenue,
          'Net Revenue': item.netRevenue,
        }));

        console.log('📊 Transformed chart data:', transformed);

        setChartData(transformed);
        setChartLoading(false);
      })
      .catch((err) => {
        console.error('❌ Error fetching chart data:', err);
        setChartLoading(false);
      });
  }, []);

  const timeframeMap: Record<Timeframe, { salesCount: number; salesRevenue: number; cancelCount: number; cancelRevenue: number }> = {
    today: data.today,
    week: data.thisWeek,
    month: data.thisMonth,
    ytd: data.yearToDate,
  };

  const currentData = timeframeMap[selectedTimeframe];
  const netRevenue = currentData.salesRevenue - currentData.cancelRevenue;
  const winRate = currentData.salesCount + currentData.cancelCount > 0
    ? Math.round((currentData.salesCount / (currentData.salesCount + currentData.cancelCount)) * 100)
    : 0;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h2 className="text-2xl font-bold text-gray-900">Sales vs Cancels Performance</h2>
      </div>

      {/* Tab Navigation */}
      <div className="border-b border-gray-200">
        <nav className="-mb-px flex space-x-8">
          {(['today', 'week', 'month', 'ytd'] as Timeframe[]).map((timeframe) => {
            const labels: Record<Timeframe, string> = {
              today: 'Today',
              week: 'This Week',
              month: 'This Month',
              ytd: 'Year to Date',
            };
            const isSelected = selectedTimeframe === timeframe;

            return (
              <button
                key={timeframe}
                onClick={() => setSelectedTimeframe(timeframe)}
                className={`
                  py-4 px-1 border-b-2 font-medium text-sm transition-colors
                  ${isSelected
                    ? 'border-blue-500 text-blue-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                  }
                `}
              >
                {labels[timeframe]}
              </button>
            );
          })}
        </nav>
      </div>

      {/* KPI Cards - Horizontal Layout */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {/* Sales Revenue Card */}
        <Card decoration="top" decorationColor="emerald" className="bg-white">
          <Text className="text-gray-600 text-sm font-medium">Sales Revenue</Text>
          <div className="mt-2">
            <p className="text-2xl font-bold text-emerald-600">{formatCurrency(currentData.salesRevenue)}</p>
            <p className="text-xs text-gray-500 mt-1">{formatNumber(currentData.salesCount)} accounts</p>
          </div>
        </Card>

        {/* Cancel Revenue Card */}
        <Card decoration="top" decorationColor="rose" className="bg-white">
          <Text className="text-gray-600 text-sm font-medium">Cancel Revenue</Text>
          <div className="mt-2">
            <p className="text-2xl font-bold text-rose-600">{formatCurrency(currentData.cancelRevenue)}</p>
            <p className="text-xs text-gray-500 mt-1">{formatNumber(currentData.cancelCount)} accounts</p>
          </div>
        </Card>
      </div>

      {/* Chart - Last 6 Months */}
      <Card className="bg-white">
        <div className="bg-white relative">
          <h3 className="text-lg font-semibold text-gray-900 mb-6">Revenue Performance - Last 6 Months</h3>
          {chartLoading ? (
            <div className="h-80 flex items-center justify-center bg-gray-50 rounded">
              <div className="flex flex-col items-center">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mb-2"></div>
                <div className="text-gray-500 text-sm">Loading chart data...</div>
              </div>
            </div>
          ) : chartData.length === 0 ? (
            <div className="h-80 flex items-center justify-center bg-gray-50 rounded">
              <div className="text-gray-500">No chart data available</div>
            </div>
          ) : (
            <div className="relative bg-white">
              <style dangerouslySetInnerHTML={{__html: `
                /* Hide Tremor's legend skeleton loader */
                .tremor-Legend-root,
                ol.tremor-Legend-list,
                li.tremor-LegendItem-root {
                  display: none !important;
                }
              `}} />
              <BarChart
                className="h-80"
                data={chartData}
                index="date"
                categories={['Sales Revenue', 'Cancel Revenue']}
                colors={['green', 'red']}
                valueFormatter={(value) => formatCurrency(value)}
                yAxisWidth={90}
                showLegend={true}
                showGridLines={true}
                showAnimation={false}
                stack={false}
                relative={false}
                allowDecimals={false}
                enableLegendSlider={false}
                autoMinValue={true}
                customTooltip={CustomTooltip}
              />
            </div>
          )}
        </div>
      </Card>
    </div>
  );
}
