'use client';

import { useEEG } from '@/lib/contexts/EEGContext';
import { Button } from '@/components/ui/button';
import { Slider } from '@/components/ui/slider';
import { Play, Pause, SkipBack, SkipForward } from 'lucide-react';

export function PlaybackController() {
  const { data, currentTimeIndex, setCurrentTimeIndex, isPlaying, setIsPlaying } = useEEG();

  if (!data) return null;

  const maxIndex = data.timestamp.length > 0 ? data.timestamp.length - 1 : 0;
  const currentTime = data.timestamp[currentTimeIndex] || 0;
  const totalTime = data.timestamp[maxIndex] || 0;

  const formatTime = (secs: number) => {
    const mins = Math.floor(secs / 60);
    const ms = Math.floor((secs % 1) * 1000);
    const s = Math.floor(secs % 60);
    return `${mins}:${s.toString().padStart(2, '0')}.${ms.toString().padStart(3, '0')}`;
  };

  return (
    <div className="fixed bottom-0 left-0 right-0 bg-white/90 backdrop-blur-md border-t border-gray-200 p-3 sm:px-6 flex items-center shadow-lg z-50">
      <div className="container mx-auto flex items-center space-x-4 sm:space-x-8 max-w-7xl">
        <div className="flex items-center space-x-1 sm:space-x-2">
          <Button variant="ghost" size="icon" onClick={() => setCurrentTimeIndex(0)}>
            <SkipBack className="h-5 w-5 text-gray-500" />
          </Button>
          <Button 
            variant="default" 
            size="icon" 
            className="rounded-full shadow-md bg-blue-600 hover:bg-blue-700 h-10 w-10 sm:h-12 sm:w-12 transition-transform active:scale-95"
            onClick={() => setIsPlaying(!isPlaying)}
          >
            {isPlaying ? <Pause className="h-5 w-5 sm:h-6 sm:w-6" /> : <Play className="h-5 w-5 sm:h-6 sm:w-6 pl-0.5" />}
          </Button>
          <Button variant="ghost" size="icon" onClick={() => setCurrentTimeIndex(maxIndex)}>
            <SkipForward className="h-5 w-5 text-gray-500" />
          </Button>
        </div>
        
        <div className="flex-1 flex items-center space-x-2 sm:space-x-4">
          <span className="text-xs sm:text-sm font-medium w-16 sm:w-20 text-right text-gray-600 font-mono tracking-tight">{formatTime(currentTime)}</span>
          <Slider 
            value={[currentTimeIndex]} 
            max={maxIndex} 
            step={1} 
            onValueChange={([val]) => {
              setCurrentTimeIndex(val);
              setIsPlaying(false);
            }} 
            className="flex-1 cursor-pointer"
          />
          <span className="text-xs sm:text-sm font-medium w-16 sm:w-20 text-gray-400 font-mono tracking-tight">{formatTime(totalTime)}</span>
        </div>
      </div>
    </div>
  );
}
