import { useEffect, useRef } from 'react';
import { ANIM_CLIPS, SHADER_MODES } from '../data/studioData.js';

export default function LabSection({
  viewportRef,
  shaderMode,
  activeClip,
  onSelectShader,
  onSelectClip,
  onResetOrbit
}) {
  const glitchCanvasRef = useRef(null);
  const dissolveCanvasRef = useRef(null);

  // Subtle animated RGB/CMY dithered glitch blocks on Acid-Yellow
  useEffect(() => {
    const canvas = glitchCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let raf = 0;

    const blocks = Array.from({ length: 18 }, (_, i) => ({
      x: (i * 0.17) % 1,
      y: ((i * 0.29) % 0.85) + 0.05,
      w: 0.05 + (i % 4) * 0.03,
      h: 0.02 + (i % 3) * 0.025,
      speed: 0.015 + (i % 5) * 0.008,
      col: i % 3 === 0 ? 'rgba(127,255,255,0.45)' : i % 3 === 1 ? 'rgba(127,58,239,0.28)' : 'rgba(5,6,7,0.12)'
    }));

    const draw = (time) => {
      const rect = canvas.getBoundingClientRect();
      const w = Math.max(1, Math.floor(rect.width));
      const h = Math.max(1, Math.floor(rect.height));
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
      }
      ctx.clearRect(0, 0, w, h);

      for (const b of blocks) {
        const px = ((b.x + (reduce ? 0 : time * 0.00004 * b.speed * 20)) % 1.1 - 0.05) * w;
        const py = b.y * h;
        const bw = b.w * w;
        const bh = b.h * h;
        ctx.fillStyle = b.col;
        ctx.fillRect(px, py, bw, bh);
        // Subtle halftone dots inside glitch block
        ctx.fillStyle = 'rgba(5,6,7,0.25)';
        for (let dx = 4; dx < bw; dx += 8) {
          for (let dy = 4; dy < bh; dy += 8) {
            ctx.fillRect(px + dx, py + dy, 2, 2);
          }
        }
      }
      if (!reduce) raf = requestAnimationFrame(draw);
    };

    raf = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(raf);
  }, []);

  // Static crisp 8x8 Bayer halftone transition band (#feff00 -> #050607)
  useEffect(() => {
    const canvas = dissolveCanvasRef.current;
    if (!canvas) return;
    const BAYER8 = [
      [0, 48, 12, 60, 3, 51, 15, 63],
      [32, 16, 44, 28, 35, 19, 47, 31],
      [8, 56, 4, 52, 11, 59, 7, 55],
      [40, 24, 36, 20, 43, 27, 39, 23],
      [2, 50, 14, 62, 1, 49, 13, 61],
      [34, 18, 46, 30, 33, 17, 45, 29],
      [10, 58, 6, 54, 9, 57, 5, 53],
      [42, 26, 38, 22, 41, 25, 37, 21]
    ];

    const render = () => {
      const w = canvas.clientWidth || 1440;
      const h = canvas.clientHeight || 110;
      canvas.width = w;
      canvas.height = h;
      const ctx = canvas.getContext('2d');
      ctx.fillStyle = '#050607';
      ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = '#feff00';
      const step = 4;
      for (let y = 0; y < h; y += step) {
        const t = 1 - y / h;
        const gy = Math.floor(y / step) % 8;
        for (let x = 0; x < w; x += step) {
          const gx = Math.floor(x / step) % 8;
          const threshold = (BAYER8[gy][gx] + 0.5) / 64;
          if (t > threshold) {
            ctx.fillRect(x, y, step, step);
          }
        }
      }
    };

    render();
    window.addEventListener('resize', render);
    return () => window.removeEventListener('resize', render);
  }, []);

  return (
    <>
      <section id="lab" className="lab-section" aria-label="Interactive 3D Lab">
        <canvas ref={glitchCanvasRef} className="lab-glitch-canvas" aria-hidden="true" />
        <div className="lab-inner">
          <aside className="lab-rail">
            <h2 className="lab-vertical-title">ACTIONS SPEAK LOUDER THAN WORDS</h2>
            <span className="lab-tag">interactive_lab{'{live!}'}</span>
          </aside>

          <div className="lab-stage">
            <div ref={viewportRef} className="lab-viewport" aria-label="Interactive 3D Mecha Viewport">
              <div className="lab-viewport-hud">
                <div className="lab-viewport-top">
                  <span className="lab-badge">LIVE WEBGL // DRAG TO ORBIT 360°</span>
                  <span style={{ color: '#feff00' }}>MODE: {shaderMode.toUpperCase()}</span>
                </div>
                <div className="lab-viewport-top">
                  <span style={{ opacity: 0.72 }}>GLB: MECHA_FULL (MESHOPT)</span>
                  <span style={{ color: '#7fffff' }}>
                    CLIP: {(activeClip || 'idle').toUpperCase()}
                  </span>
                </div>
              </div>
            </div>

            <div className="lab-controls">
              <div>
                <h3>REAL-TIME SHADER LAB</h3>
                <p>
                  Drag directly on the viewport to inspect the rig, switch custom GLSL render passes, or trigger native
                  skeletal animations.
                </p>
              </div>

              <div>
                <div className="lab-group-label">01 // Render Shader Pass</div>
                <div className="lab-btn-grid">
                  {SHADER_MODES.map((m) => (
                    <button
                      key={m.id}
                      type="button"
                      className={`lab-mode-btn ${shaderMode === m.id ? 'is-active' : ''}`}
                      onClick={() => onSelectShader(m.id)}
                    >
                      <div>
                        {m.code} // {m.label}
                      </div>
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <div className="lab-group-label">02 // Skeletal Animation Clip</div>
                <div className="lab-btn-grid">
                  {ANIM_CLIPS.map((c) => (
                    <button
                      key={c.id}
                      type="button"
                      className={`lab-mode-btn ${(activeClip || 'idle') === c.id ? 'is-active' : ''}`}
                      onClick={() => onSelectClip(c.id)}
                    >
                      <div>{c.label}</div>
                      <div style={{ opacity: 0.65, fontSize: '0.64rem' }}>{c.duration}</div>
                    </button>
                  ))}
                </div>
              </div>

              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12 }}>
                <button type="button" className="chamfer-btn chamfer-btn--white" onClick={onResetOrbit}>
                  RESET CAMERA ↺
                </button>
                <span style={{ fontSize: '0.7rem', opacity: 0.6 }}>60FPS // R171</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      <div className="bayer-dissolve" aria-hidden="true">
        <canvas ref={dissolveCanvasRef} />
      </div>
    </>
  );
}
