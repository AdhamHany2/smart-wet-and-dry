import React, { memo, useEffect, useState } from 'react';
import { Box } from '@mui/material';
import { DESIGN_TOKENS } from '@/theme/theme';
import { digitalTwinStyles } from '~features/smart-waste/components/DigitalTwinBin.styles';
import type { WasteTelemetry } from '~features/smart-waste/types';

interface DigitalTwinBinProps {
  telemetry: WasteTelemetry;
  alertThreshold: number;
}

const CALIBRATION_TICKS = [25, 50, 75];

const DigitalTwinBinComponent: React.FC<DigitalTwinBinProps> = ({ telemetry, alertThreshold }) => {
  const [animState, setAnimState] = useState<'idle' | 'wet' | 'dry'>('idle');
  const [probeScanning, setProbeScanning] = useState(false);
  const [impactSide, setImpactSide] = useState<'none' | 'wet' | 'dry'>('none');

  useEffect(() => {
    const { seq, type } = telemetry.lastDropTrigger;
    if (!seq || !type) return;

    setAnimState('idle');
    setProbeScanning(false);
    setImpactSide('none');

    const startTimer = setTimeout(() => setAnimState(type), 20);
    const scanTimer = setTimeout(() => setProbeScanning(true), 280);
    const impactTimer = setTimeout(() => setImpactSide(type), 860);
    const endTimer = setTimeout(() => {
      setAnimState('idle');
      setProbeScanning(false);
      setImpactSide('none');
    }, 1650);

    return () => {
      clearTimeout(startTimer);
      clearTimeout(scanTimer);
      clearTimeout(impactTimer);
      clearTimeout(endTimer);
    };
  }, [telemetry.lastDropTrigger]);

  const angle = telemetry.servoPos === 1 ? -32 : telemetry.servoPos === 2 ? 32 : 0;
  const degLabel = telemetry.servoPos === 1 ? '30 DEG' : telemetry.servoPos === 2 ? '150 DEG' : '90 DEG';
  const isSystemRunning = telemetry.systemActive === 1;

  const maxH = 128;
  const wetOffset = Math.round(maxH - (telemetry.wetFill / 100) * maxH);
  const dryOffset = Math.round(maxH - (telemetry.dryFill / 100) * maxH);
  const thresholdY = 132 + ((100 - alertThreshold) / 100) * maxH;

  const warnLevel = Math.max(50, alertThreshold - 15);
  const wetLedClass =
    telemetry.wetFill >= alertThreshold ? 'alarm' : telemetry.wetFill >= warnLevel ? 'warn' : 'normal-wet';
  const dryLedClass =
    telemetry.dryFill >= alertThreshold ? 'alarm' : telemetry.dryFill >= warnLevel ? 'warn' : 'normal-dry';

  const wetRuleClass =
    telemetry.wetFill >= alertThreshold ? 'alarm' : telemetry.wetFill >= warnLevel ? 'hot' : '';
  const dryRuleClass =
    telemetry.dryFill >= alertThreshold ? 'alarm' : telemetry.dryFill >= warnLevel ? 'hot' : '';

  const routingWet = telemetry.servoPos === 1 || animState === 'wet';
  const routingDry = telemetry.servoPos === 2 || animState === 'dry';

  return (
    <Box sx={digitalTwinStyles.container}>
      <svg viewBox="0 0 420 295" role="img" aria-label="Calibrated Split-Axis Waste Segregator Twin">
        <defs>
          <pattern id="dryHatch" width="10" height="10" patternUnits="userSpaceOnUse" patternTransform="rotate(35)">
            <line x1="0" y1="0" x2="0" y2="10" stroke="rgba(17, 19, 24, 0.32)" strokeWidth="2" />
          </pattern>
          <clipPath id="wetBinClip">
            <rect x="40" y="132" width="136" height="128" rx="8" />
          </clipPath>
          <clipPath id="dryBinClip">
            <rect x="244" y="132" width="136" height="128" rx="8" />
          </clipPath>
        </defs>

        {/* Main Chassis Frame */}
        <rect
          x="22"
          y="54"
          width="376"
          height="226"
          rx="10"
          fill={DESIGN_TOKENS.graphite}
          stroke={DESIGN_TOKENS.hairline}
          strokeWidth="1.5"
        />
        <rect x="18" y="50" width="384" height="8" rx="3" fill={DESIGN_TOKENS.recessed} stroke={DESIGN_TOKENS.hairline} />

        {/* Intake Chute & Ultrasonic US-1 Gate */}
        <path
          d="M156 10 L264 10 L248 54 L172 54 Z"
          fill={DESIGN_TOKENS.recessed}
          stroke={DESIGN_TOKENS.hairline}
          strokeWidth="1.5"
        />
        <rect x="152" y="6" width="116" height="5" rx="2" fill={DESIGN_TOKENS.hairline} />
        <text
          x="210"
          y="23"
          textAnchor="middle"
          fill={DESIGN_TOKENS.ash}
          fontFamily={DESIGN_TOKENS.monoFont}
          fontSize="8"
          fontWeight="700"
          letterSpacing="1"
        >
          INLET / US-1
        </text>

        <circle cx="168" cy="36" r="3.5" fill={DESIGN_TOKENS.ash} />
        <circle cx="252" cy="36" r="3.5" fill={DESIGN_TOKENS.ash} />
        <line
          x1="172"
          y1="36"
          x2="248"
          y2="36"
          className={`ir-scan-beam ${animState !== 'idle' ? 'scanning' : ''}`}
        />
        {/* Live Inlet Ultrasonic #1 Sonar Pulses */}
        <path
          d="M 200 39 Q 210 44 220 39"
          className={`inlet-sonar ${animState !== 'idle' ? 'busy' : ''}`}
        />
        <path
          d="M 195 44 Q 210 50 225 44"
          className={`inlet-sonar s2 ${animState !== 'idle' ? 'busy' : ''}`}
        />

        {/* Diverter Chamber + Signature Servo Protractor Arc & Sweep Needle */}
        <path
          d="M150 58 L270 58 L286 124 L134 124 Z"
          fill={DESIGN_TOKENS.obsidian}
          stroke={DESIGN_TOKENS.hairline}
          strokeWidth="1"
        />
        <path
          d="M 164 94 A 46 46 0 0 1 256 94"
          fill="none"
          stroke={DESIGN_TOKENS.hairline}
          strokeWidth="1.2"
          strokeDasharray="3 3"
        />
        <g className="needle-group" transform={`rotate(${angle} 210 94)`}>
          <line x1="210" y1="94" x2="210" y2="54" stroke={DESIGN_TOKENS.verdigris} strokeWidth="1.5" opacity="0.8" />
          <circle cx="210" cy="54" r="2.2" fill={DESIGN_TOKENS.verdigris} />
        </g>
        <text x="154" y="96" textAnchor="end" fill={DESIGN_TOKENS.ash} fontFamily={DESIGN_TOKENS.monoFont} fontSize="7.5">
          30°
        </text>
        <text x="210" y="67" textAnchor="middle" fill={DESIGN_TOKENS.ash} fontFamily={DESIGN_TOKENS.monoFont} fontSize="7.5">
          90°
        </text>
        <text x="266" y="96" textAnchor="start" fill={DESIGN_TOKENS.ash} fontFamily={DESIGN_TOKENS.monoFont} fontSize="7.5">
          150°
        </text>

        {/* Directional Routing Chevrons (Wet Left / Dry Right) */}
        <path
          d="M 164 103 L 157 109 L 164 115"
          className={`route-chevron left ${routingWet ? 'active' : ''}`}
        />
        <path
          d="M 155 103 L 148 109 L 155 115"
          className={`route-chevron left delay ${routingWet ? 'active' : ''}`}
        />
        <path
          d="M 256 103 L 263 109 L 256 115"
          className={`route-chevron right ${routingDry ? 'active' : ''}`}
        />
        <path
          d="M 265 103 L 272 109 L 265 115"
          className={`route-chevron right delay ${routingDry ? 'active' : ''}`}
        />

        {/* Falling Parcel */}
        <g className={`waste-particle ${animState === 'wet' ? 'drop-wet' : animState === 'dry' ? 'drop-dry' : ''}`}>
          <circle
            cx="210"
            cy="18"
            r="8.5"
            fill={DESIGN_TOKENS.graphite}
            stroke={animState === 'dry' ? DESIGN_TOKENS.stoneDry : DESIGN_TOKENS.steelWet}
            strokeWidth="2.5"
          />
        </g>

        {/* Tilting Moisture Tray & Interlocking Dual Servo Gears */}
        <g className="flap-group" transform={`rotate(${angle} 210 94)`}>
          <rect
            x="170"
            y="90"
            width="80"
            height="7"
            rx="3"
            fill="#475569"
            stroke={DESIGN_TOKENS.ash}
            strokeWidth="1"
          />
          <rect x="188" y="86" width="44" height="3.5" rx="1.5" fill={DESIGN_TOKENS.ochreWarn} />
          <rect
            x="204"
            y="84"
            width="12"
            height="7"
            rx="2"
            fill={DESIGN_TOKENS.verdigris}
            className={`probe-scanner ${probeScanning ? 'active' : ''}`}
          />
        </g>

        {/* Primary Drive Gear (210, 94) + Meshed Counter-Rotating Pinion Gear (227, 94) */}
        <g className="gear-primary" transform={`translate(210, 94) rotate(${angle * 2})`}>
          <circle cx="0" cy="0" r="10" fill={DESIGN_TOKENS.obsidian} stroke={DESIGN_TOKENS.verdigris} strokeWidth="2" />
          <line x1="-7" y1="0" x2="7" y2="0" stroke={DESIGN_TOKENS.verdigris} strokeWidth="1.6" />
          <line x1="0" y1="-7" x2="0" y2="7" stroke={DESIGN_TOKENS.verdigris} strokeWidth="1.6" />
          <circle cx="0" cy="0" r="3" fill={DESIGN_TOKENS.chalk} />
        </g>
        <g className="gear-pinion" transform={`translate(227, 94) rotate(${-angle * 2.6})`}>
          <circle cx="0" cy="0" r="6" fill={DESIGN_TOKENS.obsidian} stroke={DESIGN_TOKENS.ash} strokeWidth="1.5" />
          <line x1="-4.5" y1="0" x2="4.5" y2="0" stroke={DESIGN_TOKENS.ash} strokeWidth="1.2" />
          <line x1="0" y1="-4.5" x2="0" y2="4.5" stroke={DESIGN_TOKENS.ash} strokeWidth="1.2" />
          <circle cx="0" cy="0" r="1.8" fill={DESIGN_TOKENS.chalk} />
        </g>

        {/* Center Monospace Telemetry Spine + Live Animated Data Bus */}
        <path
          d="M 178 154 L 178 216"
          className={`spine-bus ${isSystemRunning ? 'active' : ''}`}
        />
        <path
          d="M 242 154 L 242 216"
          className={`spine-bus ${isSystemRunning ? 'active' : ''}`}
        />
        <circle cx="178" cy="155" r="2.1" className={`spine-dot ${isSystemRunning ? 'active' : ''}`} />
        <circle cx="242" cy="155" r="2.1" className={`spine-dot d2 ${isSystemRunning ? 'active' : ''}`} />

        <rect
          x="182"
          y="148"
          width="56"
          height="74"
          rx="6"
          fill={DESIGN_TOKENS.obsidian}
          stroke={DESIGN_TOKENS.hairline}
          strokeWidth="1.2"
        />
        <text
          x="210"
          y="163"
          textAnchor="middle"
          fill={DESIGN_TOKENS.ash}
          fontFamily={DESIGN_TOKENS.monoFont}
          fontSize="6.8"
          fontWeight="700"
        >
          SPINE V4-V6
        </text>
        <line x1="188" y1="168" x2="232" y2="168" stroke={DESIGN_TOKENS.hairline} strokeWidth="1" />
        <text
          x="210"
          y="183"
          textAnchor="middle"
          fill={isSystemRunning ? DESIGN_TOKENS.verdigris : DESIGN_TOKENS.brickAlert}
          fontFamily={DESIGN_TOKENS.monoFont}
          fontSize="9"
          fontWeight="700"
        >
          {isSystemRunning ? 'RUN' : 'PAUSE'}
        </text>
        <text
          x="210"
          y="198"
          textAnchor="middle"
          fill={DESIGN_TOKENS.chalk}
          fontFamily={DESIGN_TOKENS.monoFont}
          fontSize="8.5"
          fontWeight="700"
        >
          {telemetry.mode === 1 ? 'MANUAL' : 'AUTO'}
        </text>
        <text
          x="210"
          y="213"
          textAnchor="middle"
          fill={DESIGN_TOKENS.ash}
          fontFamily={DESIGN_TOKENS.monoFont}
          fontSize="8.5"
          fontWeight="700"
        >
          {degLabel}
        </text>

        {/* WET CHAMBER (LEFT) */}
        <rect
          x="40"
          y="132"
          width="136"
          height="128"
          rx="8"
          fill={DESIGN_TOKENS.obsidian}
          stroke={DESIGN_TOKENS.hairline}
          strokeWidth="1.4"
        />
        <rect x="48" y="126" width="120" height="3" rx="1.5" className={`bin-led ${wetLedClass}`} />
        <g clipPath="url(#wetBinClip)">
          <g className="liquid-group" transform={`translate(0, ${wetOffset})`}>
            <path
              className="wave-surface-back"
              d="M-20 130 Q 14 136, 48 130 T 116 130 T 184 130 T 252 130 L 252 270 L -20 270 Z"
              fill={DESIGN_TOKENS.steelWet}
              opacity="0.35"
            />
            <path
              className="wave-surface"
              d="M-20 132 Q 14 126, 48 132 T 116 132 T 184 132 T 252 132 L 252 270 L -20 270 Z"
              fill={DESIGN_TOKENS.steelWet}
              opacity="0.78"
            />
            <circle cx="72" cy="178" r="2.8" className="bubble" />
            <circle cx="118" cy="196" r="3.4" className="bubble b2" />
            <circle cx="148" cy="170" r="2.4" className="bubble b3" />
          </g>
          {/* Threshold Rule Line */}
          <line x1="40" y1={thresholdY} x2="176" y2={thresholdY} className={`threshold-rule ${wetRuleClass}`} />
          {/* Twin Meniscus Impact Ripples */}
          <circle
            cx="108"
            cy={Math.max(146, Math.min(248, 132 + wetOffset))}
            r="16"
            fill="none"
            stroke={DESIGN_TOKENS.chalk}
            strokeWidth="2"
            className={`impact-ring ${impactSide === 'wet' ? 'active' : ''}`}
          />
          <circle
            cx="108"
            cy={Math.max(146, Math.min(248, 132 + wetOffset))}
            r="12"
            fill="none"
            stroke={DESIGN_TOKENS.steelWet}
            strokeWidth="1.5"
            className={`impact-ring r2 ${impactSide === 'wet' ? 'active' : ''}`}
          />
          {/* Ultrasonic Module */}
          <rect x="88" y="133" width="40" height="8" rx="2" fill={DESIGN_TOKENS.recessed} stroke={DESIGN_TOKENS.hairline} />
          <circle cx="98" cy="137" r="2.5" fill={DESIGN_TOKENS.ash} />
          <circle cx="118" cy="137" r="2.5" fill={DESIGN_TOKENS.ash} />
          <path d="M97 145 Q108 151 119 145" className="sonar-wave" />
          <path d="M92 152 Q108 160 124 152" className="sonar-wave sw2" />
          {CALIBRATION_TICKS.map((pct) => {
            const yPos = 132 + ((100 - pct) / 100) * 128;
            return (
              <g key={`wet-tick-${pct}`}>
                <line x1="40" y1={yPos} x2="50" y2={yPos} stroke={DESIGN_TOKENS.ash} strokeWidth="1" opacity="0.65" />
                <text x="53" y={yPos + 2.5} fill={DESIGN_TOKENS.ash} fontFamily={DESIGN_TOKENS.monoFont} fontSize="7" opacity="0.75">
                  {pct}%
                </text>
              </g>
            );
          })}
        </g>
        <text x="108" y="200" textAnchor="middle" fill={DESIGN_TOKENS.chalk} fontFamily={DESIGN_TOKENS.monoFont} fontSize="18" fontWeight="700">
          {telemetry.wetFill.toFixed(1)}%
        </text>
        <text x="108" y="219" textAnchor="middle" fill={DESIGN_TOKENS.ash} fontFamily={DESIGN_TOKENS.monoFont} fontSize="9.5" fontWeight="700" letterSpacing="1">
          WET BIN
        </text>

        {/* DRY CHAMBER (RIGHT) */}
        <rect
          x="244"
          y="132"
          width="136"
          height="128"
          rx="8"
          fill={DESIGN_TOKENS.obsidian}
          stroke={DESIGN_TOKENS.hairline}
          strokeWidth="1.4"
        />
        <rect x="252" y="126" width="120" height="3" rx="1.5" className={`bin-led ${dryLedClass}`} />
        <g clipPath="url(#dryBinClip)">
          <g className="liquid-group" transform={`translate(0, ${dryOffset})`}>
            <rect x="244" y="132" width="136" height="138" fill={DESIGN_TOKENS.stoneDry} opacity="0.72" />
            <rect x="244" y="132" width="136" height="138" fill="url(#dryHatch)" />
            <line x1="244" y1="133" x2="380" y2="133" stroke={DESIGN_TOKENS.chalk} strokeWidth="2" opacity="0.7" />
            {/* Animated Dry Chamber Granular Indicators */}
            <rect x="272" y="146" width="6" height="4" rx="1" fill={DESIGN_TOKENS.chalk} className="dry-chip" />
            <rect x="310" y="158" width="7" height="4" rx="1" fill={DESIGN_TOKENS.chalk} className="dry-chip c2" />
            <rect x="344" y="149" width="5" height="4" rx="1" fill={DESIGN_TOKENS.chalk} className="dry-chip c3" />
          </g>
          {/* Threshold Rule Line */}
          <line x1="244" y1={thresholdY} x2="380" y2={thresholdY} className={`threshold-rule ${dryRuleClass}`} />
          {/* Twin Impact Ripples */}
          <circle
            cx="312"
            cy={Math.max(146, Math.min(248, 132 + dryOffset))}
            r="16"
            fill="none"
            stroke={DESIGN_TOKENS.chalk}
            strokeWidth="2"
            className={`impact-ring ${impactSide === 'dry' ? 'active' : ''}`}
          />
          <circle
            cx="312"
            cy={Math.max(146, Math.min(248, 132 + dryOffset))}
            r="12"
            fill="none"
            stroke={DESIGN_TOKENS.stoneDry}
            strokeWidth="1.5"
            className={`impact-ring r2 ${impactSide === 'dry' ? 'active' : ''}`}
          />
          <rect x="292" y="133" width="40" height="8" rx="2" fill={DESIGN_TOKENS.recessed} stroke={DESIGN_TOKENS.hairline} />
          <circle cx="302" cy="137" r="2.5" fill={DESIGN_TOKENS.ash} />
          <circle cx="322" cy="137" r="2.5" fill={DESIGN_TOKENS.ash} />
          <path d="M301 145 Q312 151 323 145" className="sonar-wave" />
          <path d="M296 152 Q312 160 328 152" className="sonar-wave sw2" />
          {CALIBRATION_TICKS.map((pct) => {
            const yPos = 132 + ((100 - pct) / 100) * 128;
            return (
              <g key={`dry-tick-${pct}`}>
                <line x1="370" y1={yPos} x2="380" y2={yPos} stroke={DESIGN_TOKENS.ash} strokeWidth="1" opacity="0.65" />
                <text x="367" y={yPos + 2.5} textAnchor="end" fill={DESIGN_TOKENS.ash} fontFamily={DESIGN_TOKENS.monoFont} fontSize="7" opacity="0.75">
                  {pct}%
                </text>
              </g>
            );
          })}
        </g>
        <text x="312" y="200" textAnchor="middle" fill={DESIGN_TOKENS.chalk} fontFamily={DESIGN_TOKENS.monoFont} fontSize="18" fontWeight="700">
          {telemetry.dryFill.toFixed(1)}%
        </text>
        <text x="312" y="219" textAnchor="middle" fill={DESIGN_TOKENS.ash} fontFamily={DESIGN_TOKENS.monoFont} fontSize="9.5" fontWeight="700" letterSpacing="1">
          DRY BIN
        </text>
      </svg>
    </Box>
  );
};

export const DigitalTwinBin = memo(DigitalTwinBinComponent);
export default DigitalTwinBin;
