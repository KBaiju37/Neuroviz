import { MLPrediction, EEGData } from '../types';
import { calculatePSD } from '../dsp';

export class HeuristicClassifier {
  private workloads = ['Low / Resting', 'Optimal Focus', 'High Cognitive Load', 'Cognitive Overload'];
  private epilepsy = ['Normal Activity', 'Pre-Ictal Spike Detected', 'Ictal Range Alert', 'Interictal Epiliptiform Discharges'];
  private tasks = ['Motor Imagery (Left Hand)', 'Motor Imagery (Right Hand)', 'Motor Imagery (Feet)', 'Resting State'];
  
  predict(task: string, data: EEGData): MLPrediction {
    switch(task) {
      case 'Cognitive Workload':
        return this.predictWorkload(data);
      case 'Seizure Detection (Epilepsy)':
        return this.predictEpilepsy(data);
      case 'Motor Imagery (BCI)':
        return this.predictMotorImagery(data);
      default:
        return this.predictWorkload(data);
    }
  }
  
  private predictWorkload(data: EEGData): MLPrediction {
    const channels = Object.keys(data.channels);
    let avgBetaPower = 0;
    let avgThetaPower = 0;
    let count = 0;

    channels.forEach(ch => {
      const signal = data.channels[ch];
      const window = signal.slice(0, Math.min(signal.length, 1024));
      if (window.length < 64) return;

      const { frequencies, power } = calculatePSD(window, data.samplingRate);
      
      frequencies.forEach((f, i) => {
        const p = Math.pow(10, power[i] / 10);
        if (f >= 4 && f < 8) avgThetaPower += p;
        if (f >= 13 && f < 30) avgBetaPower += p;
      });
      count++;
    });

    const ratio = (avgBetaPower / (avgThetaPower || 1));
    const index = ratio > 2 ? 3 : ratio > 1.2 ? 2 : ratio > 0.8 ? 1 : 0;
    const prediction = this.workloads[index];
    
    const probs: Record<string, number> = {};
    this.workloads.forEach((w, i) => {
      probs[w] = i === index ? 0.7 + Math.random() * 0.2 : Math.random() * 0.1;
    });
    
    return {
      task: 'Cognitive Workload',
      prediction,
      confidence: probs[prediction],
      probabilities: probs
    };
  }
  
  private predictEpilepsy(data: EEGData): MLPrediction {
    const channels = Object.keys(data.channels);
    let maxVariance = 0;
    channels.forEach(ch => {
      const signal = data.channels[ch].slice(0, Math.min(data.channels[ch].length, 2000));
      if (signal.length < 2) return;
      const mean = signal.reduce((a, b) => a + b, 0) / signal.length;
      const variance = signal.reduce((a, b) => a + Math.pow(b - mean, 2), 0) / signal.length;
      if (variance > maxVariance) maxVariance = variance;
    });

    const index = maxVariance > 3000 ? 2 : maxVariance > 1500 ? 1 : 0;
    const prediction = this.epilepsy[index];
    const probs: Record<string, number> = {};
    this.epilepsy.forEach((s, i) => {
      probs[s] = i === index ? 0.8 + Math.random() * 0.15 : Math.random() * 0.05;
    });

    return {
      task: 'Seizure Detection (Epilepsy)',
      prediction,
      confidence: probs[prediction],
      probabilities: probs
    };
  }
  
  private predictMotorImagery(data: EEGData): MLPrediction {
    const c3 = data.channels['C3'];
    const c4 = data.channels['C4'];
    
    let leftAlpha = 0;
    let rightAlpha = 0;

    if (c3 && c4) {
      const psd3 = calculatePSD(c3.slice(0, Math.min(c3.length, 1024)), data.samplingRate);
      const psd4 = calculatePSD(c4.slice(0, Math.min(c4.length, 1024)), data.samplingRate);
      
      psd3.frequencies.forEach((f, i) => {
        if (f >= 8 && f <= 13) leftAlpha += Math.pow(10, psd3.power[i] / 10);
      });
      psd4.frequencies.forEach((f, i) => {
        if (f >= 8 && f <= 13) rightAlpha += Math.pow(10, psd4.power[i] / 10);
      });
    }

    const diff = leftAlpha - rightAlpha;
    const index = Math.abs(diff) > 20 ? (diff > 0 ? 0 : 1) : (Math.random() > 0.5 ? 2 : 3);
    const prediction = this.tasks[index];
    const probs: Record<string, number> = {};
    this.tasks.forEach((s, i) => {
      probs[s] = i === index ? 0.6 + Math.random() * 0.3 : Math.random() * 0.1;
    });

    return {
      task: 'Motor Imagery (BCI)',
      prediction,
      confidence: probs[prediction],
      probabilities: probs
    };
  }
  
  train(epochs: number, onProgress: (p: number) => void) {
    for (let i = 0; i <= epochs; i++) {
      setTimeout(() => onProgress(i / epochs), i * 100);
    }
  }
}
