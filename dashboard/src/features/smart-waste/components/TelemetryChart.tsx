import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Box, Paper, Stack, Typography } from '@mui/material';
import { DESIGN_TOKENS } from '@/theme/theme';
import type { HistoryPoint } from '~features/smart-waste/types';
import type { DashboardStrings } from '~features/smart-waste/helpers/i18n';

interface TelemetryChartProps {
  history: HistoryPoint[];
  alertThreshold: number;
  strings: DashboardStrings;
  height?: number;
}

interface ChartPoint {
  x: number;
  y: number;
}

function traceSmoothPath(ctx: CanvasRenderingContext2D, pts: ChartPoint[]): void {
  ctx.beginPath();
  ctx.moveTo(pts[0].x, pts[0].y);
  for (let i = 0; i < pts.length - 1; i += 1) {
    const midX = (pts[i].x + pts[i + 1].x) / 2;
    const midY = (pts[i].y + pts[i + 1].y) / 2;
    ctx.quadraticCurveTo(pts[i].x, pts[i].y, midX, midY);
  }
  const last = pts[pts.length - 1];
  ctx.lineTo(last.x, last.y);
}

export const TelemetryChart: React.FC<TelemetryChartProps> = ({
  history,
  alertThreshold,
  strings,
  height = 300,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const wrapRef = useRef<HTMLDivElement | null>(null);
  const revealRef = useRef<number>(0);
  const [hoverInfo, setHoverInfo] = useState<{
    idx: number;
    left: number;
    top: number;
    pt: HistoryPoint;
  } | null>(null);

  const drawChart = useCallback(
    (activeIdx: number, revealProgress: number) => {
      const canvas = canvasRef.current;
      const wrap = wrapRef.current;
      if (!canvas || !wrap) return;

      const rect = wrap.getBoundingClientRect();
      if (!rect.width || !rect.height) return;

      const dpr = window.devicePixelRatio || 1;
      canvas.width = rect.width * dpr;
      canvas.height = rect.height * dpr;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      ctx.scale(dpr, dpr);

      const w = rect.width;
      const h = rect.height;
      const pad = { top: 18, right: 18, bottom: 28, left: 42 };
      const plotW = w - pad.left - pad.right;
      const plotH = h - pad.top - pad.bottom;

      ctx.clearRect(0, 0, w, h);

      ctx.font = '11px "JetBrains Mono", monospace';
      ctx.textAlign = 'right';
      ctx.textBaseline = 'middle';

      [0, 25, 50, 75, 100].forEach((val) => {
        const y = pad.top + plotH - (val / 100) * plotH;
        ctx.strokeStyle = 'rgba(139, 146, 161, 0.14)';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(pad.left, y);
        ctx.lineTo(w - pad.right, y);
        ctx.stroke();

        ctx.fillStyle = DESIGN_TOKENS.ash;
        ctx.fillText(`${val}%`, pad.left - 8, y);
      });

      const thresholdY = pad.top + plotH - (alertThreshold / 100) * plotH;
      ctx.save();
      ctx.strokeStyle = DESIGN_TOKENS.ochreWarn;
      ctx.setLineDash([5, 4]);
      ctx.lineWidth = 1.25;
      ctx.beginPath();
      ctx.moveTo(pad.left, thresholdY);
      ctx.lineTo(w - pad.right, thresholdY);
      ctx.stroke();
      ctx.restore();

      ctx.fillStyle = DESIGN_TOKENS.ochreWarn;
      ctx.textAlign = 'right';
      ctx.fillText(`${alertThreshold}%`, w - pad.right - 2, thresholdY - 8);

      if (history.length < 2) return;

      const buildPoints = (key: 'wet' | 'dry'): ChartPoint[] =>
        history.map((pt, idx) => ({
          x: pad.left + (idx / (history.length - 1)) * plotW,
          y: pad.top + plotH - (pt[key] / 100) * plotH,
        }));

      const drawSeries = (key: 'wet' | 'dry', strokeColor: string, fillAlpha: string): ChartPoint[] => {
        const pts = buildPoints(key);

        ctx.save();
        ctx.beginPath();
        ctx.rect(pad.left - 4, 0, (plotW + 8) * revealProgress, h);
        ctx.clip();

        traceSmoothPath(ctx, pts);
        ctx.lineTo(pad.left + plotW, pad.top + plotH);
        ctx.lineTo(pad.left, pad.top + plotH);
        ctx.closePath();

        const grad = ctx.createLinearGradient(0, pad.top, 0, pad.top + plotH);
        grad.addColorStop(0, fillAlpha);
        grad.addColorStop(1, 'rgba(9, 10, 13, 0)');
        ctx.fillStyle = grad;
        ctx.fill();

        traceSmoothPath(ctx, pts);
        ctx.strokeStyle = strokeColor;
        ctx.lineWidth = 2.4;
        ctx.stroke();

        const lastPt = pts[pts.length - 1];
        ctx.beginPath();
        ctx.arc(lastPt.x, lastPt.y, 4, 0, Math.PI * 2);
        ctx.fillStyle = strokeColor;
        ctx.fill();

        ctx.beginPath();
        ctx.arc(lastPt.x, lastPt.y, 7.5, 0, Math.PI * 2);
        ctx.strokeStyle = strokeColor;
        ctx.globalAlpha = 0.35;
        ctx.lineWidth = 1.5;
        ctx.stroke();
        ctx.restore();

        return pts;
      };

      const wetPts = drawSeries('wet', DESIGN_TOKENS.steelWet, 'rgba(75, 139, 190, 0.22)');
      const dryPts = drawSeries('dry', DESIGN_TOKENS.stoneDry, 'rgba(196, 201, 212, 0.14)');

      if (activeIdx >= 0 && activeIdx < history.length) {
        const x = wetPts[activeIdx].x;
        ctx.strokeStyle = 'rgba(241, 243, 245, 0.25)';
        ctx.setLineDash([4, 4]);
        ctx.beginPath();
        ctx.moveTo(x, pad.top);
        ctx.lineTo(x, pad.top + plotH);
        ctx.stroke();
        ctx.setLineDash([]);

        [
          { pt: wetPts[activeIdx], c: DESIGN_TOKENS.steelWet },
          { pt: dryPts[activeIdx], c: DESIGN_TOKENS.stoneDry },
        ].forEach(({ pt, c }) => {
          ctx.beginPath();
          ctx.arc(pt.x, pt.y, 4.5, 0, Math.PI * 2);
          ctx.fillStyle = c;
          ctx.fill();
          ctx.strokeStyle = DESIGN_TOKENS.chalk;
          ctx.lineWidth = 1.5;
          ctx.stroke();
        });
      }

      ctx.fillStyle = DESIGN_TOKENS.ash;
      ctx.textAlign = 'left';
      ctx.fillText(history[0].time, pad.left, h - 8);
      ctx.textAlign = 'right';
      ctx.fillText(history[history.length - 1].time, w - pad.right, h - 8);
    },
    [alertThreshold, history],
  );

  // Progressive curve draw-in animation on mount (respects prefers-reduced-motion)
  useEffect(() => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReduced) {
      revealRef.current = 1;
      drawChart(hoverInfo ? hoverInfo.idx : -1, 1);
      return;
    }

    let rafId = 0;
    const start = performance.now();
    const duration = 680;

    const animate = (now: number) => {
      const progress = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - progress, 3);
      revealRef.current = eased;
      drawChart(-1, eased);
      if (progress < 1) {
        rafId = requestAnimationFrame(animate);
      }
    };

    rafId = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(rafId);
  }, [drawChart]);

  useEffect(() => {
    drawChart(hoverInfo ? hoverInfo.idx : -1, revealRef.current || 1);
  }, [drawChart, hoverInfo]);

  useEffect(() => {
    const onResize = () => drawChart(hoverInfo ? hoverInfo.idx : -1, 1);
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, [drawChart, hoverInfo]);

  const handleMouseMove = useCallback(
    (e: React.MouseEvent<HTMLCanvasElement>) => {
      if (history.length < 2 || !canvasRef.current) return;
      const rect = canvasRef.current.getBoundingClientRect();
      const padLeft = 42;
      const padRight = 18;
      const plotW = rect.width - padLeft - padRight;
      const relX = Math.max(0, Math.min(plotW, e.clientX - rect.left - padLeft));
      const idx = Math.round((relX / plotW) * (history.length - 1));
      const xPos = padLeft + (idx / (history.length - 1)) * plotW;

      setHoverInfo({
        idx,
        left: xPos,
        top: Math.max(42, e.clientY - rect.top),
        pt: history[idx],
      });
    },
    [history],
  );

  const handleMouseLeave = useCallback(() => {
    setHoverInfo(null);
  }, []);

  return (
    <Paper sx={{ p: 2.5 }}>
      <Stack direction="row" justifyContent="space-between" alignItems="flex-start" gap={1.5} mb={2}>
        <Box>
          <Typography variant="h6" fontSize="1.05rem">
            {strings.chartTitle}
          </Typography>
          <Typography variant="caption" color="text.secondary">
            {strings.chartSub}
          </Typography>
        </Box>
        <Stack direction="row" spacing={1.5} fontWeight={700}>
          <Typography variant="caption" sx={{ color: DESIGN_TOKENS.steelWet, fontWeight: 700 }}>
            ● {strings.wetShort}
          </Typography>
          <Typography variant="caption" sx={{ color: DESIGN_TOKENS.stoneDry, fontWeight: 700 }}>
            ● {strings.dryShort}
          </Typography>
        </Stack>
      </Stack>

      <Box ref={wrapRef} sx={{ position: 'relative', height, width: '100%' }}>
        <canvas
          ref={canvasRef}
          onMouseMove={handleMouseMove}
          onMouseLeave={handleMouseLeave}
          style={{ width: '100%', height: '100%', display: 'block', cursor: 'crosshair' }}
        />
        {hoverInfo && (
          <Box
            sx={{
              position: 'absolute',
              left: hoverInfo.left,
              top: hoverInfo.top,
              transform: 'translate(-50%, -115%)',
              pointerEvents: 'none',
              bgcolor: DESIGN_TOKENS.obsidian,
              border: `1px solid ${DESIGN_TOKENS.hairline}`,
              borderRadius: 1.5,
              px: 1.25,
              py: 0.75,
              fontFamily: DESIGN_TOKENS.monoFont,
              fontSize: 12,
              whiteSpace: 'nowrap',
              zIndex: 5,
            }}
          >
            <strong>{hoverInfo.pt.time}</strong>
            <div>
              {strings.wetShort}: {hoverInfo.pt.wet}% | {strings.dryShort}: {hoverInfo.pt.dry}%
            </div>
          </Box>
        )}
      </Box>
    </Paper>
  );
};

export default TelemetryChart;
