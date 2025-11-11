'use client';

import React, { useState, useEffect } from 'react';
import { BarChart, DateRangePicker, DateRangePickerValue } from '@tremor/react';
import { format, subDays, startOfMonth, endOfMonth } from 'date-fns';

interface CancelAttributionData {
  byReason: Array<{
    reasonCode: number;
    reasonName: string;
    totalCount: number;
    technicianBreakdown: Array<{
      technicianId: string;
      technicianName: string;
      count: number;
    }>;
  }>;
  byTechnician: Array<{
    technicianId: string;
    technicianName: string;
    totalCancels: number;
    reasonBreakdown: Array<{
      reasonCode: number;
      reasonName: string;
      count: number;
    }>;
  }>;
  summary: {
    totalCancels: number;
    totalReasons: number;
    totalTechnicians: number;
    mostCommonReason: string;
    techWithMostCancels: string;
  };
}

type ViewMode = 'by-reason' | 'by-tech';
type DatePreset = 'this-month' | 'last-30' | 'last-90' | 'custom';

const REASON_COLORS: Record<string, { bg: string; badge: string }> = {
  'Price': { bg: 'bg-yellow-50 border-yellow-200', badge: 'bg-yellow-100 text-yellow-800' },
  'Service Quality': { bg: 'bg-red-50 border-red-200', badge: 'bg-red-100 text-red-800' },
  'Went To Competition': { bg: 'bg-blue-50 border-blue-200', badge: 'bg-blue-100 text-blue-800' },
  'Moving': { bg: 'bg-green-50 border-green-200', badge: 'bg-green-100 text-green-800' },
  'Deceased': { bg: 'bg-gray-50 border-gray-200', badge: 'bg-gray-100 text-gray-800' },
};

