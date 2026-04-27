'use client';

import { useEEG } from '@/lib/contexts/EEGContext';
import { calculateStats } from '@/lib/dsp';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Download } from 'lucide-react';
import { useMemo } from 'react';

export function StatsPanel({ selectedChannels }: { selectedChannels: string[] }) {
  const { data, currentTimeIndex } = useEEG();

  const channelStats = useMemo(() => {
    if (!data || selectedChannels.length === 0) return [];
    
    const stats = selectedChannels.map(ch => {
      const signal = data.channels[ch] || [];
      // Calculate stats for current 1s window around playback
      const windowSamples = data.samplingRate;
      const start = Math.max(0, currentTimeIndex - Math.floor(windowSamples / 2));
      const end = Math.min(signal.length, start + windowSamples);
      const windowData = signal.slice(start, end);
      
      return {
        name: ch,
        ...calculateStats(windowData)
      };
    });
    
    return stats;
  }, [data, selectedChannels, currentTimeIndex]);

  const exportCSV = () => {
    if (channelStats.length === 0) return;
    
    const headers = ['Channel', 'Mean', 'StdDev', 'RMS', 'Min', 'Max'];
    const rows = channelStats.map(s => [s.name, s.mean, s.std, s.rms, s.min, s.max].join(','));
    const csv = [headers.join(','), ...rows].join('\n');
    
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `neuroviz-stats-${new Date().toISOString()}.csv`;
    a.click();
  };

  if (!data || selectedChannels.length === 0) return null;

  return (
    <Card className="shadow-sm border-gray-100 overflow-hidden">
      <CardHeader className="py-3 bg-gray-50/50 flex flex-row items-center justify-between">
        <CardTitle className="text-sm font-semibold text-gray-700 uppercase tracking-wider">Window Statistics (1s)</CardTitle>
        <Button variant="outline" size="sm" onClick={exportCSV} className="h-8 text-[10px] uppercase font-bold">
          <Download className="w-3 h-3 mr-1" />
          Export Stats
        </Button>
      </CardHeader>
      <CardContent className="p-0">
        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left">
            <thead className="bg-gray-50 text-gray-500 font-medium">
              <tr>
                <th className="px-4 py-2 border-b">Channel</th>
                <th className="px-4 py-2 border-b">Mean</th>
                <th className="px-4 py-2 border-b">Std Dev</th>
                <th className="px-4 py-2 border-b">RMS</th>
                <th className="px-4 py-2 border-b">Min/Max</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {channelStats.map(stat => (
                <tr key={stat.name} className="hover:bg-blue-50/30 transition-colors">
                  <td className="px-4 py-2 font-bold text-blue-600">{stat.name}</td>
                  <td className="px-4 py-2 font-mono">{stat.mean}</td>
                  <td className="px-4 py-2 font-mono">{stat.std}</td>
                  <td className="px-4 py-2 font-mono">{stat.rms}</td>
                  <td className="px-4 py-2 font-mono text-gray-500">
                    {stat.min} / {stat.max}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </CardContent>
    </Card>
  );
}
