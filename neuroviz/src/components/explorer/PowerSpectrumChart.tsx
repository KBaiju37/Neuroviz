'use client';

import { useMemo } from 'react';
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';
import { useEEG } from '@/lib/contexts/EEGContext';
import { calculatePSD } from '@/lib/dsp';

export function PowerSpectrumChart() {
  const { data, currentTimeIndex, filters } = useEEG();

  const psdDataArea = useMemo(() => {
    if (!data) return [];
    
    const channels = Object.keys(data.channels);
    if (channels.length === 0) return [];
    
    // Calculate PSD for the first selected channel (or first available)
    const ch = channels[0];
    const signal = data.channels[ch] || [];
    
    // Use a window of 2 seconds for spectral resolution
    const windowSize = data.samplingRate * 2;
    const start = Math.max(0, currentTimeIndex - Math.floor(windowSize / 2));
    const end = Math.min(signal.length, start + windowSize);
    let windowData = signal.slice(start, end);
    
    if (windowData.length < 64) return [];

    const { frequencies, power } = calculatePSD(windowData, data.samplingRate);
    
    // Format for Recharts, limited to 0-60Hz
    return frequencies
      .map((f: number, i: number) => ({ freq: parseFloat(f.toFixed(1)), power: parseFloat(power[i].toFixed(2)) }))
      .filter((d: { freq: number; power: number }) => d.freq <= 60);
  }, [data, currentTimeIndex]);

  if (!data) {
    return (
      <div className="h-[250px] w-full flex flex-col items-center justify-center text-gray-400 border-2 border-dashed border-gray-200 rounded-xl bg-gray-50/50">
        <p className="text-sm font-medium">Waiting for EEG dataset</p>
      </div>
    );
  }

  return (
    <div className="w-full h-[250px] pt-4">
      <h3 className="text-sm font-semibold mb-4 text-gray-700 text-center uppercase tracking-wider">Power Spectral Density (PSD)</h3>
      <ResponsiveContainer width="100%" height="85%">
        <LineChart data={psdDataArea} margin={{ top: 5, right: 20, bottom: 20, left: 0 }}>
          <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E5E7EB" />
          <XAxis 
            dataKey="freq" 
            tick={{ fontSize: 11, fill: '#6B7280' }} 
            label={{ value: 'Frequency (Hz)', position: 'insideBottom', offset: -10, fontSize: 10 }}
          />
          <YAxis 
            tick={{ fontSize: 11, fill: '#6B7280' }} 
            label={{ value: 'dB/Hz', angle: -90, position: 'insideLeft', fontSize: 10 }}
          />
          <Tooltip 
            formatter={(val: unknown) => [`${Number(val).toFixed(2)} dB/Hz`, 'Power']} 
            contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgba(0,0,0,0.1)' }}
          />
          <Line 
            type="monotone" 
            dataKey="power" 
            stroke="#3b82f6" 
            strokeWidth={2} 
            dot={false} 
            isAnimationActive={false}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
