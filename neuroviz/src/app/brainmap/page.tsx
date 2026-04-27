'use client';

import { useState, useEffect } from 'react';
import dynamic from 'next/dynamic';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Play, Square, Database, Activity } from 'lucide-react';
import { useEEG } from '@/lib/contexts/EEGContext';
import { calculatePSD } from '@/lib/dsp';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

const Brain3D = dynamic(() => import('@/components/brainmap/Brain3D').then(mod => mod.Brain3D), {
  ssr: false,
  loading: () => <div className="flex items-center justify-center h-full bg-gray-900 text-white min-h-[500px]">Loading 3D Engine...</div>
});

export default function BrainMapPage() {
  const { data, currentTimeIndex, isPlaying, setIsPlaying } = useEEG();
  const [activityLevels, setActivityLevels] = useState<Record<string, number>>({});
  const [selectedBand, setSelectedBand] = useState('full');
  
  const togglePlay = () => {
    setIsPlaying(!isPlaying);
  };

  useEffect(() => {
    if (!data) {
      let fallbackInterval: NodeJS.Timeout;
      if (isPlaying) {
        // Fallback random mock interval if play is hit without data
        fallbackInterval = setInterval(() => {
          const channels = ['Fp1', 'Fp2', 'Fz', 'Cz', 'Pz', 'F3', 'F4', 'C3', 'C4', 'P3', 'P4', 'O1', 'O2'];
          const levels: Record<string, number> = {};
          channels.forEach(ch => {
            levels[ch] = Math.random() * 60 + 10;
          });
          setActivityLevels(levels);
        }, 500);
      } else {
        setActivityLevels({});
      }
      return () => clearInterval(fallbackInterval);
    }

    // Rely on global currentTimeIndex
    const channels = Object.keys(data.channels);
    const newLevels: Record<string, number> = {};
    
    // Evaluate the signal energy over a timeframe window preceding current index
    const windowSize = data.samplingRate; // 1s window for FFT
    const startIdx = Math.max(0, currentTimeIndex - windowSize);
    
    channels.forEach(ch => {
      const signal = data.channels[ch];
      const windowData = signal.slice(startIdx, currentTimeIndex);
      if (windowData.length < 32) return;

      if (selectedBand === 'full') {
        const rms = Math.sqrt(windowData.reduce((a, b) => a + b*b, 0) / windowData.length);
        newLevels[ch] = Math.min(100, rms * 2);
      } else {
        const { frequencies, power } = calculatePSD(windowData, data.samplingRate);
        let bandPower = 0;
        let count = 0;
        
        const bands: Record<string, [number, number]> = {
          'delta': [0.5, 4], 'theta': [4, 8], 'alpha': [8, 13], 'beta': [13, 30], 'gamma': [30, 50]
        };
        const [low, high] = bands[selectedBand] || [0.5, 50];

        frequencies.forEach((f, i) => {
          if (f >= low && f <= high) {
            // Convert dB back to raw power for averaging
            bandPower += Math.pow(10, power[i] / 10);
            count++;
          }
        });
        
        const avgPower = count > 0 ? bandPower / count : 0;
        newLevels[ch] = Math.min(100, Math.sqrt(avgPower) * 5);
      }
    });
    
    setActivityLevels(newLevels);
  }, [currentTimeIndex, data, isPlaying, selectedBand]);

  const activeChannels = Object.entries(activityLevels)
    .filter(([_, level]) => level > 30)
    .sort((a, b) => b[1] - a[1])
    .map(([ch]) => ch);

  return (
    <div className="container mx-auto px-4 py-8 max-w-7xl">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
        <div>
          <h1 className="text-3xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-green-600 to-teal-600">
            3D Brain Mapping
          </h1>
          <p className="text-gray-600 mt-2">Real-time topographic visualization of brain activity upon standard 10-20 array.</p>
        </div>
        <Button 
          variant={isPlaying ? "destructive" : "default"} 
          onClick={togglePlay}
          className="w-full md:w-32 shadow-sm"
          disabled={!data}
        >
          {isPlaying ? (
            <><Square className="w-4 h-4 mr-2" /> Stop</>
          ) : (
            <><Play className="w-4 h-4 mr-2" /> Simulate</>
          )}
        </Button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 items-start">
        <div className="lg:col-span-3 order-last lg:order-first">
          <Card className="h-full border-gray-200 overflow-hidden bg-gray-950 rounded-2xl shadow-2xl relative">
            <div className="absolute top-6 right-6 z-10 flex flex-col gap-3">
              <Select value={selectedBand} onValueChange={setSelectedBand}>
                <SelectTrigger className="w-40 bg-black/40 border-gray-700 text-white backdrop-blur-md">
                  <SelectValue placeholder="Select frequency" />
                </SelectTrigger>
                <SelectContent className="bg-gray-900 border-gray-700 text-white">
                  <SelectItem value="full">Full Spectrum (RMS)</SelectItem>
                  <SelectItem value="delta">Delta (0.5-4 Hz)</SelectItem>
                  <SelectItem value="theta">Theta (4-8 Hz)</SelectItem>
                  <SelectItem value="alpha">Alpha (8-13 Hz)</SelectItem>
                  <SelectItem value="beta">Beta (13-30 Hz)</SelectItem>
                  <SelectItem value="gamma">Gamma (30-50 Hz)</SelectItem>
                </SelectContent>
              </Select>
              
              <div className="bg-black/40 p-3 rounded-lg border border-gray-700 backdrop-blur-md">
                <p className="text-[10px] text-gray-400 uppercase font-bold mb-2">Legend</p>
                <div className="flex flex-col gap-2">
                  <div className="flex items-center gap-2">
                    <div className="w-3 h-3 rounded-full bg-blue-500 shadow-[0_0_8px_rgba(59,130,246,0.8)]"></div>
                    <span className="text-[10px] text-gray-300">Baseline</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="w-3 h-3 rounded-full bg-yellow-400 shadow-[0_0_8px_rgba(250,204,21,0.8)]"></div>
                    <span className="text-[10px] text-gray-300">Moderate</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="w-3 h-3 rounded-full bg-red-500 shadow-[0_0_8px_rgba(239,68,68,0.8)]"></div>
                    <span className="text-[10px] text-gray-300">High Activity</span>
                  </div>
                </div>
              </div>
            </div>
            <CardContent className="p-0 h-full min-h-[600px]">
              <Brain3D activityLevels={activityLevels} />
            </CardContent>
          </Card>
        </div>
        <div className="col-span-1 space-y-4">
          <Card className="shadow-sm border-gray-200 bg-white/50 backdrop-blur">
            <CardHeader className="pb-4 border-b">
              <CardTitle className="text-xl text-gray-800">Activity Map</CardTitle>
              <CardDescription>Current electrode activation levels</CardDescription>
            </CardHeader>
            <CardContent className="pt-4">
              <ul className="space-y-2 max-h-[300px] overflow-y-auto pr-2">
                {!data && (
                  <div className="mb-4 p-3 bg-red-50 text-red-600 rounded text-xs flex items-start border border-red-100">
                    <Database className="w-4 h-4 mr-2 flex-shrink-0 mt-0.5" />
                    No global dataset loaded. Currently showing a random simulation. Visit the Data Explorer to upload real data.
                  </div>
                )}
                {Object.entries(activityLevels)
                  .sort((a, b) => b[1] - a[1])
                  .filter(([_, level]) => level > 10)
                  .map(([ch, level]) => (
                    <li key={ch} className="flex justify-between items-center text-sm py-2 border-b border-gray-100 last:border-0 hover:bg-gray-50 rounded px-3 transition-colors">
                      <span className="font-bold text-gray-700">{ch}</span>
                      <div className="flex items-center gap-2">
                        <div className="w-16 h-1.5 bg-gray-200 rounded-full overflow-hidden">
                          <div 
                            className="h-full bg-blue-600 transition-all duration-300" 
                            style={{ width: `${level}%`, backgroundColor: level > 70 ? '#ef4444' : level > 40 ? '#f59e0b' : '#3b82f6' }}
                          ></div>
                        </div>
                        <span className={`text-[10px] font-bold w-12 text-right ${level > 70 ? 'text-red-600' : 'text-gray-500'}`}>
                          {level.toFixed(1)}%
                        </span>
                      </div>
                    </li>
                  ))}
                {activeChannels.length === 0 && (
                  <div className="py-8 text-center text-gray-400">
                    {isPlaying ? "Calculating..." : "No significant activity detected. Press Simulate."}
                  </div>
                )}
              </ul>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
