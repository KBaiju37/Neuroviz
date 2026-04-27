'use client';

import { useState, useEffect } from 'react';
import { useEEG } from '@/lib/contexts/EEGContext';
import { EEGChart } from '@/components/explorer/EEGChart';
import { PowerSpectrumChart } from '@/components/explorer/PowerSpectrumChart';
import { ChannelSelector } from '@/components/explorer/ChannelSelector';
import { FileUploader } from '@/components/explorer/FileUploader';
import { StatsPanel } from '@/components/explorer/StatsPanel';
import { Spectrogram } from '@/components/explorer/Spectrogram';
import { BandsOverTimeChart } from '@/components/explorer/BandsOverTimeChart';
import { FullDatasetWavesChart } from '@/components/explorer/FullDatasetWavesChart';
import { generateFakeEEG } from '@/lib/data/generateFakeEEG';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { BrainCircuit, Activity, BarChart3, Info } from 'lucide-react';

export default function ExplorerPage() {
  const { data, setData, filters, setFilters } = useEEG();
  const [channels, setChannels] = useState<string[]>([]);
  const [selectedChannels, setSelectedChannels] = useState<string[]>([]);
  
  useEffect(() => {
    if (data) {
      const chs = Object.keys(data.channels);
      setChannels(chs);
      setSelectedChannels(chs.slice(0, 4)); // Select first 4 by default
    }
  }, [data]);

  const loadFakeData = () => {
    setData(generateFakeEEG(10)); // 10 seconds of data
  };

  return (
    <div className="container mx-auto px-4 py-8 max-w-7xl">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
        <div>
          <h1 className="text-3xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-blue-600 to-indigo-600 flex items-center">
            <BrainCircuit className="mr-3 h-8 w-8 text-blue-600" />
            EEG Data Explorer
          </h1>
          <p className="text-gray-600 mt-2">Upload or generate EEG data to analyze multi-channel waveforms.</p>
        </div>
        <div className="flex gap-4 w-full md:w-auto mt-4 md:mt-0">
          <Button variant="secondary" onClick={loadFakeData} className="flex-1 md:flex-none">
            Generate Sample Data
          </Button>
          <div className="flex-1 md:flex-none">
            <FileUploader onDataLoaded={setData} />
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        <div className="lg:col-span-1 border-r pr-6 border-gray-100 hidden lg:block">
          <Card className="border-none shadow-none bg-transparent">
            <CardHeader className="px-0">
              <CardTitle className="text-lg">Channels</CardTitle>
              <CardDescription>Select electrodes</CardDescription>
            </CardHeader>
            <CardContent className="px-0">
              {channels.length > 0 ? (
                <>
                  <ChannelSelector 
                    channels={channels}
                    selected={selectedChannels}
                    onChange={setSelectedChannels}
                  />
                  
                  <div className="mt-8 pt-6 border-t border-gray-100">
                    <h4 className="text-sm font-semibold text-gray-700 mb-4">Signal Processing</h4>
                    <div className="space-y-4">
                      <label className="flex items-center space-x-3 text-sm text-gray-600 cursor-pointer group">
                        <input 
                          type="checkbox" 
                          checked={filters.notch} 
                          onChange={(e) => setFilters(f => ({...f, notch: e.target.checked}))} 
                          className="rounded border-gray-300 text-blue-600 w-4 h-4 focus:ring-blue-500" 
                        />
                        <span className="group-hover:text-gray-900 transition-colors">50/60Hz Notch Filter</span>
                      </label>
                      <label className="flex items-center space-x-3 text-sm text-gray-600 cursor-pointer group">
                        <input 
                          type="checkbox" 
                          checked={filters.bandpass} 
                          onChange={(e) => setFilters(f => ({...f, bandpass: e.target.checked}))} 
                          className="rounded border-gray-300 text-blue-600 w-4 h-4 focus:ring-blue-500" 
                        />
                        <span className="group-hover:text-gray-900 transition-colors">0.5-45Hz Bandpass</span>
                      </label>
                    </div>
                  </div>
                </>
              ) : (
                <p className="text-sm text-gray-500 italic">Load data to view available channels.</p>
              )}
            </CardContent>
          </Card>
        </div>
        <div className="lg:col-span-3 space-y-6">
          <Card className="h-[450px] shadow-sm">
            <CardContent className="p-6 h-full flex flex-col pt-8">
              {selectedChannels.length > 0 ? (
                <div className="flex-1 min-h-0 relative">
                  <BandsOverTimeChart selectedChannels={selectedChannels} height={320} />
                </div>
              ) : (
                <div className="flex-1 flex flex-col items-center justify-center text-gray-400 border-2 border-dashed border-gray-200 rounded-xl bg-gray-50/50">
                  <BrainCircuit className="h-16 w-16 mb-4 text-gray-300" />
                  <p className="text-lg font-medium text-gray-500">{data ? "Select channels to visualize" : "Waiting for EEG data source"}</p>
                </div>
              )}
            </CardContent>
          </Card>

          <Card className="shadow-sm">
            <CardContent className="p-6">
              <FullDatasetWavesChart selectedChannels={selectedChannels} />
            </CardContent>
          </Card>
          
          <Card className="shadow-sm">
            <CardContent className="p-6">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <PowerSpectrumChart />
                <div className="h-[250px] pt-4 flex flex-col">
                  <h3 className="text-sm font-semibold mb-2 text-gray-700 text-center uppercase tracking-wider">Potential vs Time (EEG)</h3>
                  <div className="flex-1 min-h-0">
                    <EEGChart data={data} selectedChannels={selectedChannels} />
                  </div>
                </div>
                <Spectrogram selectedChannels={selectedChannels} height={180} />
              </div>
            </CardContent>
          </Card>

          <StatsPanel selectedChannels={selectedChannels} />
          
          <div className="lg:hidden mt-6">
             <Card>
              <CardHeader>
                <CardTitle className="text-lg">Channels</CardTitle>
              </CardHeader>
              <CardContent>
                {channels.length > 0 ? (
                  <ChannelSelector 
                    channels={channels}
                    selected={selectedChannels}
                    onChange={setSelectedChannels}
                  />
                ) : (
                  <p className="text-sm text-gray-500">Load data to view channels</p>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
