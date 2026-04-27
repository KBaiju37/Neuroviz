/**
 * Digital Signal Processing (DSP) utilities for EEG analysis.
 * Provides FFT for spectral analysis and IIR filters for frequency domain cleaning.
 */

/**
 * Fast Fourier Transform (Cooley-Tukey Radix-2)
 * @param real Array of real parts (input signal)
 * @param imaginary Array of imaginary parts (usually zeros)
 * @returns { real: number[], imag: number[] }
 */
export function fft(real: number[], imaginary: number[]): { real: number[]; imag: number[] } {
  const n = real.length;
  if (n <= 1) return { real, imag: imaginary };

  // Bit-reversal permutation (simplified for now)
  // For production we'd use a precomputed bit-reversal table
  const iterate = (n: number) => {
    let bits = 0;
    while (1 << bits < n) bits++;
    return bits;
  };

  const bits = iterate(n);
  const revReal = new Float64Array(n);
  const revImag = new Float64Array(n);

  for (let i = 0; i < n; i++) {
    let rev = 0;
    for (let j = 0; j < bits; j++) {
      if ((i & (1 << j)) !== 0) rev |= 1 << (bits - 1 - j);
    }
    revReal[rev] = real[i];
    revImag[rev] = imaginary[i];
  }

  // Butterfly computation
  for (let len = 2; len <= n; len <<= 1) {
    const ang = (2 * Math.PI) / len;
    const wLenReal = Math.cos(ang);
    const wLenImag = -Math.sin(ang);

    for (let i = 0; i < n; i += len) {
      let wReal = 1;
      let wImag = 0;
      for (let j = 0; j < len / 2; j++) {
        const uReal = revReal[i + j];
        const uImag = revImag[i + j];
        const vReal = revReal[i + j + len / 2] * wReal - revImag[i + j + len / 2] * wImag;
        const vImag = revReal[i + j + len / 2] * wImag + revImag[i + j + len / 2] * wReal;
        
        revReal[i + j] = uReal + vReal;
        revImag[i + j] = uImag + vImag;
        revReal[i + j + len / 2] = uReal - vReal;
        revImag[i + j + len / 2] = uImag - vImag;

        const nextWReal = wReal * wLenReal - wImag * wLenImag;
        wImag = wReal * wLenImag + wImag * wLenReal;
        wReal = nextWReal;
      }
    }
  }

  return { real: Array.from(revReal), imag: Array.from(revImag) };
}

/**
 * Calculate Power Spectral Density (PSD)
 * @param signal Input signal
 * @param samplingRate Sampling rate in Hz
 * @returns { frequencies: number[], power: number[] }
 */
export function calculatePSD(signal: number[], samplingRate: number): { frequencies: number[]; power: number[] } {
  const n = signal.length;
  // Ensure n is a power of 2
  const nextPowerOf2 = Math.pow(2, Math.ceil(Math.log2(n)));
  const padded = new Array(nextPowerOf2).fill(0);
  for (let i = 0; i < n; i++) {
    // Apply Hamming window
    const window = 0.54 - 0.46 * Math.cos((2 * Math.PI * i) / (n - 1));
    padded[i] = signal[i] * window;
  }

  const { real, imag } = fft(padded, new Array(nextPowerOf2).fill(0));
  
  const frequencies: number[] = [];
  const power: number[] = [];
  
  // Only take first half (Nyquist limit)
  for (let i = 0; i < nextPowerOf2 / 2; i++) {
    frequencies.push((i * samplingRate) / nextPowerOf2);
    // Magnitude squared, normalized
    const mag = (real[i] * real[i] + imag[i] * imag[i]) / n;
    // To dB (log scale)
    power.push(10 * Math.log10(mag + 1e-10));
  }
  
  return { frequencies, power };
}

/**
 * Inverse Fast Fourier Transform
 */
export function ifft(real: number[], imag: number[]): { real: number[]; imag: number[] } {
  const n = real.length;
  // conj(FFT(conj(X))) / n
  const conjImag = imag.map(x => -x);
  const { real: r, imag: i } = fft(real, conjImag);
  return {
    real: r.map(x => x / n),
    imag: i.map(x => -x / n)
  };
}

/**
 * Frequency-domain bandpass filter
 */
export function bandpassFilter(signal: number[], low: number, high: number, samplingRate: number): number[] {
  const n = signal.length;
  const nextPowerOf2 = Math.pow(2, Math.ceil(Math.log2(n)));
  const padded = new Array(nextPowerOf2).fill(0);
  for (let i = 0; i < n; i++) padded[i] = signal[i];
  
  const { real, imag } = fft(padded, new Array(nextPowerOf2).fill(0));
  
  for (let i = 0; i < nextPowerOf2; i++) {
    const f = (i * samplingRate) / nextPowerOf2;
    // For both halves of the spectrum (symmetry)
    const symF = (i > nextPowerOf2 / 2) ? (nextPowerOf2 - i) * samplingRate / nextPowerOf2 : f;
    
    if (symF < low || symF > high) {
      real[i] = 0;
      imag[i] = 0;
    }
  }
  
  const filtered = ifft(real, imag);
  return filtered.real.slice(0, n);
}

/**
 * Basic IIR Notch Filter (Second-Order Section)
 * @param signal Input signal
 * @param targetFreq Frequency to notch (e.g. 50 or 60 Hz)
 * @param samplingRate Sampling rate in Hz
 * @param bandwidth Bandwidth of the notch
 */
export function notchFilter(signal: number[], targetFreq: number, samplingRate: number, bandwidth = 2): number[] {
  const w0 = (2 * Math.PI * targetFreq) / samplingRate;
  const bw = (2 * Math.PI * bandwidth) / samplingRate;
  const alpha = Math.sin(bw) / 2;
  
  const b0 = 1;
  const b1 = -2 * Math.cos(w0);
  const b2 = 1;
  const a0 = 1 + alpha;
  const a1 = -2 * Math.cos(w0);
  const a2 = 1 - alpha;
  
  return applyIIR(signal, b0/a0, b1/a0, b2/a0, 1, a1/a0, a2/a0);
}

/**
 * Apply a Second-Order IIR filter
 */
function applyIIR(signal: number[], b0: number, b1: number, b2: number, a0: number, a1: number, a2: number): number[] {
  const output = new Float64Array(signal.length);
  let x1 = 0, x2 = 0, y1 = 0, y2 = 0;
  
  for (let i = 0; i < signal.length; i++) {
    const x0 = signal[i];
    const y0 = b0 * x0 + b1 * x1 + b2 * x2 - a1 * y1 - a2 * y2;
    output[i] = y0;
    
    x2 = x1;
    x1 = x0;
    y2 = y1;
    y1 = y0;
  }
  
  return Array.from(output);
}

/**
 * Calculate basic descriptive statistics
 */
export function calculateStats(signal: number[]) {
  if (signal.length === 0) return { mean: 0, std: 0, min: 0, max: 0, rms: 0 };
  
  const n = signal.length;
  let sum = 0, sumSq = 0, min = Infinity, max = -Infinity;
  
  for (const x of signal) {
    sum += x;
    sumSq += x * x;
    if (x < min) min = x;
    if (x > max) max = x;
  }
  
  const mean = sum / n;
  const variance = (sumSq / n) - (mean * mean);
  const rms = Math.sqrt(sumSq / n);
  
  return {
    mean: Number(mean.toFixed(2)),
    std: Number(Math.sqrt(Math.max(0, variance)).toFixed(2)),
    min: Number(min.toFixed(2)),
    max: Number(max.toFixed(2)),
    rms: Number(rms.toFixed(2))
  };
}
