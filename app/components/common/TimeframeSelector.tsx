'use client';

import React from 'react';

interface TimeframeSelectorProps {
  timeframes: string[];
  selected: string;
  onChange: (timeframe: string) => void;
}

export default function TimeframeSelector({ timeframes, selected, onChange }: TimeframeSelectorProps) {
  return (
    <div className="flex space-x-2 mb-4">
      {timeframes.map((timeframe) => (
        <button
          key={timeframe}
          onClick={() => onChange(timeframe)}
          className={`px-4 py-2 rounded-md font-medium transition-colors ${
            selected === timeframe
              ? 'bg-blue-600 text-white'
              : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
          }`}
        >
          {timeframe}
        </button>
      ))}
    </div>
  );
}
