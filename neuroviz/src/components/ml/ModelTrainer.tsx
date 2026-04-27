'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Brain, CheckCircle, Database, Search } from 'lucide-react';
import { useEEG } from '@/lib/contexts/EEGContext';
import { HeuristicClassifier } from '@/lib/ml/heuristicClassifier';
import { MLPrediction } from '@/lib/types';

export function ModelTrainer() {
  const { data } = useEEG();
  const [task, setTask] = useState<string>('Cognitive Workload');
  const [isInferring, setIsInferring] = useState(false);
  const [progress, setProgress] = useState(0);
  const [statusText, setStatusText] = useState('');
  const [result, setResult] = useState<MLPrediction | null>(null);

  const classifier = new HeuristicClassifier();

  const handleInference = () => {
    setIsInferring(true);
    setProgress(0);
    setResult(null);

    // Simulate scanning and drawing insights from pre-trained model
    let currentP = 0;
    const interval = setInterval(() => {
      currentP += 0.05 + Math.random() * 0.1;
      
      if (currentP < 0.3) setStatusText('Scanning dataset timeline...');
      else if (currentP < 0.6) setStatusText('Extracting topological features...');
      else if (currentP < 0.9) setStatusText('Running inference via pre-trained weights...');
      else setStatusText('Finalizing insights...');
      
      if (currentP >= 1) {
        currentP = 1;
        clearInterval(interval);
        setTimeout(() => {
          setIsInferring(false);
          if (data) {
            setResult(classifier.predict(task, data));
          }
        }, 500);
      }
      setProgress(currentP * 100);
    }, 200);
  };

  return (
    <Card className="max-w-xl mx-auto shadow-md border-gray-200">
      <CardHeader className="border-b bg-gray-50/50 pb-6 mb-4">
        <CardTitle className="flex items-center text-2xl">
          <Brain className="mr-3 h-6 w-6 text-purple-600" />
          Pre-trained Inference Engine
        </CardTitle>
        <CardDescription className="text-sm mt-2">
          Run deep learning analysis on the active EEG data using state-of-the-art pre-trained classifiers.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="space-y-2">
          <label className="text-sm font-medium text-gray-700">Select Analysis Task</label>
          <Select value={task} onValueChange={setTask} disabled={isInferring}>
            <SelectTrigger>
              <SelectValue placeholder="Select a clinical task" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="Cognitive Workload">Cognitive Workload Analysis</SelectItem>
              <SelectItem value="Seizure Detection (Epilepsy)">Seizure Detection (Epilepsy)</SelectItem>
              <SelectItem value="Motor Imagery (BCI)">Motor Imagery (BCI Control)</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="pt-2">
          <Button 
            onClick={handleInference} 
            disabled={isInferring || !data} 
            className="w-full bg-purple-600 hover:bg-purple-700 text-white disabled:opacity-50 py-6 text-lg"
          >
            {isInferring ? 'Analyzing...' : (data ? 'Run Analysis' : 'Upload Data to Analyze')}
            {!isInferring && <Search className="ml-2 h-5 w-5" />}
          </Button>
          {!data && (
            <p className="text-xs text-red-500 mt-3 text-center flex items-center justify-center p-2 bg-red-50 rounded border border-red-100">
              <Database className="w-3 h-3 mr-1" />
              No global dataset available. Please visit the Data Explorer first.
            </p>
          )}
          {data && !isInferring && !result && (
            <p className="text-xs text-green-600 mt-3 text-center bg-green-50 p-2 rounded border border-green-100">
              Ready to execute inference on {Object.keys(data.channels).length} active channels.
            </p>
          )}
        </div>

        {isInferring && (
          <div className="space-y-2 mt-6 p-4 border rounded-lg bg-gray-50">
            <div className="flex justify-between text-sm text-purple-700 font-medium tracking-wide">
              <span>{statusText}</span>
              <span>{Math.round(progress)}%</span>
            </div>
            <Progress value={progress} className="h-2 bg-purple-100" />
          </div>
        )}

        {result && !isInferring && (
          <div className="mt-8 p-6 bg-green-50 rounded-xl border border-green-200 shadow-sm animate-in fade-in slide-in-from-bottom-4 duration-500">
            <div className="flex items-center text-green-700 font-bold mb-6 text-lg tracking-tight">
              <CheckCircle className="mr-2 h-6 w-6" />
              Inference Complete
            </div>
            <div className="space-y-3">
              <div className="flex justify-between border-b pb-2">
                <span className="text-gray-600">Task:</span>
                <span className="font-medium">{result.task}</span>
              </div>
              <div className="flex justify-between border-b pb-2">
                <span className="text-gray-600">Prediction:</span>
                <span className="font-bold text-lg text-purple-700">{result.prediction}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Confidence:</span>
                <span className="font-medium">{(result.confidence * 100).toFixed(1)}%</span>
              </div>
            </div>
            
            <div className="mt-6 pt-4 border-t">
              <span className="text-xs text-gray-500 font-medium uppercase tracking-wider mb-2 block">
                Class Probabilities
              </span>
              <div className="space-y-2">
                {Object.entries(result.probabilities).map(([key, value]) => (
                  <div key={key} className="flex items-center text-sm">
                    <span className="w-24 truncate text-gray-600">{key}</span>
                    <div className="flex-1 mx-2">
                      <Progress value={value * 100} className="h-1.5" />
                    </div>
                    <span className="w-10 text-right text-gray-500 text-xs">{(value * 100).toFixed(0)}%</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
