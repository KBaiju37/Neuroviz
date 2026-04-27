'use client';

import { useMemo } from 'react';
import { useEEG } from '@/lib/contexts/EEGContext';
import { calculatePSD } from '@/lib/dsp';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';

interface BandsOverTimeChartProps {
  selectedChannels: string[];
  height?: number | string;
}

export function BandsOverTimeChart({ selectedChannels, height = 300 }: BandsOverTimeChartProps) {
  const { data, currentTimeIndex } = useEEG();

  const chartData = useMemo(() => {
    if (!data || selectedChannels.length === 0) return [];

    const ch = selectedChannels[0];
    const signal = data.channels[ch] || [];
    const samplingRate = data.samplingRate;

    // We want to show a history of 20 seconds
    const historySeconds = 20;
    const windowSize = samplingRate; // 1s window
    const stepSize = Math.floor(samplingRate / 2); // 0.5s step

    const result = [];
    const endPos = currentTimeIndex;
    const startPos = Math.max(0, endPos - samplingRate * historySeconds);

    for (let p = startPos; p < endPos; p += stepSize) {
      if (p + windowSize > signal.length) continue;
      
      const windowData = signal.slice(p, p + windowSize);
      if (windowData.length < windowSize / 2) continue;

      const { frequencies, power } = calculatePSD(windowData, samplingRate);
      
      const bands = {
        time: parseFloat(data.timestamp[p].toFixed(1)),
        Delta: 0,
        Theta: 0,
        Alpha: 0,
        Beta: 0,
        Gamma: 0
      };

      frequencies.forEach((f, i) => {
        // Convert dB to linear power for summation
        const pwr = Math.pow(10, power[i] / 10);
        if (f >= 0.5 && f < 4) bands.Delta += pwr;
        else if (f >= 4 && f < 8) bands.Theta += pwr;
        else if (f >= 8 && f < 13) bands.Alpha += pwr;
        else if (f >= 13 && f < 30) bands.Beta += pwr;
        else if (f >= 30 && f < 45) bands.Gamma += pwr;
      });

      // Round for display
      bands.Delta = parseFloat(bands.Delta.toFixed(2));
      bands.Theta = parseFloat(bands.Theta.toFixed(2));
      bands.Alpha = parseFloat(bands.Alpha.toFixed(2));
      bands.Beta = parseFloat(bands.Beta.toFixed(2));
      bands.Gamma = parseFloat(bands.Gamma.toFixed(2));
      
      result.push(bands);
    }

    return result;
  }, [data, selectedChannels, currentTimeIndex]);

  if (!data || selectedChannels.length === 0) {
    return (
      <div className="flex items-center justify-center h-full bg-gray-50 border rounded-lg text-gray-500">
        Waiting for EEG data...
      </div>
    );
  }

  return (
    <div className="w-full h-full flex flex-col pt-2" style={{ height: typeof height === 'number' ? `${height}px` : height }}>
      <h3 className="text-sm font-semibold mb-2 text-gray-700 text-center uppercase tracking-wider">
        Frequency Band Power over Time ({selectedChannels[0]})
      </h3>
      <div className="flex-1 min-h-0">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={chartData} margin={{ top: 5, right: 30, left: 10, bottom: 5 }}>
            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E5E7EB" />
            <XAxis 
              dataKey="time" 
              tick={{ fontSize: 10, fill: '#6B7280' }}
              label={{ value: 'Time (s)', position: 'insideBottom', offset: -5, fontSize: 10, fill: '#6B7280' }}
            />
            <YAxis 
              tick={{ fontSize: 10, fill: '#6B7280' }}
              label={{ value: 'Power (μV²)', angle: -90, position: 'insideLeft', offset: 10, fontSize: 10, fill: '#6B7280' }}
            />
            <Tooltip 
              contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgba(0,0,0,0.1)' }}
            />
            <Legend verticalAlign="top" height={36} iconType="circle" wrapperStyle={{ fontSize: '10px' }} />
            <Line type="monotone" dataKey="Delta" stroke="#ef4444" dot={false} strokeWidth={2} isAnimationActive={false} />
            <Line type="monotone" dataKey="Theta" stroke="#f59e0b" dot={false} strokeWidth={2} isAnimationActive={false} />
            <Line type="monotone" dataKey="Alpha" stroke="#10b981" dot={false} strokeWidth={2} isAnimationActive={false} />
            <Line type="monotone" dataKey="Beta" stroke="#3b82f6" dot={false} strokeWidth={2} isAnimationActive={false} />
            <Line type="monotone" dataKey="Gamma" stroke="#8b5cf6" dot={false} strokeWidth={2} isAnimationActive={false} />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
