import { KeySignature } from '../types';
import { keySignatures, sharpOrder, flatOrder } from '../data/keySignatures';

export const getKeyById = (id: string): KeySignature | undefined => {
  return keySignatures.find((key) => key.id === id);
};

export const getKeyByPosition = (position: number): KeySignature | undefined => {
  const normalizedPos = ((position % 360) + 360) % 360;
  return keySignatures.find((key) => {
    const keyPos = key.position % 360;
    return Math.abs(keyPos - normalizedPos) < 15 || Math.abs(keyPos - normalizedPos - 360) < 15;
  });
};

export const getKeyByMajorName = (name: string): KeySignature | undefined => {
  return keySignatures.find((key) => key.major === name || key.majorEn === name);
};

export const getRelativeMinor = (majorKey: KeySignature): string => {
  return majorKey.minor;
};

export const getRelativeMajor = (minorKey: KeySignature): string => {
  return minorKey.major;
};

export const getSharpsByKey = (key: KeySignature): string[] => {
  return key.sharpNotes;
};

export const getFlatsByKey = (key: KeySignature): string[] => {
  return key.flatNotes;
};

export const calculateInterval = (note1: string, note2: string): number => {
  const chromaticScale = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];
  const index1 = chromaticScale.indexOf(note1);
  const index2 = chromaticScale.indexOf(note2);
  if (index1 === -1 || index2 === -1) return -1;
  return ((index2 - index1) + 12) % 12;
};

export const getIntervalName = (semitones: number): string => {
  const intervals: { [key: number]: string } = {
    0: '纯一度',
    1: '小二度',
    2: '大二度',
    3: '小三度',
    4: '大三度',
    5: '纯四度',
    6: '三全音',
    7: '纯五度',
    8: '小六度',
    9: '大六度',
    10: '小七度',
    11: '大七度',
    12: '纯八度',
  };
  return intervals[semitones % 12] || '未知';
};

export const getDominantKey = (key: KeySignature): KeySignature | undefined => {
  const targetPosition = (key.position + 30) % 360;
  return getKeyByPosition(targetPosition);
};

export const getSubdominantKey = (key: KeySignature): KeySignature | undefined => {
  const targetPosition = (key.position - 30 + 360) % 360;
  return getKeyByPosition(targetPosition);
};

export const getCommonChords = (key: KeySignature): string[] => {
  const scale = key.scale;
  return [
    `${scale[0]}maj (I)`,
    `${scale[1]}min (ii)`,
    `${scale[2]}min (iii)`,
    `${scale[3]}maj (IV)`,
    `${scale[4]}maj (V)`,
    `${scale[5]}min (vi)`,
    `${scale[6]}dim (vii°)`,
  ];
};

export const getSharpMnemonic = (count: number): string => {
  const mnemonics = [
    '无升号',
    'Father (F#)',
    'Father Charles (F#, C#)',
    'Father Charles Goes (F#, C#, G#)',
    'Father Charles Goes Down (F#, C#, G#, D#)',
    'Father Charles Goes Down And (F#, C#, G#, D#, A#)',
    'Father Charles Goes Down And Ends (F#, C#, G#, D#, A#, E#)',
    'Father Charles Goes Down And Ends Battle (F#, C#, G#, D#, A#, E#, B#)',
  ];
  return mnemonics[Math.min(count, 7)] || '';
};

export const getFlatMnemonic = (count: number): string => {
  const mnemonics = [
    '无降号',
    'Battle (Bb)',
    'Battle Ends (Bb, Eb)',
    'Battle Ends And (Bb, Eb, Ab)',
    'Battle Ends And Down (Bb, Eb, Ab, Db)',
    'Battle Ends And Down Goes (Bb, Eb, Ab, Db, Gb)',
    'Battle Ends And Down Goes Charles (Bb, Eb, Ab, Db, Gb, Cb)',
    'Battle Ends And Down Goes Charles Father (Bb, Eb, Ab, Db, Gb, Cb, Fb)',
  ];
  return mnemonics[Math.min(count, 7)] || '';
};

export const enharmonicEquivalents: { [key: string]: string } = {
  'C#': 'Db',
  'Db': 'C#',
  'D#': 'Eb',
  'Eb': 'D#',
  'F#': 'Gb',
  'Gb': 'F#',
  'G#': 'Ab',
  'Ab': 'G#',
  'A#': 'Bb',
  'Bb': 'A#',
  'B#': 'C',
  'Cb': 'B',
  'E#': 'F',
  'Fb': 'E',
};

export const getEnharmonicEquivalent = (note: string): string | null => {
  return enharmonicEquivalents[note] || null;
};

export const getMajorScaleDegrees = (key: KeySignature): string[] => {
  return key.scale.map((note, index) => {
    const degrees = ['I (主音)', 'II (上主音)', 'III (中音)', 'IV (下属音)', 'V (属音)', 'VI (下中音)', 'VII (导音)'];
    return `${note} - ${degrees[index]}`;
  });
};
