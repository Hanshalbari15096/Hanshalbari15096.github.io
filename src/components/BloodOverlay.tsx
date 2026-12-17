import { useEffect, useRef } from 'react';
import { BLOOD_CONFIGS, BloodImageKey } from '../lib/bloodConfigs';

interface BloodOverlayProps {
  imageKey: BloodImageKey;
  active: boolean;
  fit?: 'cover' | 'contain';
  objectPosition?: [number, number];
  className?: string;
}

const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
const easeInOutCubic = (t: number) =>
  t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
const easeOutCubic = (t: number) => 1 - (1 - t) ** 3;
const smoothstep = (edge0: number, edge1: number, x: number) => {
  const t = clamp01((x - edge0) / Math.max(1e-5, edge1 - edge0));
  return t * t * (3 - 2 * t);
};

// Deterministic pseudo-random generator for Hero's 4-stage organic splashes, hair tendrils & rivulets
function seededRand(seed: number) {
  let s = Math.floor(seed * 2147483647) || 1337;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

interface SplashDrop {
  angle: number;
  speed: number;
  radius: number;
  delay: number;
  life: number;
}

interface HairTendril {
  nx: number;
  delay: number;
  speed: number;
  width: number;
  wobbleFreq: number;
  wobblePhase: number;
}

interface FaceRivulet {
  nx: number;
  delay: number;
  speed: number;
  width: number;
  wobbleAmp: number;
  wobbleFreq: number;
  wobblePhase: number;
}

function buildHeroParticles(seedVal: number) {
  const rnd = seededRand(seedVal);

  const splashes: SplashDrop[] = [];
  for (let i = 0; i < 18; i++) {
    const angle = -Math.PI * (0.1 + 0.8 * rnd());
    splashes.push({
      angle,
      speed: 0.45 + rnd() * 0.95,
      radius: 1.6 + rnd() * 2.8,
      delay: rnd() * 0.18,
      life: 0.55 + rnd() * 0.45,
    });
  }

  const hairTendrils: HairTendril[] = [];
  for (let i = 0; i < 18; i++) {
    const base = (i / 17) * 2 - 1;
    const nx = Math.max(-1, Math.min(1, base + (rnd() - 0.5) * 0.11));
    hairTendrils.push({
      nx,
      delay: Math.abs(nx) * 0.42 + rnd() * 0.22,
      speed: 0.72 + rnd() * 0.45,
      width: 0.1 + rnd() * 0.08,
      wobbleFreq: 3.5 + rnd() * 3.5,
      wobblePhase: rnd() * Math.PI * 2,
    });
  }

  const faceRivulets: FaceRivulet[] = [];
  for (let i = 0; i < 16; i++) {
    const base = (i / 15) * 2 - 1;
    const nx = Math.max(-1, Math.min(1, base + (rnd() - 0.5) * 0.1));
    faceRivulets.push({
      nx,
      delay: Math.abs(nx) * 0.35 + rnd() * 0.42,
      speed: 0.65 + rnd() * 0.55,
      width: 0.075 + rnd() * 0.065,
      wobbleAmp: 0.008 + rnd() * 0.012,
      wobbleFreq: 4 + rnd() * 4,
      wobblePhase: rnd() * Math.PI * 2,
    });
  }

  return { splashes, hairTendrils, faceRivulets };
}

function paintSoftEllipse(
  mCtx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  rx: number,
  ry: number,
  innerStop = 0.68,
  alpha = 1
) {
  if (rx <= 0.5 || ry <= 0.5 || alpha <= 0.005) return;
  mCtx.save();
  mCtx.translate(cx, cy);
  mCtx.scale(rx, ry);
  const g = mCtx.createRadialGradient(0, 0, 0, 0, 0, 1);
  g.addColorStop(0, `rgba(255,255,255,${alpha})`);
  g.addColorStop(Math.min(0.95, Math.max(0.1, innerStop)), `rgba(255,255,255,${alpha})`);
  g.addColorStop(1, 'rgba(255,255,255,0)');
  mCtx.fillStyle = g;
  mCtx.beginPath();
  mCtx.arc(0, 0, 1, 0, Math.PI * 2);
  mCtx.fill();
  mCtx.restore();
}

function drawViscousBloodStream(
  ctx: CanvasRenderingContext2D,
  impactX: number,
  topY: number,
  streamEndY: number,
  impactY: number,
  baseHalfW: number,
  elapsed: number,
  isFalling: boolean
) {
  const len = streamEndY - topY;
  if (len <= 2) return;

  const steps = Math.max(18, Math.min(56, Math.round(len / 12)));
  const leftPts: Array<[number, number]> = [];
  const rightPts: Array<[number, number]> = [];

  for (let i = 0; i <= steps; i++) {
    const f = i / steps;
    const y = topY + f * len;

    const entryFlare = Math.exp(-f * 5.5) * 0.42;
    const impactFlare = isFalling
      ? Math.exp(-Math.pow((1 - f) * 7.5, 2)) * 0.55
      : Math.exp(-Math.pow((1 - f) * 6.5, 2)) * 0.72;

    const wave1 = Math.sin(f * 11 - elapsed * 6.2) * 0.14;
    const wave2 = Math.sin(f * 21 - elapsed * 10.5 + 1.4) * 0.07;
    const sway = Math.sin(f * 6.5 - elapsed * 3.8) * baseHalfW * 0.18;

    const halfW = Math.max(
      1.6,
      baseHalfW * (0.86 + entryFlare + impactFlare + wave1 + wave2)
    );
    leftPts.push([impactX + sway - halfW, y]);
    rightPts.push([impactX + sway + halfW, y]);
  }

  ctx.save();
  ctx.beginPath();
  ctx.moveTo(leftPts[0][0], leftPts[0][1]);
  for (let i = 1; i < leftPts.length; i++) {
    ctx.lineTo(leftPts[i][0], leftPts[i][1]);
  }
  const tipX = (leftPts[steps][0] + rightPts[steps][0]) * 0.5;
  const tipR = Math.max(2, (rightPts[steps][0] - leftPts[steps][0]) * 0.5);
  ctx.quadraticCurveTo(
    tipX,
    streamEndY + tipR * (isFalling ? 1.35 : 0.7),
    rightPts[steps][0],
    rightPts[steps][1]
  );
  for (let i = steps - 1; i >= 0; i--) {
    ctx.lineTo(rightPts[i][0], rightPts[i][1]);
  }
  ctx.closePath();

  const bodyGrad = ctx.createLinearGradient(
    impactX - baseHalfW * 1.45,
    0,
    impactX + baseHalfW * 1.45,
    0
  );
  bodyGrad.addColorStop(0, 'rgba(42, 2, 2, 0.94)');
  bodyGrad.addColorStop(0.22, 'rgba(128, 7, 7, 0.98)');
  bodyGrad.addColorStop(0.46, 'rgba(186, 16, 14, 1)');
  bodyGrad.addColorStop(0.68, 'rgba(148, 9, 9, 0.98)');
  bodyGrad.addColorStop(1, 'rgba(46, 3, 3, 0.94)');
  ctx.fillStyle = bodyGrad;
  ctx.fill();

  ctx.clip();

  ctx.beginPath();
  for (let i = 0; i <= steps; i++) {
    const f = i / steps;
    const y = topY + f * len;
    const lx = leftPts[i][0];
    const rx = rightPts[i][0];
    const hx = lx + (rx - lx) * 0.34;
    if (i === 0) ctx.moveTo(hx, y);
    else ctx.lineTo(hx, y);
  }
  ctx.strokeStyle = 'rgba(255, 224, 218, 0.52)';
  ctx.lineWidth = Math.max(1.1, baseHalfW * 0.24);
  ctx.lineCap = 'round';
  ctx.stroke();

  for (let k = 0; k < 2; k++) {
    const phase = (elapsed * 0.85 + k * 0.5) % 1;
    const gy = topY + phase * Math.max(1, impactY - topY);
    const gr = Math.max(10, baseHalfW * 3.8);
    const gg = ctx.createRadialGradient(
      impactX - baseHalfW * 0.2,
      gy,
      0,
      impactX - baseHalfW * 0.2,
      gy,
      gr
    );
    gg.addColorStop(0, 'rgba(255, 240, 236, 0.65)');
    gg.addColorStop(0.45, 'rgba(255, 95, 80, 0.22)');
    gg.addColorStop(1, 'rgba(180, 12, 12, 0)');
    ctx.fillStyle = gg;
    ctx.fillRect(impactX - baseHalfW * 2, gy - gr, baseHalfW * 4, gr * 2);
  }

  ctx.restore();
}

const BLOOD_IMAGE_CACHE = new Map<string, HTMLImageElement>();

function loadBloodImage(key: BloodImageKey): Promise<HTMLImageElement> {
  const src = `/images/blood-${key}.webp`;
  const cached = BLOOD_IMAGE_CACHE.get(src);
  if (cached && cached.complete && cached.naturalWidth > 0) {
    return Promise.resolve(cached);
  }
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.decoding = 'async';
    img.onload = () => {
      BLOOD_IMAGE_CACHE.set(src, img);
      resolve(img);
    };
    img.onerror = reject;
    img.src = src;
  });
}

