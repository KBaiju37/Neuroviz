import { EEGData } from '../types';

export const generateFakeEEG = (
  duration: number = 10,
  samplingRate: number = 256,
  channels: string[] = ['Fz', 'Cz', 'Pz', 'Oz', 'F3', 'F4', 'C3', 'C4', 'P3', 'P4', 'O1', 'O2']
): EEGData => {
  const nSamples = duration * samplingRate;
  const timestamp = Array.from({ length: nSamples }, (_, i) => i / samplingRate);
  
  const channelData: { [key: string]: number[] } = {};
  
  channels.forEach((ch) => {
    const data: number[] = [];
    const phaseShift1 = Math.random() * Math.PI * 2;
    const phaseShift2 = Math.random() * Math.PI * 2;
    const phaseShift3 = Math.random() * Math.PI * 2;
    
    for (let i = 0; i < nSamples; i++) {
      const theta = Math.sin(2 * Math.PI * 4.3 * i / samplingRate + phaseShift3) * (5 + Math.random() * 15);
      const alpha = Math.sin(2 * Math.PI * 8.7 * i / samplingRate + phaseShift1) * (15 + Math.random() * 25);
      const beta = Math.sin(2 * Math.PI * 18.2 * i / samplingRate + phaseShift2) * (5 + Math.random() * 15);
      const noise = (Math.random() - 0.5) * 10;
      data.push(theta + alpha + beta + noise);
    }
    channelData[ch] = data;
  });
  
  return { timestamp, channels: channelData, samplingRate };
};
