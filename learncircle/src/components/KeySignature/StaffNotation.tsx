import { motion } from 'framer-motion';
import { KeySignature as KeySignatureType } from '../../types';

interface StaffNotationProps {
  signature: KeySignatureType;
}

const StaffNotation = ({ signature }: StaffNotationProps) => {
  const width = 300;
  const height = 100;
  const staffLineY = [40, 50, 60, 70, 80];
  const clefX = 30;
  const startX = 80;
  const spacing = 25;

  const sharpPositions: { [key: string]: { line: number; octave: number } } = {
    'F#': { line: 0, octave: 1 },
    'C#': { line: 2, octave: 1 },
    'G#': { line: 4, octave: 1 },
    'D#': { line: 1, octave: 2 },
    'A#': { line: 3, octave: 2 },
    'E#': { line: 5, octave: 2 },
    'B#': { line: 2, octave: 3 },
  };

  const flatPositions: { [key: string]: { line: number; octave: number } } = {
    'Bb': { line: 2, octave: 2 },
    'Eb': { line: 4, octave: 1 },
    'Ab': { line: 1, octave: 2 },
    'Db': { line: 3, octave: 2 },
    'Gb': { line: 0, octave: 2 },
    'Cb': { line: 2, octave: 3 },
    'Fb': { line: 4, octave: 2 },
  };

  const getYPosition = (line: number, octave: number): number => {
    const baseY = staffLineY[0];
    const halfLine = 5;
    const octaveOffset = (octave - 1) * -7 * halfLine;
    return baseY - line * halfLine + octaveOffset;
  };

  const renderStaff = () => {
    return staffLineY.map((y, i) => (
      <line
        key={i}
        x1={20}
        y1={y}
        x2={width - 20}
        y2={y}
        className="staff-line"
      />
    ));
  };

  const renderClef = () => {
    return (
      <g transform={`translate(${clefX}, 15)`}>
        <path
          d="M 20 60 C 20 40, 40 20, 60 30 C 80 40, 70 70, 50 65 C 30 60, 20 80, 20 60"
          fill="none"
          stroke="rgba(255, 255, 255, 0.6)"
          strokeWidth="2"
        />
        <circle cx="50" cy="50" r="8" fill="none" stroke="rgba(255, 255, 255, 0.6)" strokeWidth="2" />
        <path
          d="M 20 35 L 20 85 M 70 35 L 70 85"
          stroke="rgba(255, 255, 255, 0.6)"
          strokeWidth="2"
        />
      </g>
    );
  };

  const renderSharp = (x: number, y: number, delay: number) => (
    <motion.g
      initial={{ opacity: 0, scale: 0, y: 10 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      transition={{ delay, duration: 0.4, ease: 'easeOut' }}
      transform={`translate(${x}, ${y})`}
    >
      <line x1="-3" y1="-8" x2="-3" y2="8" stroke="#ffd700" strokeWidth="1.5" />
      <line x1="3" y1="-8" x2="3" y2="8" stroke="#ffd700" strokeWidth="1.5" />
      <line x1="-6" y1="-4" x2="6" y2="-2" stroke="#ffd700" strokeWidth="1.5" />
      <line x1="-6" y1="2" x2="6" y2="4" stroke="#ffd700" strokeWidth="1.5" />
    </motion.g>
  );

  const renderFlat = (x: number, y: number, delay: number) => (
    <motion.g
      initial={{ opacity: 0, scale: 0, y: 10 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      transition={{ delay, duration: 0.4, ease: 'easeOut' }}
      transform={`translate(${x}, ${y})`}
    >
      <line x1="0" y1="-10" x2="0" y2="10" stroke="#48dbfb" strokeWidth="1.5" />
      <path
        d="M 0 -8 C 8 -8, 10 0, 0 6 C -4 3, -2 -2, 0 -5"
        fill="none"
        stroke="#48dbfb"
        strokeWidth="1.5"
      />
    </motion.g>
  );

  const renderKeySignature = () => {
    const elements: JSX.Element[] = [];
    
    if (signature.sharps > 0) {
      signature.sharpNotes.forEach((note, index) => {
        const pos = sharpPositions[note];
        if (pos) {
          const x = startX + index * spacing;
          const y = getYPosition(pos.line, pos.octave);
          elements.push(renderSharp(x, y, index * 0.1));
        }
      });
    }
    
    if (signature.flats > 0) {
      signature.flatNotes.forEach((note, index) => {
        const pos = flatPositions[note];
        if (pos) {
          const x = startX + index * spacing;
          const y = getYPosition(pos.line, pos.octave);
          elements.push(renderFlat(x, y, index * 0.1));
        }
      });
    }
    
    if (signature.sharps === 0 && signature.flats === 0) {
      elements.push(
        <motion.text
          key="natural"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          x={startX + 20}
          y={65}
          textAnchor="middle"
          className="fill-warm-gold"
          fontSize="14"
          fontWeight="bold"
        >
          无升降号
        </motion.text>
      );
    }
    
    return elements;
  };

  const renderLedgerLines = () => {
    const lines: JSX.Element[] = [];
    
    if (signature.sharps > 0) {
      signature.sharpNotes.forEach((note, index) => {
        const pos = sharpPositions[note];
        if (pos && (pos.line < 0 || pos.line > 4)) {
          const x = startX + index * spacing;
          const y = getYPosition(pos.line, pos.octave);
          if (pos.line < 0) {
            lines.push(
              <line
                key={`ledger-${index}`}
                x1={x - 8}
                y1={y}
                x2={x + 8}
                y2={y}
                stroke="rgba(255, 255, 255, 0.3)"
                strokeWidth="1"
              />
            );
          }
        }
      });
    }
    
    if (signature.flats > 0) {
      signature.flatNotes.forEach((note, index) => {
        const pos = flatPositions[note];
        if (pos && (pos.line < 0 || pos.line > 4)) {
          const x = startX + index * spacing;
          const y = getYPosition(pos.line, pos.octave);
          if (pos.line < 0) {
            lines.push(
              <line
                key={`ledger-${index}`}
                x1={x - 8}
                y1={y}
                x2={x + 8}
                y2={y}
                stroke="rgba(255, 255, 255, 0.3)"
                strokeWidth="1"
              />
            );
          }
        }
      });
    }
    
    return lines;
  };

  return (
    <div className="w-full overflow-x-auto">
      <svg viewBox={`0 0 ${width} ${height}`} className="w-full max-w-[300px] mx-auto">
        {renderStaff()}
        {renderLedgerLines()}
        {renderClef()}
        {renderKeySignature()}
      </svg>
    </div>
  );
};

export default StaffNotation;
