import { useEffect, useRef } from 'react';

interface ParticleMorphTitleProps {
  text: string;
  berserkMode?: boolean;
}

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  homeX: number;
  homeY: number;
  alpha: number;
  size: number;
  seed: number;
  band: 0 | 1 | 2; // 0: tight core, 1: medium drift, 2: far ember spark
}

function seededRandom(seed: number): number {
  const x = Math.sin(seed * 12.9898 + 78.233) * 43758.5453;
  return x - Math.floor(x);
}

function measureTrackedWidth(
  ctx: CanvasRenderingContext2D,
  str: string,
  trackingPx: number
): number {
  let w = 0;
  for (let i = 0; i < str.length; i++) {
    w += ctx.measureText(str[i]).width;
    if (i < str.length - 1) w += trackingPx;
  }
  return w;
}

function splitLinesMatchingDom(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
  trackingPx: number,
  singleLine: boolean
): string[] {
  const clean = text.trim();
  if (singleLine) return [clean];

  const words = clean.split(/\s+/);
  if (words.length <= 1) return [clean];

  const lines: string[] = [];
  let current = words[0];
  for (let i = 1; i < words.length; i++) {
    const candidate = `${current} ${words[i]}`;
    if (measureTrackedWidth(ctx, candidate, trackingPx) <= maxWidth) {
      current = candidate;
    } else {
      lines.push(current);
      current = words[i];
    }
  }
  lines.push(current);
  return lines;
}