export default function CancelReasonSection() {
  const [viewMode, setViewMode] = useState<ViewMode>('by-reason');
  const [expandedItems, setExpandedItems] = useState<Set<string>>(new Set());
  const [data, setData] = useState<CancelAttributionData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [datePreset, setDatePreset] = useState<DatePreset>('this-month');
  const [dateRange, setDateRange] = useState<DateRangePickerValue>({
    from: startOfMonth(new Date()),
    to: endOfMonth(new Date()),
  });

  // Fetch data when date range changes
  useEffect(() => {
    const fetchData = async () => {
      if (!dateRange.from || !dateRange.to) return;

      setIsLoading(true);
      try {
        const params = new URLSearchParams({
          startDate: dateRange.from.toISOString(),
          endDate: dateRange.to.toISOString(),
        });

        const response = await fetch(`/api/dashboard/cancel-attribution?${params}`);
        const result = await response.json();
        setData(result);
      } catch (error) {
        console.error('Error fetching cancel attribution data:', error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchData();
  }, [dateRange]);

  const handlePresetClick = (preset: DatePreset) => {
    setDatePreset(preset);
    const now = new Date();

    switch (preset) {
      case 'this-month':
        setDateRange({ from: startOfMonth(now), to: endOfMonth(now) });
        break;
      case 'last-30':
        setDateRange({ from: subDays(now, 30), to: now });
        break;
      case 'last-90':
        setDateRange({ from: subDays(now, 90), to: now });
        break;
    }
  };

  const handleDateRangeChange = (value: DateRangePickerValue) => {
    setDateRange(value);
    setDatePreset('custom');
  };

  const toggleExpanded = (key: string) => {
    const newExpanded = new Set(expandedItems);
    if (newExpanded.has(key)) {
      newExpanded.delete(key);
    } else {
      newExpanded.add(key);
    }
    setExpandedItems(newExpanded);
  };

  const getReasonColor = (reason: string) => {
    return REASON_COLORS[reason]?.bg || 'bg-purple-50 border-purple-200';
  };

  const getReasonBadgeColor = (reason: string) => {
    return REASON_COLORS[reason]?.badge || 'bg-purple-100 text-purple-800';
  };

  const getWarningLevel = (tech: any): 'high' | 'medium' | 'low' => {
    const serviceQualityCancels = tech.reasonBreakdown.find(
      (r: any) => r.reasonName === 'Service Quality'
    )?.count || 0;

    if (serviceQualityCancels >= 5) return 'high';
    if (serviceQualityCancels >= 3) return 'medium';
    return 'low';
  };

  const formatDateRange = () => {
    if (!dateRange.from || !dateRange.to) return 'Select date range';
    return `${format(dateRange.from, 'MMM d, yyyy')} - ${format(dateRange.to, 'MMM d, yyyy')}`;
  };

  return (
    <div className="bg-white rounded-lg shadow p-6">
      {/* Header */}
      <div className="mb-6">
        <h2 className="text-xl font-bold text-gray-900 mb-2">
          Cancel Reason Classification + Technician Attribution
        </h2>
        <p className="text-sm text-gray-600">
          Analyze cancellations by reason and last technician who serviced the account
        </p>
      </div>

      {/* Date Range Controls */}
      <div className="mb-6 flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between">
        {/* Preset Buttons */}
        <div className="flex gap-2 flex-wrap">
          <button
            onClick={() => handlePresetClick('this-month')}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
              datePreset === 'this-month'
                ? 'bg-blue-600 text-white'
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
            }`}
          >
            This Month
          </button>
          <button
            onClick={() => handlePresetClick('last-30')}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
              datePreset === 'last-30'
                ? 'bg-blue-600 text-white'
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
            }`}
          >
            Last 30 Days
          </button>
          <button
            onClick={() => handlePresetClick('last-90')}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
              datePreset === 'last-90'
                ? 'bg-blue-600 text-white'
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
            }`}
          >
            Last 90 Days
          </button>
        </div>

        {/* Date Range Picker */}
        <div className="w-full sm:w-auto">
          <DateRangePicker
            value={dateRange}
            onValueChange={handleDateRangeChange}
            enableSelect={false}
            placeholder="Select date range"
            className="max-w-md"
          />
        </div>
      </div>

      {/* Loading State */}
      {isLoading && (
        <div className="flex items-center justify-center py-12">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
        </div>
      )}

      {/* Data Display */}
      {!isLoading && data && (
        <>
          {/* Summary Stats */}
          <div className="mb-6 grid grid-cols-2 md:grid-cols-5 gap-4">
            <div className="bg-gradient-to-br from-blue-50 to-blue-100 border border-blue-200 rounded-lg p-4">
              <p className="text-xs text-blue-600 font-semibold uppercase tracking-wide">Date Range</p>
              <p className="text-sm font-bold text-blue-900 mt-1">{formatDateRange()}</p>
            </div>
            <div className="bg-gradient-to-br from-indigo-50 to-indigo-100 border border-indigo-200 rounded-lg p-4">
              <p className="text-xs text-indigo-600 font-semibold uppercase tracking-wide">Total Cancels</p>
              <p className="text-3xl font-bold text-indigo-900 mt-1">{data.summary.totalCancels}</p>
            </div>
            <div className="bg-gradient-to-br from-purple-50 to-purple-100 border border-purple-200 rounded-lg p-4">
              <p className="text-xs text-purple-600 font-semibold uppercase tracking-wide">Reasons</p>
              <p className="text-3xl font-bold text-purple-900 mt-1">{data.summary.totalReasons}</p>
            </div>
            <div className="bg-gradient-to-br from-amber-50 to-amber-100 border border-amber-200 rounded-lg p-4">
              <p className="text-xs text-amber-600 font-semibold uppercase tracking-wide">Most Common</p>
              <p className="text-sm font-bold text-amber-900 mt-1 truncate" title={data.summary.mostCommonReason}>
                {data.summary.mostCommonReason}
              </p>
            </div>
            <div className="bg-gradient-to-br from-rose-50 to-rose-100 border border-rose-200 rounded-lg p-4">
              <p className="text-xs text-rose-600 font-semibold uppercase tracking-wide">Technicians</p>
              <p className="text-3xl font-bold text-rose-900 mt-1">{data.summary.totalTechnicians}</p>
            </div>
          </div>

          {/* View Mode Tabs */}
          <div className="mb-6 border-b border-gray-200">
            <nav className="-mb-px flex space-x-8">
              <button
                onClick={() => setViewMode('by-reason')}
                className={`py-4 px-1 border-b-2 font-medium text-sm transition-colors ${
                  viewMode === 'by-reason'
                    ? 'border-blue-500 text-blue-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                View by Reason
              </button>
              <button
                onClick={() => setViewMode('by-tech')}
                className={`py-4 px-1 border-b-2 font-medium text-sm transition-colors ${
                  viewMode === 'by-tech'
                    ? 'border-blue-500 text-blue-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                View by Technician
              </button>
            </nav>
          </div>

          {/* By Reason View */}
          {viewMode === 'by-reason' && (
            <div className="space-y-4">
              {data.byReason.length === 0 ? (
                <div className="text-center py-12 bg-gray-50 rounded-lg">
                  <p className="text-gray-500 text-sm">No cancellation data for the selected date range</p>
                </div>
              ) : (
                data.byReason.map((reason) => {
                  const isExpanded = expandedItems.has(`reason-${reason.reasonCode}`);
                  return (
                    <div
                      key={reason.reasonCode}
                      className={`border-2 rounded-lg overflow-hidden transition-all ${getReasonColor(reason.reasonName)}`}
                    >
                      <button
                        onClick={() => toggleExpanded(`reason-${reason.reasonCode}`)}
                        className="w-full px-5 py-4 flex items-center justify-between hover:bg-white/60 transition-colors"
                      >
                        <div className="flex items-center gap-3">
                          <span className={`px-3 py-1 rounded-full text-xs font-semibold ${getReasonBadgeColor(reason.reasonName)}`}>
                            {reason.reasonName}
                          </span>
                          <span className="text-lg font-bold text-gray-900">
                            {reason.totalCount} cancel{reason.totalCount !== 1 ? 's' : ''}
                          </span>
                        </div>
                        <svg
                          className={`w-5 h-5 text-gray-600 transition-transform ${isExpanded ? 'rotate-180' : ''}`}
                          fill="none"
                          stroke="currentColor"
                          viewBox="0 0 24 24"
                        >
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                        </svg>
                      </button>

                      {isExpanded && (
                        <div className="px-5 pb-4 bg-white/60">
                          <div className="text-xs font-semibold text-gray-600 mb-3 uppercase tracking-wide">
                            Technician Breakdown
                          </div>

                          <div className="mb-4 bg-white p-4 rounded-lg shadow-sm">
                            <BarChart
                              data={reason.technicianBreakdown.map((tech) => ({
                                name: tech.technicianName,
                                Cancels: tech.count,
                              }))}
                              index="name"
                              categories={['Cancels']}
                              colors={['blue']}
                              valueFormatter={(value) => `${value} cancel${value !== 1 ? 's' : ''}`}
                              yAxisWidth={48}
                              showAnimation={true}
                              showLegend={false}
                              showGridLines={true}
                              className="h-64"
                            />
                          </div>

                          <div className="space-y-2">
                            {reason.technicianBreakdown.map((tech) => (
                              <div
                                key={tech.technicianId}
                                className="flex items-center justify-between py-3 px-4 bg-white rounded-lg border border-gray-200 hover:shadow-sm transition-shadow"
                              >
                                <span className="font-medium text-gray-900">{tech.technicianName}</span>
                                <span className="text-sm font-bold text-gray-700 bg-gray-100 px-3 py-1 rounded-full">
                                  {tech.count}
                                </span>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })
              )}
            </div>
          )}

          {/* By Technician View */}
          {viewMode === 'by-tech' && (
            <div className="space-y-4">
              {data.byTechnician.length === 0 ? (
                <div className="text-center py-12 bg-gray-50 rounded-lg">
                  <p className="text-gray-500 text-sm">No cancellation data for the selected date range</p>
                </div>
              ) : (
                data.byTechnician.map((tech) => {
                  const isExpanded = expandedItems.has(`tech-${tech.technicianId}`);
                  const warningLevel = getWarningLevel(tech);
                  const serviceQualityCancels = tech.reasonBreakdown.find(
                    (r) => r.reasonName === 'Service Quality'
                  )?.count || 0;

                  return (
                    <div
                      key={tech.technicianId}
                      className={`border-2 rounded-lg overflow-hidden transition-all ${
                        warningLevel === 'high'
                          ? 'bg-red-50 border-red-300'
                          : warningLevel === 'medium'
                          ? 'bg-yellow-50 border-yellow-300'
                          : 'bg-gray-50 border-gray-200'
                      }`}
                    >
                      <button
                        onClick={() => toggleExpanded(`tech-${tech.technicianId}`)}
                        className="w-full px-5 py-4 flex items-center justify-between hover:bg-white/60 transition-colors"
                      >
                        <div className="flex items-center gap-3">
                          <span className="font-bold text-gray-900">{tech.technicianName}</span>
                          <span className="text-lg font-bold text-gray-700">
                            {tech.totalCancels} total
                          </span>
                          {serviceQualityCancels > 0 && (
                            <span
                              className={`px-3 py-1 rounded-full text-xs font-semibold ${
                                warningLevel === 'high'
                                  ? 'bg-red-200 text-red-900'
                                  : 'bg-yellow-200 text-yellow-900'
                              }`}
                            >
                              ⚠️ {serviceQualityCancels} Service Quality
                            </span>
                          )}
                        </div>
                        <svg
                          className={`w-5 h-5 text-gray-600 transition-transform ${isExpanded ? 'rotate-180' : ''}`}
                          fill="none"
                          stroke="currentColor"
                          viewBox="0 0 24 24"
                        >
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                        </svg>
                      </button>

                      {isExpanded && (
                        <div className="px-5 pb-4 bg-white/60">
                          <div className="text-xs font-semibold text-gray-600 mb-3 uppercase tracking-wide">
                            Cancel Reasons
                          </div>

                          <div className="mb-4 bg-white p-4 rounded-lg shadow-sm">
                            <BarChart
                              data={tech.reasonBreakdown.map((reason) => ({
                                name: reason.reasonName,
                                Cancels: reason.count,
                              }))}
                              index="name"
                              categories={['Cancels']}
                              colors={['red']}
                              valueFormatter={(value) => `${value} cancel${value !== 1 ? 's' : ''}`}
                              yAxisWidth={48}
                              showAnimation={true}
                              showLegend={false}
                              showGridLines={true}
                              className="h-64"
                            />
                          </div>

                          <div className="space-y-2">
                            {tech.reasonBreakdown.map((reason) => (
                              <div
                                key={reason.reasonCode}
                                className="flex items-center justify-between py-3 px-4 bg-white rounded-lg border border-gray-200 hover:shadow-sm transition-shadow"
                              >
                                <span className={`px-3 py-1 rounded-full text-xs font-semibold ${getReasonBadgeColor(reason.reasonName)}`}>
                                  {reason.reasonName}
                                </span>
                                <span className="text-sm font-bold text-gray-700 bg-gray-100 px-3 py-1 rounded-full">
                                  {reason.count}
                                </span>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })
              )}
            </div>
          )}
        </>
      )}
    </div>
  );
}