export function BloodOverlay({
  imageKey,
  active,
  fit = 'cover',
  objectPosition = [0.5, 0.5],
  className = '',
}: BloodOverlayProps) {
  const wrapRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const activeRef = useRef(active);
  const startTimeRef = useRef<number>(performance.now());
  const wakeRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    const prev = activeRef.current;
    activeRef.current = active;
    if (active && !prev) {
      startTimeRef.current = performance.now();
    }
    if (active) {
      wakeRef.current?.();
    }
  }, [active]);

  useEffect(() => {
    const wrap = wrapRef.current;
    const canvas = canvasRef.current;
    if (!wrap || !canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const maskCanvas = document.createElement('canvas');
    const maskCtx = maskCanvas.getContext('2d');
    const layerCanvas = document.createElement('canvas');
    const layerCtx = layerCanvas.getContext('2d');
    if (!maskCtx || !layerCtx) return;

    const spec = BLOOD_CONFIGS[imageKey];
    const isHero = imageKey === 'hero';
    const heroParticles = isHero
      ? buildHeroParticles(spec.conduit.x * 913.7 + spec.conduit.impactY * 317.3 + 24)
      : null;
    const reducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

    let bloodImg: HTMLImageElement | null = null;
    let disposed = false;
    let rafId = 0;
    let inView = true;
    let cw = 0;
    let ch = 0;
    let dpr = 1;

    if (activeRef.current) {
      startTimeRef.current = performance.now();
    }

    const syncSize = () => {
      const rect = wrap.getBoundingClientRect();
      if (rect.width < 4 || rect.height < 4) return;
      cw = rect.width;
      ch = rect.height;
      dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      const pw = Math.max(1, Math.round(cw * dpr));
      const ph = Math.max(1, Math.round(ch * dpr));

      for (const c of [canvas, maskCanvas, layerCanvas]) {
        if (c.width !== pw || c.height !== ph) {
          c.width = pw;
          c.height = ph;
        }
      }
    };

    const drawFrame = (now: number) => {
      rafId = 0;
      if (disposed || !activeRef.current || !inView || document.hidden) return;
      if (!bloodImg) return;
      if (cw < 4 || ch < 4) syncSize();
      if (cw < 4 || ch < 4) {
        rafId = requestAnimationFrame(drawFrame);
        return;
      }

      const elapsed = Math.max(0, (now - startTimeRef.current) / 1000);
      const imgW = bloodImg.naturalWidth || spec.naturalWidth;
      const imgH = bloodImg.naturalHeight || spec.naturalHeight;
      const scale =
        fit === 'cover'
          ? Math.max(cw / imgW, ch / imgH)
          : Math.min(cw / imgW, ch / imgH);
      const renderedW = imgW * scale;
      const renderedH = imgH * scale;
      const drawX = (cw - renderedW) * objectPosition[0];
      const drawY = (ch - renderedH) * objectPosition[1];

      const impactX = drawX + spec.conduit.x * renderedW;
      const impactY = drawY + spec.conduit.impactY * renderedH;
      const topY = drawY;
      const bottomY = drawY + renderedH;

      // =====================================================================
      // HERO ONLY: New 4-stage viscous blood pouring engine
      // =====================================================================
      if (isHero && heroParticles) {
        const t = reducedMotion ? 10 : elapsed;
        const heroTopY = Math.min(0, drawY);
        const crownR = Math.max(24, renderedW * 0.082);
        const hairDepth = Math.max(28, renderedH * 0.145);
        const streamHalfW = Math.max(2.6, renderedW * 0.0058);

        const beamT = Math.pow(clamp01(t / 0.72), 1.65);
        const beamTipY = heroTopY + (impactY - heroTopY) * beamT;
        const afterHit = Math.max(0, t - 0.68);
        const crownT = easeOutCubic(clamp01(afterHit / 1.1));
        const hairT = smoothstep(0.62, 2.45, afterHit);
        const faceT = smoothstep(1.62, 4.45, afterHit);
        const fullySettled = t >= 5.35;

        layerCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
        layerCtx.clearRect(0, 0, cw, ch);
        layerCtx.globalCompositeOperation = 'source-over';
        layerCtx.drawImage(bloodImg, drawX, drawY, renderedW, renderedH);

        // Localized organic wet specular sheen clipped inside blood alpha
        if (!reducedMotion) {
          layerCtx.save();
          layerCtx.globalCompositeOperation = 'source-atop';
          for (let g = 0; g < 3; g++) {
            const cycle = (t * (0.22 + g * 0.05) + g * 0.37) % 1;
            const gx = impactX + (g - 1) * crownR * 0.72;
            const gy = impactY + cycle * Math.max(60, bottomY - impactY);
            const gr = Math.max(24, crownR * 0.55);
            const sheen = layerCtx.createRadialGradient(gx, gy, 0, gx, gy, gr);
            sheen.addColorStop(0, 'rgba(255, 220, 215, 0.16)');
            sheen.addColorStop(0.5, 'rgba(255, 110, 100, 0.06)');
            sheen.addColorStop(1, 'rgba(255, 80, 80, 0)');
            layerCtx.fillStyle = sheen;
            layerCtx.fillRect(gx - gr, gy - gr, gr * 2, gr * 2);
          }
          layerCtx.restore();
        }

        if (!fullySettled) {
          maskCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
          maskCtx.clearRect(0, 0, cw, ch);

          // Step 2: Crown soak (horizontal-first across hair spikes)
          if (crownT > 0.004) {
            const rx = crownR * (0.32 + 1.05 * crownT);
            const ry = crownR * (0.24 + 0.56 * crownT);
            paintSoftEllipse(maskCtx, impactX, impactY + ry * 0.15, rx, ry, 0.62);
            for (let i = 0; i < 6; i++) {
              const side = i % 2 === 0 ? -1 : 1;
              const spread = (Math.floor(i / 2) + 1) / 3;
              paintSoftEllipse(
                maskCtx,
                impactX + side * rx * (0.45 + 0.45 * spread),
                impactY + ry * (0.1 + 0.35 * spread),
                crownR * 0.34 * crownT,
                crownR * 0.28 * crownT,
                0.5
              );
            }
          }

          // Step 3: Spreading through hair via 18 staggered capillary tendrils
          if (hairT > 0.004) {
            paintSoftEllipse(
              maskCtx,
              impactX,
              impactY + hairDepth * 0.52 * hairT,
              crownR * (1.15 + 0.65 * hairT),
              hairDepth * (0.55 + 0.65 * hairT),
              0.58
            );
            for (const tr of heroParticles.hairTendrils) {
              const localT = clamp01((hairT * 1.38 - tr.delay) * tr.speed);
              if (localT <= 0.005) continue;
              const reach = easeOutCubic(localT);
              const tx =
                impactX +
                tr.nx * crownR * 1.48 +
                Math.sin(reach * tr.wobbleFreq + tr.wobblePhase) * crownR * 0.06;
              const ty = impactY + reach * hairDepth * 1.28;
              const rw = Math.max(8, crownR * tr.width * (0.7 + 0.5 * reach));
              paintSoftEllipse(
                maskCtx,
                tx,
                impactY + (ty - impactY) * 0.55,
                rw * 0.85,
                Math.max(rw, (ty - impactY) * 0.62),
                0.55
              );
              paintSoftEllipse(maskCtx, tx, ty, rw * 0.95, rw * 1.25, 0.52);
            }
          }

          // Step 4: Spreading across face via 16 gravity-driven rivulets
          if (faceT > 0.004) {
            const faceStartY = impactY + hairDepth * 0.72;
            const totalDrop = Math.max(60, bottomY - faceStartY + renderedH * 0.12);
            for (const r of heroParticles.faceRivulets) {
              const localT = clamp01((faceT * 1.42 - r.delay) * r.speed);
              if (localT <= 0.005) continue;
              const drop = Math.pow(localT, 1.12) * totalDrop;
              const rxBase = impactX + r.nx * crownR * 1.65;
              const rw = Math.max(10, crownR * r.width * (0.8 + 0.65 * localT));
              for (let s = 1; s <= 5; s++) {
                const sf = s / 5;
                const sy = faceStartY + drop * sf;
                const sx =
                  rxBase +
                  Math.sin(sf * r.wobbleFreq + r.wobblePhase) * renderedW * r.wobbleAmp;
                paintSoftEllipse(
                  maskCtx,
                  sx,
                  sy,
                  rw * (0.85 + 0.25 * sf),
                  Math.max(rw * 1.2, (drop / 5) * 0.95),
                  0.55
                );
              }
            }
            const sheetProgress = smoothstep(0.18, 0.98, faceT);
            if (sheetProgress > 0.005) {
              const sheetSpan = totalDrop * sheetProgress * 1.15;
              const sheetHalfW = Math.max(crownR * 1.85, renderedW * 0.65 * sheetProgress);
              paintSoftEllipse(
                maskCtx,
                impactX,
                faceStartY + sheetSpan * 0.48,
                sheetHalfW,
                Math.max(24, sheetSpan * 0.68),
                0.68
              );
            }
          }

          layerCtx.save();
          layerCtx.globalCompositeOperation = 'destination-in';
          layerCtx.setTransform(1, 0, 0, 1, 0, 0);
          layerCtx.drawImage(maskCanvas, 0, 0);
          layerCtx.restore();
        }

        ctx.setTransform(1, 0, 0, 1, 0, 0);
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        ctx.drawImage(layerCanvas, 0, 0);

        // Step 1 viscous pouring stream + wet crown meniscus + Step 2 ballistic splash droplets
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        if (beamTipY > heroTopY + 2) {
          const streamEnd = beamT < 1 ? beamTipY : impactY + crownR * 0.14;
          drawViscousBloodStream(
            ctx,
            impactX,
            heroTopY,
            streamEnd,
            impactY,
            streamHalfW,
            t,
            beamT < 1
          );

          if (crownT > 0.05) {
            const poolR = Math.max(8, streamHalfW * 2.6 * Math.min(1, crownT * 1.5));
            const poolGrad = ctx.createRadialGradient(
              impactX,
              impactY,
              0,
              impactX,
              impactY,
              poolR * 1.5
            );
            poolGrad.addColorStop(0, 'rgba(195, 16, 14, 0.92)');
            poolGrad.addColorStop(0.55, 'rgba(130, 8, 8, 0.68)');
            poolGrad.addColorStop(1, 'rgba(90, 4, 4, 0)');
            ctx.fillStyle = poolGrad;
            ctx.beginPath();
            ctx.ellipse(impactX, impactY + poolR * 0.15, poolR * 1.5, poolR * 0.72, 0, 0, Math.PI * 2);
            ctx.fill();
          }
        }

        if (!reducedMotion && afterHit > 0 && afterHit < 1.35) {
          const gravity = crownR * 3.8;
          ctx.save();
          for (const drop of heroParticles.splashes) {
            const dt = afterHit - drop.delay;
            if (dt <= 0 || dt >= drop.life) continue;
            const p = dt / drop.life;
            const dx = impactX + Math.cos(drop.angle) * crownR * 1.35 * drop.speed * dt;
            const dy =
              impactY +
              Math.sin(drop.angle) * crownR * 1.25 * drop.speed * dt +
              0.5 * gravity * dt * dt;
            const alpha = (1 - p * p) * 0.9;
            const rad = Math.max(1.2, drop.radius * (renderedW / 1400) * (1 - p * 0.35));

            ctx.fillStyle = `rgba(176, 14, 14, ${alpha.toFixed(3)})`;
            ctx.beginPath();
            ctx.arc(dx, dy, rad, 0, Math.PI * 2);
            ctx.fill();

            if (rad > 1.8) {
              ctx.fillStyle = `rgba(255, 225, 220, ${(alpha * 0.55).toFixed(3)})`;
              ctx.beginPath();
              ctx.arc(dx - rad * 0.28, dy - rad * 0.28, rad * 0.32, 0, Math.PI * 2);
              ctx.fill();
            }
          }
          ctx.restore();
        }

        if (!reducedMotion) {
          rafId = requestAnimationFrame(drawFrame);
        }
        return;
      }

      // =====================================================================
      // ALL OTHER PANELS: Exact original behavior unchanged
      // =====================================================================
      const beamDur = 0.65;
      const beamT = easeInOutCubic(clamp01(elapsed / beamDur));
      const beamTipY = topY + (impactY - topY) * beamT;

      const soakElapsed = Math.max(0, elapsed - beamDur);
      const soakRaw = clamp01(soakElapsed / 4.8);
      const soakT = 0.85 * soakRaw + 0.15 * easeInOutCubic(soakRaw);

      layerCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
      layerCtx.clearRect(0, 0, cw, ch);
      layerCtx.globalCompositeOperation = 'source-over';
      layerCtx.drawImage(bloodImg, drawX, drawY, renderedW, renderedH);

      layerCtx.save();
      layerCtx.globalCompositeOperation = 'source-atop';
      const sheenCycle = (elapsed * 0.38) % 1;
      const sheenY = topY - renderedH * 0.25 + sheenCycle * (renderedH * 1.5);
      const sheenBand = renderedH * 0.16;
      const sheenGrad = layerCtx.createLinearGradient(0, sheenY - sheenBand, 0, sheenY + sheenBand);
      sheenGrad.addColorStop(0, 'rgba(255, 180, 180, 0)');
      sheenGrad.addColorStop(0.5, 'rgba(255, 210, 210, 0.14)');
      sheenGrad.addColorStop(1, 'rgba(255, 180, 180, 0)');
      layerCtx.fillStyle = sheenGrad;
      layerCtx.fillRect(drawX, topY, renderedW, renderedH);

      if (beamT >= 1 && impactY > topY + 6) {
        const pulsePos = (elapsed * 1.1) % 1;
        const py = topY + (impactY - topY) * pulsePos;
        const pr = Math.max(12, renderedH * 0.04);
        const pg = layerCtx.createRadialGradient(impactX, py, 0, impactX, py, pr);
        pg.addColorStop(0, 'rgba(255, 245, 245, 0.55)');
        pg.addColorStop(1, 'rgba(255, 60, 60, 0)');
        layerCtx.fillStyle = pg;
        layerCtx.beginPath();
        layerCtx.arc(impactX, py, pr, 0, Math.PI * 2);
        layerCtx.fill();
      }
      layerCtx.restore();

      const soakSpan = bottomY - impactY + renderedH * 0.16;
      if (soakRaw < 1) {
        maskCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
        maskCtx.clearRect(0, 0, cw, ch);
        maskCtx.fillStyle = '#ffffff';
        const seed = spec.conduit.x * 1000 + spec.conduit.impactY * 57;

        const beamHalfW = Math.max(18, renderedW * 0.035);
        maskCtx.fillRect(
          impactX - beamHalfW,
          topY - 4,
          beamHalfW * 2,
          Math.max(0, beamTipY - topY + 8)
        );

        maskCtx.save();
        maskCtx.filter = `blur(${Math.max(3, Math.round(renderedH * 0.006))}px)`;

        const burstT = easeOutCubic(clamp01(soakElapsed / 1.1));
        if (burstT > 0.004) {
          const burstR = renderedW * 0.1 * burstT;
          const bSegs = 56;
          maskCtx.beginPath();
          for (let i = 0; i <= bSegs; i++) {
            const th = (i / bSegs) * Math.PI * 2;
            const rr =
              burstR *
              (0.82 + 0.26 * Math.sin(th * 7 + seed) + 0.13 * Math.sin(th * 13 + seed * 1.7));
            const px = impactX + Math.cos(th) * rr;
            const py = impactY + Math.sin(th) * rr * 0.82;
            if (i === 0) maskCtx.moveTo(px, py);
            else maskCtx.lineTo(px, py);
          }
          maskCtx.closePath();
          maskCtx.fill();
        }

        if (soakT > 0.004) {
          const ry = soakSpan * soakT;
          const rx = ry * 0.62;
          const segs = 96;
          maskCtx.beginPath();
          for (let i = 0; i <= segs; i++) {
            const th = (i / segs) * Math.PI * 2;
            const down = Math.max(0, Math.sin(th));
            const mod =
              1 + 0.15 * Math.sin(th * 9 + seed) + 0.07 * Math.sin(th * 17 - seed);
            const tongue =
              1 + 0.3 * Math.pow(0.5 + 0.5 * Math.sin(th * 5 + seed * 2.3), 6) * down;
            const px = impactX + Math.cos(th) * rx * mod;
            const py = impactY + Math.sin(th) * ry * mod * (down > 0 ? tongue : 1);
            if (i === 0) maskCtx.moveTo(px, py);
            else maskCtx.lineTo(px, py);
          }
          maskCtx.closePath();
          maskCtx.fill();
        }
        maskCtx.restore();

        layerCtx.save();
        layerCtx.globalCompositeOperation = 'destination-in';
        layerCtx.setTransform(1, 0, 0, 1, 0, 0);
        layerCtx.drawImage(maskCanvas, 0, 0);
        layerCtx.restore();
      }

      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(layerCanvas, 0, 0);

      rafId = requestAnimationFrame(drawFrame);
    };

    const startIfActive = () => {
      if (!disposed && bloodImg && activeRef.current && inView && !document.hidden && !rafId) {
        rafId = requestAnimationFrame(drawFrame);
      }
    };
    wakeRef.current = startIfActive;

    loadBloodImage(imageKey)
      .then((img) => {
        if (disposed) return;
        bloodImg = img;
        if (activeRef.current) {
          startTimeRef.current = performance.now();
        }
        syncSize();
        startIfActive();
      })
      .catch(() => {
        // Silently ignore if blood layer asset fails to load
      });

    const resizeObserver = new ResizeObserver(() => {
      syncSize();
      startIfActive();
    });
    resizeObserver.observe(wrap);

    const intersectionObserver = new IntersectionObserver(
      ([entry]) => {
        inView = entry?.isIntersecting ?? true;
        startIfActive();
      },
      { threshold: 0.05 }
    );
    intersectionObserver.observe(wrap);

    const onVisChange = () => startIfActive();
    document.addEventListener('visibilitychange', onVisChange);

    syncSize();

    return () => {
      disposed = true;
      wakeRef.current = null;
      if (rafId) cancelAnimationFrame(rafId);
      resizeObserver.disconnect();
      intersectionObserver.disconnect();
      document.removeEventListener('visibilitychange', onVisChange);
    };
  }, [imageKey, fit, objectPosition[0], objectPosition[1]]);

  return (
    <div
      ref={wrapRef}
      className={`blood-overlay-wrap ${active ? 'is-active' : ''} ${className}`}
      aria-hidden="true"
    >
      <canvas ref={canvasRef} className="blood-canvas-2d" />
    </div>
  );
}
