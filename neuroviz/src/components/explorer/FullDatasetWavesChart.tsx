'use client';

import { useMemo } from 'react';
import { useEEG } from '@/lib/contexts/EEGContext';
import { bandpassFilter } from '@/lib/dsp';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

interface FullDatasetWavesChartProps {
  selectedChannels: string[];
}

const BANDS = [
  { name: 'Gamma', low: 30, high: 45, color: '#8b5cf6' },
  { name: 'Beta', low: 13, high: 30, color: '#3b82f6' },
  { name: 'Alpha', low: 8, high: 13, color: '#10b981' },
  { name: 'Theta', low: 4, high: 8, color: '#f59e0b' },
  { name: 'Delta', low: 0.5, high: 4, color: '#ef4444' },
];

export function FullDatasetWavesChart({ selectedChannels }: FullDatasetWavesChartProps) {
  const { data } = useEEG();

  const chartData = useMemo(() => {
    if (!data || selectedChannels.length === 0) return [];

    const ch = selectedChannels[0];
    const signal = data.channels[ch] || [];
    const samplingRate = data.samplingRate;
    const timestamps = data.timestamp;

    // To prevent performance issues with large datasets, downsample for display
    const maxPoints = 3000;
    const step = Math.max(1, Math.floor(signal.length / maxPoints));
    
    // Perform bandpass filtering on the original signal first
    const filteredSignals = BANDS.map(band => ({
      name: band.name,
      signal: bandpassFilter(signal, band.low, band.high, samplingRate),
      color: band.color
    }));

    const result = [];
    for (let i = 0; i < signal.length; i += step) {
      if (i >= timestamps.length) break;
      
      const row: any = { time: parseFloat(timestamps[i].toFixed(2)) };
      filteredSignals.forEach((fs, idx) => {
        // Offset each band to stack them vertically
        // Gamma is highest (top), Delta is lowest (bottom)
        // We'll give each band a vertical offset to separate tracks
        const offset = (filteredSignals.length - 1 - idx) * 60;
        row[fs.name] = (fs.signal[i] || 0) + offset;
      });
      result.push(row);
    }

    return result;
  }, [data, selectedChannels]);

  if (!data || selectedChannels.length === 0) {
    return (
      <div className="flex items-center justify-center h-full bg-gray-50 border rounded-lg text-gray-500 min-h-[400px]">
        No data selected for wave decomposition.
      </div>
    );
  }

  return (
    <div className="w-full h-[600px] flex flex-col pt-4">
      <h3 className="text-sm font-semibold mb-6 text-gray-700 text-center uppercase tracking-wider">
        Full Dataset Wave Decomposition ({selectedChannels[0]})
      </h3>
      <div className="flex-1 min-h-0">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={chartData} margin={{ top: 5, right: 30, left: 10, bottom: 5 }}>
            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#F3F4F6" />
            <XAxis 
              dataKey="time" 
              tick={{ fontSize: 10, fill: '#9CA3AF' }}
              label={{ value: 'Time (s)', position: 'insideBottom', offset: -5, fontSize: 10, fill: '#6B7280' }}
            />
            <YAxis hide domain={['auto', 'auto']} />
            <Tooltip 
              formatter={(value: any, name: any) => {
                if (typeof name !== 'string') return [value, name];
                const bandIdx = BANDS.findIndex(b => b.name === name);
                const offset = (BANDS.length - 1 - bandIdx) * 60;
                return [(value - offset).toFixed(2) + ' μV', name];
              }}
              contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1)' }}
            />
            {BANDS.map(band => (
              <Line 
                key={band.name}
                type="monotone" 
                dataKey={band.name} 
                stroke={band.color} 
                dot={false} 
                strokeWidth={1.2} 
                isAnimationActive={false} 
              />
            ))}
          </LineChart>
        </ResponsiveContainer>
      </div>
      <div className="flex justify-center flex-wrap gap-4 mt-4 pb-2">
        {[...BANDS].reverse().map(band => (
          <div key={band.name} className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-sm" style={{ backgroundColor: band.color }}></div>
            <span className="text-[10px] font-bold text-gray-500 uppercase tracking-wide">{band.name} ({band.low}-{band.high}Hz)</span>
          </div>
        ))}
      </div>
    </div>
  );
}
