'use client';

import { useEEG } from '@/lib/contexts/EEGContext';
import { calculatePSD } from '@/lib/dsp';
import { useMemo, useEffect, useRef } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

interface SpectrogramProps {
  selectedChannels: string[];
  showHeader?: boolean;
  height?: number;
}

export function Spectrogram({ selectedChannels, showHeader = true, height = 150 }: SpectrogramProps) {
  const { data, currentTimeIndex } = useEEG();
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const spectrogramData = useMemo(() => {
    if (!data || selectedChannels.length === 0) return null;
    
    const ch = selectedChannels[0];
    const signal = data.channels[ch] || [];
    
    // We want to show a history of the last 10 seconds
    const historySeconds = 10;
    const windowSize = data.samplingRate; // 1s window for each vertical slice
    const stepSize = Math.floor(data.samplingRate / 4); // 0.25s overlap
    
    const slices = [];
    const endPos = currentTimeIndex;
    const startPos = Math.max(0, endPos - data.samplingRate * historySeconds);
    
    for (let p = startPos; p < endPos; p += stepSize) {
      const windowData = signal.slice(p, p + windowSize);
      if (windowData.length < windowSize / 2) continue;
      
      const { power } = calculatePSD(windowData, data.samplingRate);
      // Freqs 0-50Hz
      slices.push(power.slice(0, 50));
    }
    
    return slices;
  }, [data, selectedChannels, currentTimeIndex]);

  useEffect(() => {
    if (!spectrogramData || !canvasRef.current) return;
    
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    
    const width = canvas.width;
    const h = canvas.height;
    ctx.clearRect(0, 0, width, h);
    
    const nSlices = spectrogramData.length;
    if (nSlices === 0) return;
    
    const nFreqs = spectrogramData[0].length;
    const cellWidth = width / nSlices;
    const cellHeight = h / nFreqs;
    
    spectrogramData.forEach((slice, x) => {
      slice.forEach((p, y) => {
        // Map power (-40 to 40) to color
        const val = Math.max(0, Math.min(255, (p + 40) * 3));
        ctx.fillStyle = `rgb(${val}, ${val/2}, ${255-val})`;
        // Flip y for frequency (high at top)
        ctx.fillRect(x * cellWidth, h - (y + 1) * cellHeight, cellWidth + 0.5, cellHeight + 0.5);
      });
    });
  }, [spectrogramData]);

  if (!data || selectedChannels.length === 0) return null;

  const content = (
    <div className="p-4 pt-1">
      {showHeader && (
        <h3 className="text-sm font-semibold text-gray-700 uppercase tracking-wider mb-4 text-center">
          Time-Frequency Spectrogram (10s window: {selectedChannels[0]})
        </h3>
      )}
      <div className="relative w-full overflow-hidden flex bg-gray-900 rounded-lg" style={{ height: `${height}px` }}>
        {/* Y-axis labels */}
        <div className="w-8 flex flex-col justify-between text-[10px] text-gray-400 py-1 px-1 border-r border-gray-800">
          <span>50Hz</span>
          <span>25Hz</span>
          <span>0Hz</span>
        </div>
        <canvas 
          ref={canvasRef} 
          width={800} 
          height={height} 
          className="flex-1 w-full h-full cursor-crosshair"
        />
      </div>
      <div className="flex justify-between mt-2 text-[10px] text-gray-500 px-8">
        <span>-10s</span>
        <span>Time</span>
        <span>Now</span>
      </div>
    </div>
  );

  if (!showHeader) return content;

  return (
    <Card className="shadow-sm border-gray-100">
      <CardContent className="p-0">
        {content}
      </CardContent>
    </Card>
  );
}
