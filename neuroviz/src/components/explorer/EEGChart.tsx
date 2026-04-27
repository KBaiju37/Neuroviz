'use client';

import { useMemo } from 'react';
import { useEEG } from '@/lib/contexts/EEGContext';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, ReferenceLine } from 'recharts';
import { EEGData } from '@/lib/types';
import { notchFilter } from '@/lib/dsp';

interface EEGChartProps {
  data: EEGData | null;
  selectedChannels: string[];
  height?: number | string;
}

export function EEGChart({ data, selectedChannels, height = '100%' }: EEGChartProps) {
  const { currentTimeIndex, filters } = useEEG();

  const chartData = useMemo(() => {
    if (!data) return [];
    
    const formatted: Record<string, number | string>[] = [];
    const windowSize = 500; // number of samples to show
    const startIdx = Math.max(0, currentTimeIndex - Math.floor(windowSize * 0.8));
    const endIdx = Math.min(data.timestamp.length, startIdx + windowSize);
    
    // For filtering, we might need a longer buffer to avoid edge effects
    // but for the chart, we filter the displayed window.
    
    selectedChannels.forEach(ch => {
      let channelData = data.channels[ch]?.slice(startIdx, endIdx) ?? [];
      
      // Apply real filters if enabled
      if (filters.notch) {
        channelData = notchFilter(channelData, 50, data.samplingRate);
      }
      
      // Add to formatted rows
      for (let i = 0; i < channelData.length; i++) {
        const rowIdx = i;
        if (!formatted[rowIdx]) {
          formatted[rowIdx] = { time: parseFloat(data.timestamp[startIdx + i].toFixed(3)) };
        }
        formatted[rowIdx][ch] = parseFloat(channelData[i].toFixed(2));
      }
    });

    return formatted;
  }, [data, selectedChannels, currentTimeIndex, filters]);

  if (!data) {
    return (
      <div className="flex items-center justify-center h-full bg-gray-50 border rounded-lg text-gray-500 min-h-[400px]">
        No data loaded. Generate or upload EEG data.
      </div>
    );
  }

  const colors = ['#8884d8', '#82ca9d', '#ffc658', '#ff8042', '#a4de6c', '#d0ed57', '#8dd1e1'];

  return (
    <div className="w-full" style={{ height: typeof height === 'number' ? `${height}px` : height }}>
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={chartData} margin={{ top: 5, right: 20, bottom: 5, left: 0 }}>
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis 
            dataKey="time" 
            label={{ value: 'Time (s)', position: 'insideBottomRight', offset: -5 }} 
          />
          <YAxis 
            label={{ value: 'Amplitude (µV)', angle: -90, position: 'insideLeft', offset: 10 }}
          />
          <Tooltip />
          <Legend />
          {selectedChannels.map((ch, idx) => (
            <Line 
              key={ch} 
              type="monotone" 
              dataKey={ch} 
              stroke={colors[idx % colors.length]} 
              dot={false}
              isAnimationActive={false}
              strokeWidth={2}
            />
          ))}
          {data?.events?.map((ev, idx) => {
            const startIdx = Math.max(0, currentTimeIndex - Math.floor(500 * 0.8));
            const endIdx = startIdx + 500;
            const startTime = data.timestamp[startIdx];
            const endTime = data.timestamp[Math.min(data.timestamp.length - 1, endIdx)];
            
            if (ev.timestamp >= startTime && ev.timestamp <= endTime) {
              return (
                <ReferenceLine 
                  key={`ev-${idx}`} 
                  x={parseFloat(ev.timestamp.toFixed(3))} 
                  stroke="red" 
                  strokeDasharray="3 3"
                  label={{ value: ev.label, position: 'top', fill: 'red', fontSize: 10 }} 
                />
              );
            }
            return null;
          })}
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
