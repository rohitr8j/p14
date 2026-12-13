import { useEffect, useRef, useState } from 'react';
import { PROJECTS } from '../data/studioData.js';

function ProjectArtwork({ project }) {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const w = 640;
    const h = 360;
    canvas.width = w;
    canvas.height = h;

    const [bg, c1, c2] = project.palette;
    const grad = ctx.createLinearGradient(0, 0, w, h);
    grad.addColorStop(0, bg);
    grad.addColorStop(1, '#12151c');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    // Subtle blueprint grid
    ctx.strokeStyle = 'rgba(255,255,255,0.06)';
    ctx.lineWidth = 1;
    for (let x = 0; x < w; x += 32) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, h);
      ctx.stroke();
    }
    for (let y = 0; y < h; y += 32) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(w, y);
      ctx.stroke();
    }

    // Generative geometric motif per project
    ctx.save();
    if (project.pattern === 'orbital') {
      for (let i = 0; i < 6; i++) {
        ctx.strokeStyle = i % 2 === 0 ? c1 : c2;
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.ellipse(w * 0.5, h * 0.5, 50 + i * 32, 24 + i * 16, i * 0.35, 0, Math.PI * 2);
        ctx.stroke();
      }
    } else if (project.pattern === 'grid') {
      for (let i = 0; i < 24; i++) {
        ctx.fillStyle = i % 3 === 0 ? c1 : c2;
        ctx.globalAlpha = 0.22 + (i % 4) * 0.15;
        const rw = 40 + (i % 5) * 18;
        ctx.fillRect(((i * 97) % (w - 80)) + 20, ((i * 53) % (h - 60)) + 20, rw, 22);
      }
    } else if (project.pattern === 'rings') {
      for (let r = 24; r <= 160; r += 22) {
        ctx.strokeStyle = r % 44 === 0 ? c1 : c2;
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(w * 0.5, h * 0.5, r, 0.2, Math.PI * 1.65);
        ctx.stroke();
      }
    } else if (project.pattern === 'waves') {
      for (let line = 0; line < 10; line++) {
        ctx.strokeStyle = line % 2 === 0 ? c1 : c2;
        ctx.lineWidth = 2;
        ctx.beginPath();
        for (let x = 0; x <= w; x += 12) {
          const y = h * 0.5 + Math.sin(x * 0.02 + line * 0.6) * (35 + line * 8);
          if (x === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.stroke();
      }
    } else if (project.pattern === 'shards') {
      for (let i = 0; i < 14; i++) {
        ctx.fillStyle = i % 2 === 0 ? c1 : c2;
        ctx.globalAlpha = 0.35;
        ctx.beginPath();
        const cx = 80 + i * 38;
        const cy = h * 0.5 + Math.sin(i) * 55;
        ctx.moveTo(cx, cy - 60);
        ctx.lineTo(cx + 42, cy + 40);
        ctx.lineTo(cx - 28, cy + 25);
        ctx.closePath();
        ctx.fill();
      }
    } else {
      const pts = Array.from({ length: 12 }, (_, i) => [
        90 + ((i * 113) % (w - 180)),
        60 + ((i * 79) % (h - 120))
      ]);
      ctx.strokeStyle = c2;
      ctx.lineWidth = 1.5;
      pts.forEach((p, idx) => {
        const next = pts[(idx + 1) % pts.length];
        ctx.beginPath();
        ctx.moveTo(p[0], p[1]);
        ctx.lineTo(next[0], next[1]);
        ctx.stroke();
      });
      pts.forEach(([px, py], idx) => {
        ctx.fillStyle = idx % 2 === 0 ? c1 : c2;
        ctx.beginPath();
        ctx.arc(px, py, 6, 0, Math.PI * 2);
        ctx.fill();
      });
    }
    ctx.restore();

    // Accent corner badge
    ctx.fillStyle = c1;
    ctx.fillRect(20, 20, 48, 6);
  }, [project]);

  return <canvas ref={canvasRef} className="case-card__canvas" />;
}

export default function ProjectsSection({ onOpenContact }) {
  const [selected, setSelected] = useState(null);

  return (
    <section id="projects" className="cases-section" aria-label="Featured Projects">
      <div className="cases-header">
        <h2 className="cases-title">FEATURED PROJECTS</h2>
        <div className="cases-term">
          <span>render_pass::bayer_8x8 // interactive_archive</span>
          <span className="term-cursor" aria-hidden="true" />
        </div>
      </div>

      <div className="cases-frame">
        <div className="cases-grid">
          {PROJECTS.map((proj) => (
            <button
              key={proj.id}
              type="button"
              className="case-card"
              style={{ '--card-accent': proj.accent }}
              onClick={() => setSelected(proj)}
            >
              <div className="case-card__meta">
                <span>{proj.tags}</span>
                <span className="case-card__year">{proj.year}</span>
              </div>

              <div className="case-card__media">
                <ProjectArtwork project={proj} />
                <div className="case-card__veil" />
              </div>

              <h3 className="case-card__title">
                <span>{proj.title}</span>
                <span className="case-card__cursor" aria-hidden="true" />
              </h3>
              <p className="case-card__desc">{proj.summary}</p>
            </button>
          ))}
        </div>

        <div className="cases-footer-cta">
          <button type="button" className="chamfer-btn chamfer-btn--white" onClick={onOpenContact}>
            Start your 3D build ↗
          </button>
        </div>
      </div>

      {selected && (
        <div className="mc-modal-backdrop" role="dialog" aria-modal="true" onClick={() => setSelected(null)}>
          <div className="mc-modal" style={{ borderColor: selected.accent }} onClick={(e) => e.stopPropagation()}>
            <div className="mc-modal__top">
              <span style={{ color: selected.accent, fontSize: '0.78rem', letterSpacing: '0.12em' }}>
                CASE STUDY // {selected.year}
              </span>
              <button type="button" className="mc-nav__pill" onClick={() => setSelected(null)}>
                CLOSE [X]
              </button>
            </div>
            <h3 style={{ fontFamily: 'var(--font-display)', fontSize: 'clamp(1.3rem, 3vw, 2rem)', margin: '0 0 12px' }}>
              {selected.title}
            </h3>
            <p style={{ color: 'var(--ink-muted)', marginBottom: 20 }}>{selected.summary}</p>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, marginBottom: 24 }}>
              {selected.deliverables.map((d) => (
                <span
                  key={d}
                  style={{
                    border: `1px solid ${selected.accent}`,
                    padding: '6px 12px',
                    fontSize: '0.74rem',
                    color: selected.accent
                  }}
                >
                  {d}
                </span>
              ))}
            </div>
            <button
              type="button"
              className="chamfer-btn chamfer-btn--yellow"
              onClick={() => {
                setSelected(null);
                onOpenContact();
              }}
            >
              Commission similar experience ↗
            </button>
          </div>
        </div>
      )}
    </section>
  );
}
