export interface EEGData {
  timestamp: number[];
  channels: {
    [key: string]: number[];
  };
  samplingRate: number;
  events?: { timestamp: number; label: string }[];
}

export interface MLPrediction {
  task: string;
  prediction: string;
  confidence: number;
  probabilities: { [key: string]: number };
}
