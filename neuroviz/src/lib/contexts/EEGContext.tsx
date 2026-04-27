'use client';

import React, { createContext, useContext, useState, useEffect } from 'react';
import { EEGData } from '../types';

interface EEGContextType {
  data: EEGData | null;
  setData: (data: EEGData | null) => void;
  // Playback State
  currentTimeIndex: number;
  setCurrentTimeIndex: (idx: number) => void;
  isPlaying: boolean;
  setIsPlaying: (playing: boolean) => void;
  // Filters
  filters: { notch: boolean; bandpass: boolean };
  setFilters: React.Dispatch<React.SetStateAction<{ notch: boolean; bandpass: boolean }>>;
  stats: Record<string, any> | null;
}

const EEGContext = createContext<EEGContextType | undefined>(undefined);

export function EEGProvider({ children }: { children: React.ReactNode }) {
  const [data, setData] = useState<EEGData | null>(null);
  const [currentTimeIndex, setCurrentTimeIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [filters, setFilters] = useState({ notch: false, bandpass: false });
  const [stats, setStats] = useState<Record<string, any> | null>(null);

  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (isPlaying && data) {
      interval = setInterval(() => {
        setCurrentTimeIndex((prev) => {
          const step = Math.max(1, Math.floor(data.samplingRate / 10)); // ~10 frames per second
          const next = prev + step;
          if (next >= data.timestamp.length) {
            setIsPlaying(false);
            return data.timestamp.length - 1;
          }
          return next;
        });
      }, 100);
    }
    return () => clearInterval(interval);
  }, [isPlaying, data]);

  // Reset playback if new data is loaded
  useEffect(() => {
    setCurrentTimeIndex(0);
    setIsPlaying(false);
  }, [data]);

  return (
    <EEGContext.Provider value={{ 
      data, setData, 
      currentTimeIndex, setCurrentTimeIndex, 
      isPlaying, setIsPlaying,
      filters, setFilters,
      stats
    }}>
      {children}
    </EEGContext.Provider>
  );
}

export function useEEG() {
  const context = useContext(EEGContext);
  if (context === undefined) {
    throw new Error('useEEG must be used within an EEGProvider');
  }
  return context;
}