export function ParticleMorphTitle({
  text,
  berserkMode = false,
}: ParticleMorphTitleProps) {
  const stageRef = useRef<HTMLDivElement | null>(null);
  const titleRef = useRef<HTMLHeadingElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const berserkRef = useRef(berserkMode);

  useEffect(() => {
    berserkRef.current = berserkMode;
  }, [berserkMode]);

  useEffect(() => {
    const stage = stageRef.current;
    const titleEl = titleRef.current;
    const canvas = canvasRef.current;
    if (!stage || !titleEl || !canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const motionScale = reducedMotion ? 0.65 : 1;

    let disposed = false;
    let rafId = 0;
    let particles: Particle[] = [];

    let canvasW = 0;
    let canvasH = 0;
    let offsetX = 0;
    let offsetY = 0;
    let titleW = 0;
    let titleH = 0;
    let dpr = 1;

    const pointer = {
      x: -9999,
      y: -9999,
      active: false,
      brushX: 0,
      brushY: 0,
      exposure: 0,
      initialized: false,
    };

    const clearMask = () => {
      titleEl.style.maskImage = '';
      titleEl.style.webkitMaskImage = '';
    };

    const applyMask = (mx: number, my: number, radius: number, exposure: number) => {
      if (exposure <= 0.015) {
        clearMask();
        return;
      }
      const rInner = Math.max(0, radius * 0.36);
      const rMid = Math.max(rInner + 4, radius * 0.68);
      const rOuter = Math.max(rMid + 6, radius * 1.02);
      const mask = `radial-gradient(circle at ${mx.toFixed(1)}px ${my.toFixed(1)}px, transparent 0px, transparent ${rInner.toFixed(1)}px, rgba(0, 0, 0, 0.42) ${rMid.toFixed(1)}px, #000000 ${rOuter.toFixed(1)}px)`;
      titleEl.style.maskImage = mask;
      titleEl.style.webkitMaskImage = mask;
    };

    const sampleParticles = () => {
      if (disposed) return;

      const titleRect = titleEl.getBoundingClientRect();
      const canvasRect = canvas.getBoundingClientRect();
      if (
        titleRect.width < 10 ||
        titleRect.height < 10 ||
        canvasRect.width < 10 ||
        canvasRect.height < 10
      ) {
        return;
      }

      canvasW = canvasRect.width;
      canvasH = canvasRect.height;
      offsetX = titleRect.left - canvasRect.left;
      offsetY = titleRect.top - canvasRect.top;
      titleW = titleRect.width;
      titleH = titleRect.height;
      dpr = Math.min(window.devicePixelRatio || 1, 2);

      canvas.width = Math.max(1, Math.round(canvasW * dpr));
      canvas.height = Math.max(1, Math.round(canvasH * dpr));

      const cs = window.getComputedStyle(titleEl);
      const fontSize = parseFloat(cs.fontSize) || 64;
      const fontFamily = cs.fontFamily || "'Cinzel', Georgia, serif";
      const fontWeight = cs.fontWeight || '900';
      const rawTracking = parseFloat(cs.letterSpacing);
      const trackingPx = Number.isFinite(rawTracking) ? rawTracking : fontSize * 0.06;
      const rawLH = parseFloat(cs.lineHeight);
      const lineHeightRatio = Number.isFinite(rawLH) ? rawLH / fontSize : 0.96;

      const sampleScale = 1;
      const vPad = Math.ceil(fontSize * 0.35 * sampleScale);
      const offW = Math.max(32, Math.ceil(titleW * sampleScale) + 24);
      const offH = Math.max(32, Math.ceil(titleH * sampleScale) + vPad * 2);

      const offscreen = document.createElement('canvas');
      offscreen.width = offW;
      offscreen.height = offH;
      const octx = offscreen.getContext('2d', { willReadFrequently: true });
      if (!octx) return;

      octx.clearRect(0, 0, offW, offH);
      octx.font = `${fontWeight} ${fontSize * sampleScale}px ${fontFamily}`;
      octx.fillStyle = '#ffffff';
      octx.textBaseline = 'middle';
      octx.textAlign = 'left';

      const domSingleLine = titleH < fontSize * lineHeightRatio * 1.45;
      const lines = splitLinesMatchingDom(
        octx,
        text,
        titleW * sampleScale * 1.02,
        trackingPx * sampleScale,
        domSingleLine
      );

      const lineStep = fontSize * sampleScale * lineHeightRatio;
      const metrics = octx.measureText('HANSHAL');
      const ascent = metrics.actualBoundingBoxAscent || fontSize * 0.72;
      const descent = metrics.actualBoundingBoxDescent || fontSize * 0.04;
      const visualOffset = (ascent - descent) / 2;
      const totalH = lines.length * lineStep;
      const startY = offH / 2 - totalH / 2 + lineStep / 2 + visualOffset;

      octx.textBaseline = 'alphabetic';
      lines.forEach((line, lineIdx) => {
        const lineW = measureTrackedWidth(octx, line, trackingPx * sampleScale);
        let cursorX = offW / 2 - lineW / 2;
        const lineY = startY + lineIdx * lineStep;

        for (let i = 0; i < line.length; i++) {
          const ch = line[i];
          octx.fillText(ch, cursorX, lineY);
          cursorX += octx.measureText(ch).width + trackingPx * sampleScale;
        }
      });

      const { data } = octx.getImageData(0, 0, offW, offH);

      let step = fontSize >= 60 ? 2.4 : 2;
      const collect = (stride: number) => {
        const pts: { x: number; y: number; alpha: number }[] = [];
        const s = Math.max(1, Math.round(stride));
        for (let y = 0; y < offH; y += s) {
          const row = y * offW;
          for (let x = 0; x < offW; x += s) {
            const a = data[(row + x) * 4 + 3];
            if (a > 72) {
              const homeX = offsetX + (x - 12) / sampleScale;
              const homeY = offsetY + (y - vPad) / sampleScale;
              pts.push({ x: homeX, y: homeY, alpha: a / 255 });
            }
          }
        }
        return pts;
      };

      let sampled = collect(step);
      if (sampled.length > 4200) {
        sampled = collect(3);
        step = 3;
      }

      const baseGrain = fontSize >= 60 ? 2.8 : 2.2;
      particles = sampled.map((pt, idx) => {
        const s = seededRandom(idx + 11);
        const band: 0 | 1 | 2 = s < 0.65 ? 0 : s < 0.91 ? 1 : 2;
        const grain = baseGrain * (band === 0 ? 1 : band === 1 ? 0.95 : 1.15) * (0.78 + 0.3 * pt.alpha);
        return {
          x: pt.x,
          y: pt.y,
          vx: 0,
          vy: 0,
          homeX: pt.x,
          homeY: pt.y,
          alpha: pt.alpha,
          size: grain,
          seed: s,
          band,
        };
      });
    };

    let lastTime = performance.now();

    const startLoop = () => {
      if (!rafId && !disposed) {
        lastTime = performance.now();
        rafId = requestAnimationFrame(frame);
      }
    };

    const frame = (now: number) => {
      rafId = 0;
      if (disposed || particles.length === 0) return;

      const dt = Math.min(Math.max((now - lastTime) / 1000, 0.001), 0.05);
      lastTime = now;

      const isMobile = canvasW < 540;
      const brushMaxRadius = isMobile ? 84 : 124;
      const approachRange = isMobile ? 90 : 135;

      // Compute shortest distance from pointer to the title bounding box
      let targetExposure = 0;
      if (pointer.active) {
        const clampedX = Math.max(offsetX, Math.min(offsetX + titleW, pointer.x));
        const clampedY = Math.max(offsetY, Math.min(offsetY + titleH, pointer.y));
        const distToBox = Math.hypot(pointer.x - clampedX, pointer.y - clampedY);
        if (distToBox < approachRange) {
          targetExposure = Math.min(1, (1 - distToBox / approachRange) * 1.45);
        }
      }

      if (!pointer.initialized && pointer.active) {
        pointer.brushX = pointer.x;
        pointer.brushY = pointer.y;
        pointer.initialized = true;
      }

      // Smooth brush follow + asymmetric attack/release rates
      const followRate = 1 - Math.exp(-20 * dt);
      if (pointer.active) {
        pointer.brushX += (pointer.x - pointer.brushX) * followRate;
        pointer.brushY += (pointer.y - pointer.brushY) * followRate;
      }

      const expRate = targetExposure > pointer.exposure ? 10.5 : 6.8;
      pointer.exposure += (targetExposure - pointer.exposure) * (1 - Math.exp(-expRate * dt));

      const exposure = pointer.exposure;
      const radius = brushMaxRadius * exposure;
      const rInner = radius * 0.36;
      const rOuter = radius * 1.02;

      applyMask(
        pointer.brushX - offsetX,
        pointer.brushY - offsetY,
        radius,
        exposure
      );

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, canvasW, canvasH);

      const isBerserk = berserkRef.current;
      let anyMoving = exposure > 0.01;

      const shadowQueue: number[] = [];
      const whiteQueue: { idx: number; alpha: number }[] = [];
      const crimsonQueue: { idx: number; alpha: number }[] = [];
      const goldQueue: { idx: number; alpha: number }[] = [];

      const forceRadius = Math.max(1, rOuter * 1.18);

      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];

        // Proximity erosion & repulsion from brush center
        const dxHome = p.homeX - pointer.brushX;
        const dyHome = p.homeY - pointer.brushY;
        const dHome = Math.hypot(dxHome, dyHome);

        const inBrush =
          exposure > 0.01 && dHome < rOuter
            ? Math.min(1, Math.max(0, 1 - (dHome - rInner) / Math.max(1, rOuter - rInner)))
            : 0;

        const dx = p.x - pointer.brushX;
        const dy = p.y - pointer.brushY;
        const dCur = Math.hypot(dx, dy);

        if (exposure > 0.01 && dCur < forceRadius) {
          const falloff = 1 - dCur / forceRadius;
          const pushScale =
            p.band === 0 ? 2100 : p.band === 1 ? 3400 : 5200;
          const strength = falloff * falloff * exposure * pushScale * motionScale;

          const angleBase = dCur > 0.5 ? Math.atan2(dy, dx) : p.seed * Math.PI * 2;
          const scatterAngle = angleBase + (p.seed - 0.5) * (p.band === 2 ? 1.85 : 0.95);

          p.vx += Math.cos(scatterAngle) * strength * dt;
          p.vy += (Math.sin(scatterAngle) * strength - 180 * falloff * motionScale) * dt;
        }

        // Spring particles smoothly back home
        const stiffness = p.band === 0 ? 78 : p.band === 1 ? 46 : 26;
        const damping = p.band === 0 ? 10.5 : p.band === 1 ? 8.0 : 6.0;

        const ax = (p.homeX - p.x) * stiffness - p.vx * damping;
        const ay = (p.homeY - p.y) * stiffness - p.vy * damping;

        p.vx += ax * dt;
        p.vy += ay * dt;
        p.x += p.vx * dt;
        p.y += p.vy * dt;

        const distFromHome = Math.hypot(p.x - p.homeX, p.y - p.homeY);
        const speed = Math.hypot(p.vx, p.vy);

        if (distFromHome > 0.4 || speed > 1.2) {
          anyMoving = true;
        } else if (inBrush < 0.02) {
          p.x = p.homeX;
          p.y = p.homeY;
          p.vx = 0;
          p.vy = 0;
          continue;
        }

        const displacedAlpha = Math.min(1, distFromHome / 3.8);
        const vis = Math.max(inBrush, displacedAlpha) * p.alpha;
        if (vis < 0.03) continue;

        if (isBerserk && (p.band === 2 || distFromHome > 7)) {
          crimsonQueue.push({ idx: i, alpha: vis });
        } else if (distFromHome > 10 && p.seed > 0.72) {
          if (p.seed > 0.92) {
            goldQueue.push({ idx: i, alpha: vis });
          } else {
            crimsonQueue.push({ idx: i, alpha: vis });
          }
        } else {
          shadowQueue.push(i);
          whiteQueue.push({ idx: i, alpha: vis });
        }
      }

      // Hard-offset manga ink shadow under white grains
      if (shadowQueue.length > 0) {
        ctx.fillStyle = 'rgba(10, 10, 10, 0.85)';
        for (let k = 0; k < shadowQueue.length; k++) {
          const p = particles[shadowQueue[k]];
          const s = p.size;
          ctx.fillRect(p.x - s * 0.5 + 3, p.y - s * 0.5 + 3, s, s);
        }
      }

      // Crisp white letter grains
      if (whiteQueue.length > 0) {
        for (let k = 0; k < whiteQueue.length; k++) {
          const { idx, alpha } = whiteQueue[k];
          const p = particles[idx];
          const s = p.size;
          ctx.fillStyle = `rgba(255, 255, 255, ${alpha.toFixed(2)})`;
          ctx.fillRect(p.x - s * 0.5, p.y - s * 0.5, s, s);
        }
      }

      // Crimson scatter embers
      if (crimsonQueue.length > 0) {
        for (let k = 0; k < crimsonQueue.length; k++) {
          const { idx, alpha } = crimsonQueue[k];
          const p = particles[idx];
          const s = p.size * 1.15;
          ctx.fillStyle = `rgba(214, 31, 31, ${alpha.toFixed(2)})`;
          ctx.fillRect(p.x - s * 0.5, p.y - s * 0.5, s, s);
        }
      }

      // Stamp gold spark highlights
      if (goldQueue.length > 0) {
        for (let k = 0; k < goldQueue.length; k++) {
          const { idx, alpha } = goldQueue[k];
          const p = particles[idx];
          const s = p.size * 1.1;
          ctx.fillStyle = `rgba(255, 212, 59, ${alpha.toFixed(2)})`;
          ctx.fillRect(p.x - s * 0.5, p.y - s * 0.5, s, s);
        }
      }

      if (anyMoving && !document.hidden) {
        rafId = requestAnimationFrame(frame);
      } else {
        clearMask();
        ctx.clearRect(0, 0, canvasW, canvasH);
      }
    };

    const heroEl = stage.closest('.hero-section') ?? stage;

    const onPointerMove = (e: Event) => {
      const pe = e as PointerEvent;
      const rect = canvas.getBoundingClientRect();
      pointer.x = pe.clientX - rect.left;
      pointer.y = pe.clientY - rect.top;
      pointer.active = true;
      startLoop();
    };

    const onPointerLeave = () => {
      pointer.active = false;
      startLoop();
    };

    heroEl.addEventListener('pointermove', onPointerMove, { passive: true });
    heroEl.addEventListener('pointerleave', onPointerLeave, { passive: true });
    window.addEventListener('blur', onPointerLeave);

    const resizeObserver = new ResizeObserver(() => {
      sampleParticles();
    });
    resizeObserver.observe(stage);

    const fontsReady = document.fonts?.ready ?? Promise.resolve();
    fontsReady.then(() => {
      if (!disposed) {
        sampleParticles();
      }
    });

    return () => {
      disposed = true;
      if (rafId) cancelAnimationFrame(rafId);
      clearMask();
      heroEl.removeEventListener('pointermove', onPointerMove);
      heroEl.removeEventListener('pointerleave', onPointerLeave);
      window.removeEventListener('blur', onPointerLeave);
      resizeObserver.disconnect();
    };
  }, [text]);

  return (
    <div ref={stageRef} className="hero-title-stage">
      <h1 ref={titleRef} className="hero-title">
        {text}
      </h1>
      <canvas ref={canvasRef} className="hero-title-canvas" aria-hidden="true" />
    </div>
  );
}
