'use client';

import { ModelTrainer } from '@/components/ml/ModelTrainer';

export default function MLDashboardPage() {
  return (
    <div className="container mx-auto px-4 py-8">
      <div className="mb-12 text-center">
        <h1 className="text-3xl md:text-4xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-purple-600 to-pink-600 mb-4">
          Pre-Trained Inference Engine
        </h1>
        <p className="text-gray-600 max-w-2xl mx-auto text-lg">
          Gain immediate insights from your EEG dataset using state-of-the-art pre-trained BCI models for cognitive workload analysis, epilepsy seizure detection, and motor imagery cursor control.
        </p>
      </div>
      
      <ModelTrainer />
      
      <div className="mt-16 grid md:grid-cols-3 gap-6 max-w-5xl mx-auto">
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 hover:shadow-md transition-shadow">
          <h3 className="font-bold text-lg mb-2 text-purple-800">Cognitive Workload</h3>
          <p className="text-sm text-gray-600 leading-relaxed">Quantify periods of intense mental effort versus resting states to optimize human-computer interaction and prevent cognitive fatigue.</p>
        </div>
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 hover:shadow-md transition-shadow">
          <h3 className="font-bold text-lg mb-2 text-purple-800">Seizure Detection</h3>
          <p className="text-sm text-gray-600 leading-relaxed">Clinical-grade anomaly detection algorithms to identify pre-ictal spikes and ictal range epileptiform discharges in continuous patient monitoring.</p>
        </div>
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 hover:shadow-md transition-shadow">
          <h3 className="font-bold text-lg mb-2 text-purple-800">Motor Imagery</h3>
          <p className="text-sm text-gray-600 leading-relaxed">Decode spatial sensorimotor rhythms (SMR) typically used for active BCI device control, such as prosthetic movement via left/right hand imagination.</p>
        </div>
      </div>
    </div>
  );
}
