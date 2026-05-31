
import { useState, useEffect, useRef, useCallback } from 'react';

export type FilterType = 'none' | 'lowpass' | 'highpass' | 'bandpass';

export interface AudioState {
  isRecording: boolean;
  filterType: FilterType;
  cutoffFrequency: number;
  Q: number;
  sampleRate: number;
  error: string | null;
}

export interface AudioData {
  frequencyData: Uint8Array;
  timeDomainData: Uint8Array;
}

const useAudioProcessor = () => {
  const audioContextRef = useRef<AudioContext | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const filterRef = useRef<BiquadFilterNode | null>(null);
  const sourceRef = useRef<MediaStreamAudioSourceNode | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const animationRef = useRef<number | null>(null);

  const [audioState, setAudioState] = useState<AudioState>({
    isRecording: false,
    filterType: 'none',
    cutoffFrequency: 1000,
    Q: 1,
    sampleRate: 44100,
    error: null,
  });

  const [audioData, setAudioData] = useState<AudioData>({
    frequencyData: new Uint8Array(256),
    timeDomainData: new Uint8Array(256),
  });

  const initAudio = useCallback(async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: {
          echoCancellation: false,
          noiseSuppression: false,
          autoGainControl: false,
        },
      });

      const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
      const analyser = audioContext.createAnalyser();
      const filter = audioContext.createBiquadFilter();
      const source = audioContext.createMediaStreamSource(stream);

      analyser.fftSize = 512;
      analyser.smoothingTimeConstant = 0.8;
      filter.type = 'lowpass';
      filter.frequency.value = 1000;
      filter.Q.value = 1;

      audioContextRef.current = audioContext;
      analyserRef.current = analyser;
      filterRef.current = filter;
      sourceRef.current = source;
      streamRef.current = stream;

      setAudioState((prev) => ({
        ...prev,
        sampleRate: audioContext.sampleRate,
        error: null,
      }));

      return { audioContext, analyser, filter, source };
    } catch (err) {
      setAudioState((prev) => ({
        ...prev,
        error: err instanceof Error ? err.message : '无法访问麦克风',
      }));
      return null;
    }
  }, []);

  const analyzeAudio = useCallback(() => {
    if (!analyserRef.current) return;

    const analyser = analyserRef.current;
    const bufferLength = analyser.frequencyBinCount;
    const frequencyData = new Uint8Array(bufferLength);
    const timeDomainData = new Uint8Array(bufferLength);

    const update = () => {
      analyser.getByteFrequencyData(frequencyData);
      analyser.getByteTimeDomainData(timeDomainData);
      setAudioData({ frequencyData, timeDomainData });
      animationRef.current = requestAnimationFrame(update);
    };

    update();
  }, []);

  const startRecording = useCallback(async () => {
    if (audioContextRef.current?.state === 'suspended') {
      await audioContextRef.current.resume();
    }

    const result = await initAudio();
    if (!result) return;

    const { source, filter, analyser, audioContext } = result;

    if (audioState.filterType === 'none') {
      source.connect(analyser);
    } else {
      source.connect(filter);
      filter.connect(analyser);
    }

    setAudioState((prev) => ({ ...prev, isRecording: true }));
    analyzeAudio();
  }, [initAudio, analyzeAudio, audioState.filterType]);

  const stopRecording = useCallback(() => {
    if (animationRef.current) {
      cancelAnimationFrame(animationRef.current);
      animationRef.current = null;
    }

    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }

    if (audioContextRef.current) {
      audioContextRef.current.close();
      audioContextRef.current = null;
    }

    sourceRef.current = null;
    analyserRef.current = null;
    filterRef.current = null;

    setAudioState((prev) => ({ ...prev, isRecording: false }));
    setAudioData({
      frequencyData: new Uint8Array(256),
      timeDomainData: new Uint8Array(256),
    });
  }, []);

  const setFilterType = useCallback((type: FilterType) => {
    setAudioState((prev) => ({ ...prev, filterType: type }));

    if (!sourceRef.current || !filterRef.current || !analyserRef.current) return;

    sourceRef.current.disconnect();
    filterRef.current.disconnect();

    if (type === 'none') {
      sourceRef.current.connect(analyserRef.current);
    } else {
      filterRef.current.type = type;
      sourceRef.current.connect(filterRef.current);
      filterRef.current.connect(analyserRef.current);
    }
  }, []);

  const setCutoffFrequency = useCallback((freq: number) => {
    setAudioState((prev) => ({ ...prev, cutoffFrequency: freq }));
    if (filterRef.current) {
      filterRef.current.frequency.value = freq;
    }
  }, []);

  const setQ = useCallback((q: number) => {
    setAudioState((prev) => ({ ...prev, Q: q }));
    if (filterRef.current) {
      filterRef.current.Q.value = q;
    }
  }, []);

  useEffect(() => {
    return () => {
      stopRecording();
    };
  }, [stopRecording]);

  return {
    audioState,
    audioData,
    startRecording,
    stopRecording,
    setFilterType,
    setCutoffFrequency,
    setQ,
  };
};

export default useAudioProcessor;
