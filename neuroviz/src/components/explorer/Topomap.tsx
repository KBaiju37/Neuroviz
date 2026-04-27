'use client';

import { useEEG } from '@/lib/contexts/EEGContext';
import { calculatePSD } from '@/lib/dsp';
import { useMemo } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

// Standard 10-20 system coordinates (normalized 0-100)
const CHANNEL_COORDS: Record<string, { x: number; y: number }> = {
  'Fp1': { x: 30, y: 15 }, 'Fp2': { x: 70, y: 15 },
  'F7': { x: 10, y: 35 },  'F3': { x: 35, y: 35 },  'Fz': { x: 50, y: 35 },  'F4': { x: 65, y: 35 },  'F8': { x: 90, y: 35 },
  'T7': { x: 5, y: 55 },   'C3': { x: 35, y: 55 },  'Cz': { x: 50, y: 55 },  'C4': { x: 65, y: 55 },  'T8': { x: 95, y: 55 },
  'P7': { x: 10, y: 75 },  'P3': { x: 35, y: 75 },  'Pz': { x: 50, y: 75 },  'P4': { x: 65, y: 75 },  'P8': { x: 90, y: 75 },
  'O1': { x: 30, y: 90 },  'O2': { x: 70, y: 90 },
};

export function Topomap() {
  const { data, currentTimeIndex } = useEEG();

  const activityData = useMemo(() => {
    if (!data) return [];
    
    // Calculate RMS activity for each channel in the current 1s window
    const windowSize = data.samplingRate;
    const start = Math.max(0, currentTimeIndex - Math.floor(windowSize / 2));
    const end = Math.min(data.timestamp.length, start + windowSize);
    
    return Object.entries(data.channels).map(([ch, signal]) => {
      const window = signal.slice(start, end);
      const rms = Math.sqrt(window.reduce((a, b) => a + b*b, 0) / (window.length || 1));
      
      // Try to find normalized coordinates or generic grid
      let coords = CHANNEL_COORDS[ch];
      if (!coords) {
        // Fallback for generic letter columns A-S
        const index = ch.charCodeAt(0) - 65; // A=0, B=1...
        if (index >= 0 && index < 20) {
          coords = { x: 10 + (index % 5) * 20, y: 10 + Math.floor(index / 5) * 20 };
        } else {
          coords = { x: 50, y: 50 };
        }
      }
      
      return { name: ch, rms, x: coords.x, y: coords.y };
    });
  }, [data, currentTimeIndex]);

  if (!data) return null;

  // Max RMS for color scaling
  const maxRMS = Math.max(...activityData.map(d => d.rms), 1);

  return (
    <Card className="shadow-sm border-gray-100">
      <CardHeader className="py-3">
        <CardTitle className="text-sm font-semibold text-gray-700 uppercase tracking-wider">Topographic Scalp Activity</CardTitle>
      </CardHeader>
      <CardContent className="p-4 flex justify-center">
        <div className="relative w-[220px] h-[220px] bg-gray-50 rounded-full border-4 border-gray-100 shadow-inner">
          {/* Nose */}
          <div className="absolute top-[-10px] left-1/2 translate-x-1/2 w-4 h-6 bg-gray-100 rounded-t-full rotate-45" style={{ transform: 'translateX(-50%) rotate(0deg)' }}></div>
          
          {/* Brain Heat Nodes */}
          {activityData.map(node => {
            const intensity = Math.min(1, node.rms / maxRMS);
            return (
              <div 
                key={node.name}
                className="absolute w-8 h-8 -translate-x-1/2 -translate-y-1/2 rounded-full flex items-center justify-center transition-all duration-300 group"
                style={{ 
                  left: `${node.x}%`, 
                  top: `${node.y}%`,
                  backgroundColor: `rgba(59, 130, 246, ${0.1 + intensity * 0.9})`,
                  boxShadow: `0 0 ${intensity * 15}px rgba(59, 130, 246, ${intensity})`,
                  border: intensity > 0.5 ? '2px solid white' : 'none'
                }}
              >
                <span className="text-[8px] font-bold text-gray-800 drop-shadow-sm opacity-0 group-hover:opacity-100 transition-opacity">
                  {node.name}
                </span>
                {/* Core dot */}
                <div className="w-1.5 h-1.5 bg-white rounded-full"></div>
              </div>
            );
          })}
        </div>
      </CardContent>
    </Card>
  );
}
