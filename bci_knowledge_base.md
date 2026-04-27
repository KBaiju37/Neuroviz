# BCI Knowledge Base & Technical Implementation

This document provides an in-depth look at the Brain-Computer Interface (BCI) concepts implemented in NeuroViz and the technology stack powering them.

## 1. Core BCI Concepts

### Temporal Analysis (Waveforms)
- **Why**: EEG signals represent electrical activity from the brain's cortex. Researchers look for "Evoked Potentials" or specific waveform signatures (like the P300) that occur in response to stimuli.
- **How**: The [EEGChart](file:///c:/Downloads/New%20folder/neuroviz/src/components/explorer/EEGChart.tsx#14-108) renders high-frequency voltage data over time. We use **windowing** to show a manageable segment while maintaining high temporal resolution.

### Frequency Domain Analysis (PSD)
- **Why**: Brain states are strongly correlated with frequency bands:
  - **Delta (0.5-4Hz)**: Deep sleep.
  - **Theta (4-8Hz)**: Drowsiness, meditation.
  - **Alpha (8-13Hz)**: Relaxed alertness (closes eyes).
  - **Beta (13-30Hz)**: Active thinking, focus.
  - **Gamma (30+Hz)**: High-level cognitive processing.
- **How**: We use a **Radix-2 Fast Fourier Transform (FFT)** in [dsp.ts](file:///c:/Downloads/New%20folder/neuroviz/src/lib/dsp.ts) to convert the signal from the time domain to the frequency domain (Power Spectral Density).

### Time-Frequency Dynamics (Spectrogram)
- **Why**: Brain activity isn't static. A spectrogram shows when specific frequencies appear and disappear (e.g., an Alpha burst when a subject closes their eyes).
- **How**: We perform a Short-Time Fourier Transform (STFT) by calculating FFTs on overlapping windows of data and rendering the result as a heat map.

### Spatial Topography (Topomap)
- **Why**: Knowing *where* activity is occurring is critical. Mid-line activity (Cz) differs from occipital activity (O1/O2).
- **How**: We map channel labels to **10-20 System coordinates** and render a scalp heat map using SVG/Canvas, representing Root Mean Square (RMS) voltage.

### Heuristic ML Inference
- **Why**: Deep learning models often require massive resources. For real-time browser use, heuristic-based feature extraction (like Beta/Theta ratios) provides immediate, grounded insights.
- **Specific Algorithms**:
  - **Workload**: Calculates the **Beta/Theta ratio** (High Beta / High Theta = High Load). 
    - *Citation*: Pope, A. T., Bogart, E. H., & Bartolome, D. S. (1995).
  - **Seizure Detection**: Uses **statistical variance and spike-to-background ratio** detection.
    - *Source*: Clinical EEG Signal Processing (AASM/AEEG Standards).
  - **Motor Imagery**: Detects **Event-Related Desynchronization (ERD)** in the 8-12Hz (Mu) band at C3/C4.
    - *Citation*: Pfurtscheller, G., & Lopes da Silva, F. H. (1999).

### 3D Frequency Mapping
- **Why**: Visualizing the spatial distribution of specific brain rhythms (e.g., Alpha dominance in the occipital lobe) provides immediate diagnostic insight.
- **How**: We perform a sliding-window FFT for all channels and map the power of a selected frequency band (Delta, Alpha, etc.) to the emissive intensity and color of 3D electrode nodes.

## 2. Technical Stack

### Signal Processing (DSP)
- **Language**: TypeScript (Raw implementation for maximum transparency and speed).
- **Algorithm**: Cooley-Tukey Radix-2 FFT.
- **Filtering**: Second-Order Section (SOS) IIR Butterworth filters.

### Visualization Architecture
- **Waveforms & Spectral Plots**: [Recharts](https://recharts.org/) for highly interactive, SVG-based charts with tooltips and legends.
- **Spectrogram**: **HTML5 Canvas** for high-density heat-map rendering, bypassing the overhead of hundreds of DOM elements.
- **UI Framework**: [Shadcn/UI](https://ui.shadcn.com/) + Tailwind CSS for a premium, accessible, and responsive interface.

### Data Handling
- **Parsing**: [PapaParse](https://www.papaparse.com/) for robust, streaming-ready CSV parsing of 30,000+ rows.
- **State Management**: **React Context API** ([EEGContext](file:///c:/Downloads/New%20folder/neuroviz/src/lib/contexts/EEGContext.tsx#6-19)) for efficient data propagation across the Brain Map, Explorer, and ML Dashboard.

## 3. Industrial Readiness Checklist
- [x] **Sub-millisecond DSP**: FFT calculations optimized for real-time visualization.
- [x] **Artifact Control**: 50/60Hz notch filtering to remove power-line interference.
- [x] **Quantification**: Stats export for ingestion into tools like MATLAB or Python (MNE).
- [x] **Event Markers**: Precision stimulus tracking.

## 4. Research Citations & Sources
1. **Beta/Theta Ratio**: *Pope, A. T. (1995)*. Biocybernetic system evaluates user's attention state. *Biological Psychology*.
2. **Motor Imagery (ERD/ERS)**: *Pfurtscheller, G. (1999)*. Event-related EEG/MEG synchronization and desynchronization. *Clinical Neurophysiology*.
3. **Topographic Mapping**: *10-20 Standard System*. International Federation of Societies for EEG and Clinical Neurophysiology.
