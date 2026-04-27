'use client';

import { useState, useRef } from 'react';
import { Button } from '@/components/ui/button';
import { Upload, File } from 'lucide-react';
import Papa from 'papaparse';
import { EEGData } from '@/lib/types';

interface FileUploaderProps {
  onDataLoaded: (data: EEGData) => void;
}

export function FileUploader({ onDataLoaded }: FileUploaderProps) {
  const [fileName, setFileName] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setFileName(file.name);

    Papa.parse(file, {
      header: true,
      dynamicTyping: true,
      skipEmptyLines: true,
      complete: (results) => {
        const rows = results.data as Record<string, unknown>[];
        if (rows.length === 0) return;
        
        const timestamp: number[] = [];
        const channels: { [key: string]: number[] } = {};
        
        // Find channel columns (excluding time and markers)
        const markerCols = Object.keys(rows[0]).filter(k => 
          k.toLowerCase().includes('marker') || 
          k.toLowerCase().includes('event') || 
          k.toLowerCase().includes('trigger')
        );
        const cols = Object.keys(rows[0]).filter(k => 
          k.toLowerCase() !== 'time' && 
          k.toLowerCase() !== 'timestamp' &&
          !markerCols.includes(k)
        );
        
        cols.forEach(ch => { channels[ch] = []; });
        const events: { timestamp: number; label: string }[] = [];

        rows.forEach((row, idx) => {
          // Robust timestamp detection: use 'time' column, or calculate from sampling rate
          let t = 0;
          if (row.time !== undefined) t = Number(row.time);
          else if (row.timestamp !== undefined) t = Number(row.timestamp);
          else t = idx / 256;
          
          timestamp.push(t);
          
          cols.forEach(ch => {
            const val = Number(row[ch]);
            channels[ch].push(isNaN(val) ? 0 : val);
          });

          // Detect events
          markerCols.forEach(mCol => {
            if (row[mCol] && row[mCol] !== 0) {
              events.push({ timestamp: t, label: String(row[mCol]) });
            }
          });
        });

        // Try to estimate sampling rate from timestamps if possible
        let samplingRate = 256;
        if (timestamp.length > 2) {
          const diffs = [];
          for (let i = 1; i < Math.min(100, timestamp.length); i++) {
            diffs.push(timestamp[i] - timestamp[i-1]);
          }
          const avgDiff = diffs.reduce((a, b) => a + b, 0) / diffs.length;
          if (avgDiff > 0) samplingRate = Math.round(1 / avgDiff);
        }

        onDataLoaded({
          timestamp,
          channels,
          samplingRate,
          events: events.length > 0 ? events : undefined
        });
      }
    });
  };

  return (
    <div className="flex items-center space-x-4">
      <input 
        type="file" 
        accept=".csv" 
        className="hidden" 
        ref={fileInputRef} 
        onChange={handleFileUpload} 
      />
      <Button onClick={() => fileInputRef.current?.click()} variant="outline">
        <Upload className="w-4 h-4 mr-2" />
        Upload CSV
      </Button>
      {fileName && (
        <span className="flex items-center text-sm text-gray-600">
          <File className="w-4 h-4 mr-1 text-blue-500" />
          {fileName}
        </span>
      )}
    </div>
  );
}
