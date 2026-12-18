import type { SxProps, Theme } from '@mui/material';
import { keyframes } from '@mui/system';
import { DESIGN_TOKENS } from '@/theme/theme';

const waveDrift = keyframes`
  0% { transform: translateX(0); }
  100% { transform: translateX(-68px); }
`;

const waveDriftBack = keyframes`
  0% { transform: translateX(-68px); }
  100% { transform: translateX(0); }
`;

const bubbleRise = keyframes`
  0% { transform: translateY(26px); opacity: 0; }
  30% { opacity: 0.7; }
  100% { transform: translateY(-42px); opacity: 0; }
`;

const sonarPulse = keyframes`
  0% { opacity: 0.6; transform: translateY(0); }
  100% { opacity: 0; transform: translateY(11px); }
`;

const ledAlarmBlink = keyframes`
  0%, 100% { opacity: 1; }
  50% { opacity: 0.35; }
`;

const probeScanSweep = keyframes`
  0%   { opacity: 0; transform: translateX(-18px); }
  35%  { opacity: 0.9; }
  70%  { opacity: 0.9; transform: translateX(18px); }
  100% { opacity: 0; transform: translateX(22px); }
`;

const impactRipple = keyframes`
  0%   { opacity: 0; transform: scale(0.35); }
  25%  { opacity: 0.85; transform: scale(0.7); }
  100% { opacity: 0; transform: scale(1.85); }
`;

const dropWet = keyframes`
  0%   { opacity: 0; transform: translate(0, 0) scale(0.75); }
  20%  { opacity: 1; transform: translate(0, 32px) scale(1); }
  45%  { opacity: 1; transform: translate(0, 62px) scale(1); }
  75%  { opacity: 1; transform: translate(-72px, 118px) scale(0.92); }
  100% { opacity: 0; transform: translate(-102px, 174px) scale(0.5); }
`;

const dropDry = keyframes`
  0%   { opacity: 0; transform: translate(0, 0) scale(0.75); }
  20%  { opacity: 1; transform: translate(0, 32px) scale(1); }
  45%  { opacity: 1; transform: translate(0, 62px) scale(1); }
  75%  { opacity: 1; transform: translate(72px, 118px) scale(0.92); }
  100% { opacity: 0; transform: translate(102px, 174px) scale(0.5); }
`;

export const digitalTwinStyles: Record<string, SxProps<Theme>> = {
  container: {
    bgcolor: DESIGN_TOKENS.obsidian,
    border: `1px solid ${DESIGN_TOKENS.hairline}`,
    borderRadius: 2,
    p: 1.5,
    position: 'relative',
    overflow: 'hidden',
    '& svg': {
      width: '100%',
      maxHeight: 320,
      display: 'block',
    },
    '& .ir-scan-beam': {
      stroke: 'rgba(139, 146, 161, 0.42)',
      strokeWidth: 1.4,
      strokeDasharray: '4 3',
      transition: 'stroke 0.2s ease, opacity 0.2s ease',
    },
    '& .ir-scan-beam.scanning': {
      stroke: DESIGN_TOKENS.verdigris,
      strokeWidth: 2.6,
      strokeDasharray: 'none',
    },
    '& .flap-group, & .needle-group, & .gear-primary, & .gear-pinion': {
      transition: 'transform 0.5s cubic-bezier(0.34, 1.35, 0.64, 1)',
    },
    '& .liquid-group': {
      transition: 'transform 0.55s cubic-bezier(0.22, 1, 0.36, 1)',
    },
    '& .bin-led.normal-wet': { fill: DESIGN_TOKENS.steelWet },
    '& .bin-led.normal-dry': { fill: DESIGN_TOKENS.stoneDry },
    '& .bin-led.warn': { fill: DESIGN_TOKENS.ochreWarn },
    '& .bin-led.alarm': { fill: DESIGN_TOKENS.brickAlert },
    '& .waste-particle, & .probe-scanner, & .impact-ring': {
      opacity: 0,
      pointerEvents: 'none',
    },
    '& .impact-ring': {
      transformBox: 'fill-box',
      transformOrigin: 'center',
    },
    '@media (prefers-reduced-motion: no-preference)': {
      '& .wave-surface': {
        animation: `${waveDrift} 4.2s linear infinite`,
      },
      '& .wave-surface-back': {
        animation: `${waveDriftBack} 6s linear infinite`,
      },
      '& .bubble': {
        fill: 'rgba(241, 243, 245, 0.4)',
        animation: `${bubbleRise} 3.2s ease-in infinite`,
      },
      '& .bubble.b2': {
        animationDelay: '-1.1s',
        animationDuration: '3.8s',
      },
      '& .bubble.b3': {
        animationDelay: '-2.2s',
        animationDuration: '2.9s',
      },
      '& .sonar-wave': {
        fill: 'none',
        stroke: 'rgba(139, 146, 161, 0.45)',
        strokeWidth: 1.2,
        strokeLinecap: 'round',
        opacity: 0,
        animation: `${sonarPulse} 2.2s ease-out infinite`,
      },
      '& .sonar-wave.sw2': {
        animationDelay: '0.55s',
      },
      '& .bin-led.alarm': {
        animation: `${ledAlarmBlink} 0.9s ease-in-out infinite`,
      },
      '& .probe-scanner.active': {
        animation: `${probeScanSweep} 0.7s ease-in-out forwards`,
      },
      '& .impact-ring.active': {
        animation: `${impactRipple} 0.75s cubic-bezier(0.22, 1, 0.36, 1) forwards`,
      },
      '& .waste-particle.drop-wet': {
        animation: `${dropWet} 1.2s cubic-bezier(0.32, 0.08, 0.24, 1) forwards`,
      },
      '& .waste-particle.drop-dry': {
        animation: `${dropDry} 1.2s cubic-bezier(0.32, 0.08, 0.24, 1) forwards`,
      },
    },
  },
};
