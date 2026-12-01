import { useEffect, useRef } from 'react';
import './DotGrid.css';

export default function DotGrid({
  dotSize = 2.2,
  gap = 26,
  baseColor = 'rgba(125, 211, 252, 0.22)',
  activeColor = '#7dd3fc',
  proximity = 125,
  shockRadius = 180,
  shockStrength = 10,
}) {
  const containerRef = useRef(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    container.innerHTML = '';
    container.appendChild(canvas);

    let width = container.clientWidth || window.innerWidth;
    let height = container.clientHeight || window.innerHeight;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    const resize = () => {
      width = container.clientWidth || window.innerWidth;
      height = container.clientHeight || window.innerHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();

    const pointer = { x: -9999, y: -9999 };
    const shocks = [];

    const onPointerMove = (e) => {
      const rect = canvas.getBoundingClientRect();
      pointer.x = e.clientX - rect.left;
      pointer.y = e.clientY - rect.top;
    };

    const onPointerLeave = () => {
      pointer.x = -9999;
      pointer.y = -9999;
    };

    const onPointerDown = (e) => {
      const rect = canvas.getBoundingClientRect();
      shocks.push({
        x: e.clientX - rect.left,
        y: e.clientY - rect.top,
        radius: 0,
        alpha: 1,
      });
    };

    window.addEventListener('resize', resize);
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('pointerleave', onPointerLeave);
    window.addEventListener('pointerdown', onPointerDown, { passive: true });

    let rafId = 0;

    const draw = () => {
      rafId = requestAnimationFrame(draw);
      ctx.clearRect(0, 0, width, height);

      for (let i = shocks.length - 1; i >= 0; i -= 1) {
        shocks[i].radius += 5.5;
        shocks[i].alpha -= 0.025;
        if (shocks[i].alpha <= 0) {
          shocks.splice(i, 1);
        }
      }

      const startX = (width % gap) / 2;
      const startY = (height % gap) / 2;

      for (let y = startY; y <= height; y += gap) {
        for (let x = startX; x <= width; x += gap) {
          const dx = x - pointer.x;
          const dy = y - pointer.y;
          const dist = Math.hypot(dx, dy);

          let boost = 0;
          let pushX = 0;
          let pushY = 0;

          if (dist < proximity && dist > 0.001) {
            const factor = 1 - dist / proximity;
            boost = Math.max(boost, factor);
            pushX -= (dx / dist) * factor * 4;
            pushY -= (dy / dist) * factor * 4;
          }

          for (let s = 0; s < shocks.length; s += 1) {
            const sh = shocks[s];
            const sDx = x - sh.x;
            const sDy = y - sh.y;
            const sDist = Math.hypot(sDx, sDy);
            const ringDiff = Math.abs(sDist - sh.radius);
            if (ringDiff < 36 && sDist > 0.001) {
              const wave = (1 - ringDiff / 36) * sh.alpha;
              boost = Math.max(boost, wave);
              pushX += (sDx / sDist) * wave * shockStrength;
              pushY += (sDy / sDist) * wave * shockStrength;
            }
          }

          const radius = dotSize + boost * 2.2;
          ctx.beginPath();
          ctx.arc(x + pushX, y + pushY, radius, 0, Math.PI * 2);
          ctx.fillStyle = boost > 0.12 ? activeColor : baseColor;
          ctx.globalAlpha = boost > 0.12 ? 0.35 + boost * 0.65 : 1;
          ctx.fill();
        }
      }
      ctx.globalAlpha = 1;
    };

    draw();

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerleave', onPointerLeave);
      window.removeEventListener('pointerdown', onPointerDown);
    };
  }, [dotSize, gap, baseColor, activeColor, proximity, shockRadius, shockStrength]);

  return <div ref={containerRef} className="dot-grid" />;
}