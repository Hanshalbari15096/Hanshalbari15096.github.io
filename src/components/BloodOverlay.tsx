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

  useEffect(() => {
    const prev = activeRef.current;
    activeRef.current = active;
    if (active && !prev) {
      startTimeRef.current = performance.now();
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
    const glowCanvas = document.createElement('canvas');
    const glowCtx = glowCanvas.getContext('2d');
    if (!maskCtx || !layerCtx || !glowCtx) return;

    const spec = BLOOD_CONFIGS[imageKey];
    // Only the hero punches the artwork's grey halo out of the conduit and
    // redraws the channel: its beam crosses the lit eclipse and the title,
    // where that halo reads as a dull stripe. Every other scene keeps its
    // painted beam exactly as the artwork has it — a second line drawn there
    // showed two falling streams in the same image.
    const cleanBeam = imageKey === 'hero';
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

      // Step 1 (0 -> 0.65s): liquid beam falls from the top frame to the crown.
      const beamDur = 0.65;
      const beamT = easeInOutCubic(clamp01(elapsed / beamDur));
      const beamTipY = topY + (impactY - topY) * beamT;

      // Steps 2-4: soak begins the instant the beam lands. The crown burst is
      // fast; the elliptical soak front then spreads through hair and across
      // the face at a near-constant pace (0.65s -> 5.45s).
      const soakElapsed = Math.max(0, elapsed - beamDur);
      const soakRaw = clamp01(soakElapsed / 4.8);
      const soakT = 0.85 * soakRaw + 0.15 * easeInOutCubic(soakRaw);

      // 1. Render the crisp 2D blood artwork into layerCanvas
      layerCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
      layerCtx.clearRect(0, 0, cw, ch);
      layerCtx.globalCompositeOperation = 'source-over';
      layerCtx.drawImage(bloodImg, drawX, drawY, renderedW, renderedH);

      // 1b. (hero only) Erase the artwork's own grey halo around the conduit.
      // Painted source-over it reads as a dull stripe over the lit eclipse,
      // the title and the body; step 5 redraws the channel as a clean red
      // line instead. Other scenes keep their painted beam untouched.
      const eraseHalf = Math.max(26, renderedW * 0.023);
      const eraseBottom = Math.min(ch, impactY + renderedH * 0.055);
      if (cleanBeam && eraseBottom > topY + 2) {
        const eraseGrad = layerCtx.createLinearGradient(
          impactX - eraseHalf,
          0,
          impactX + eraseHalf,
          0
        );
        eraseGrad.addColorStop(0, 'rgba(0, 0, 0, 0)');
        eraseGrad.addColorStop(0.42, 'rgba(0, 0, 0, 1)');
        eraseGrad.addColorStop(0.58, 'rgba(0, 0, 0, 1)');
        eraseGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
        layerCtx.save();
        layerCtx.globalCompositeOperation = 'destination-out';
        layerCtx.fillStyle = eraseGrad;
        layerCtx.fillRect(impactX - eraseHalf, topY, eraseHalf * 2, eraseBottom - topY);
        layerCtx.restore();
      }

      // 2. Subtle continuous 2D liquid sheen flowing downward strictly inside the blood alpha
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

      // Gentle downward pulse along the top conduit beam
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

      // 3. Reveal mask, staged like liquid soak: beam strip (step 1) ->
      // crown burst (step 2) -> elliptical soak with drip tongues spreading
      // through hair, then across the face (steps 3-4).
      const soakSpan = bottomY - impactY + renderedH * 0.16;
      if (soakRaw < 1) {
        maskCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
        maskCtx.clearRect(0, 0, cw, ch);
        maskCtx.fillStyle = '#ffffff';
        const seed = spec.conduit.x * 1000 + spec.conduit.impactY * 57;

        // Step 1: falling vertical beam strip
        const beamHalfW = Math.max(18, renderedW * 0.035);
        maskCtx.fillRect(impactX - beamHalfW, topY - 4, beamHalfW * 2, Math.max(0, beamTipY - topY + 8));

        maskCtx.save();
        maskCtx.filter = `blur(${Math.max(3, Math.round(renderedH * 0.006))}px)`;

        // Step 2: crown burst — a spiky blob soaking outward from the impact
        // point across the hair crown in the first ~1.1s after landing.
        const burstT = easeOutCubic(clamp01(soakElapsed / 1.1));
        if (burstT > 0.004) {
          const burstR = renderedW * 0.085 * burstT;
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

        // Steps 3-4: elliptical soak front spreading downward from the crown.
        // Narrower than tall (rx = 0.62*ry) so hair soaks before shoulders;
        // drip tongues lead the front downward through hair strands, then
        // across forehead, eyes, cheeks and chin.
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

        // Apply 2D reveal mask to layerCanvas
        layerCtx.save();
        layerCtx.globalCompositeOperation = 'destination-in';
        layerCtx.setTransform(1, 0, 0, 1, 0, 0);
        layerCtx.drawImage(maskCanvas, 0, 0);
        layerCtx.restore();
      }

      // 4. Blit final 2D blood layer to visible canvas
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(layerCanvas, 0, 0);

      // 5. (hero only) Redraw the channel as a slim crimson line, matching the
      // artwork's beam: a bright red core with a whisper of falloff, no bloom.
      // It drops with the strike, then rests where the blood hits the head.
      // Other scenes paint nothing here — their artwork already carries the
      // beam, and a second line read as a second falling stream.
      const beamHalf = Math.max(7, renderedW * 0.0065);
      const beamW = Math.round(beamHalf * 2);
      const beamDeviceW = Math.max(1, Math.round(beamW * dpr));
      const beamDeviceH = Math.max(1, Math.round(ch * dpr));
      if (glowCanvas.width !== beamDeviceW || glowCanvas.height !== beamDeviceH) {
        glowCanvas.width = beamDeviceW;
        glowCanvas.height = beamDeviceH;
      }

      const beamEnd = Math.min(ch, beamT < 1 ? beamTipY : impactY + renderedH * 0.055);

      if (cleanBeam && beamEnd > topY + 2) {
        glowCtx.setTransform(1, 0, 0, 1, 0, 0);
        glowCtx.clearRect(0, 0, glowCanvas.width, glowCanvas.height);
        glowCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
        glowCtx.globalCompositeOperation = 'source-over';

        const cross = glowCtx.createLinearGradient(0, 0, beamW, 0);
        cross.addColorStop(0, 'rgba(255,44,32,0)');
        cross.addColorStop(0.28, 'rgba(228,22,14,0.4)');
        cross.addColorStop(0.43, 'rgba(255,54,36,0.92)');
        cross.addColorStop(0.5, 'rgba(255,84,60,1)');
        cross.addColorStop(0.57, 'rgba(255,54,36,0.92)');
        cross.addColorStop(0.72, 'rgba(228,22,14,0.4)');
        cross.addColorStop(1, 'rgba(255,44,32,0)');
        glowCtx.fillStyle = cross;
        glowCtx.fillRect(0, topY, beamW, beamEnd - topY);

        // Never end the line on a hard cut while it is still falling.
        const tipFade = Math.max(12, beamHalf * 1.8);
        const tip = glowCtx.createLinearGradient(0, beamEnd - tipFade, 0, beamEnd);
        tip.addColorStop(0, 'rgba(0,0,0,0)');
        tip.addColorStop(1, 'rgba(0,0,0,1)');
        glowCtx.globalCompositeOperation = 'destination-out';
        glowCtx.fillStyle = tip;
        glowCtx.fillRect(0, beamEnd - tipFade, beamW, tipFade + 2);
        glowCtx.globalCompositeOperation = 'source-over';

        // glowCanvas backing is already beamW*dpr x ch*dpr and ctx still has
        // the identity transform from step 4, so blit at device-pixel size.
        // (CSS-pixel dest coords here shifted the beam by 1/dpr on phones.)
        ctx.drawImage(glowCanvas, (impactX - beamHalf) * dpr, 0);
      }

      rafId = requestAnimationFrame(drawFrame);
    };

    const startIfActive = () => {
      if (!disposed && bloodImg && activeRef.current && inView && !document.hidden && !rafId) {
        rafId = requestAnimationFrame(drawFrame);
      }
    };

    loadBloodImage(imageKey)
      .then((img) => {
        if (disposed) return;
        bloodImg = img;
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
        const wasInView = inView;
        inView = entry?.isIntersecting ?? true;
        inView = entry?.isIntersecting ?? true;
        if (inView && !wasInView && activeRef.current) {
          startTimeRef.current = performance.now();
          // Drop the previous finished frame so re-entry never flashes the
          // fully-revealed blood before the beam replays.
          ctx.setTransform(1, 0, 0, 1, 0, 0);
          ctx.clearRect(0, 0, canvas.width, canvas.height);
        }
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
      if (rafId) cancelAnimationFrame(rafId);
      resizeObserver.disconnect();
      intersectionObserver.disconnect();
      document.removeEventListener('visibilitychange', onVisChange);
    };
  }, [imageKey, fit, objectPosition[0], objectPosition[1], active]);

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
