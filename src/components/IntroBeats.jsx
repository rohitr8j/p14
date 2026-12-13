import { CHAPTERS } from '../data/studioData.js';

function Crosshair({ style }) {
  return (
    <svg className="hero-reticle" style={style} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M12 1v7M12 16v7M1 12h7M16 12h7" stroke="currentColor" strokeWidth="1.2" />
    </svg>
  );
}

const BARS = [48, 76, 62, 92, 54, 88, 70, 98, 66, 84, 94, 72];

export default function IntroBeats({
  introProgress,
  showChapterRail,
  boneCoords,
  freeLook,
  onToggleFreeLook,
  onJumpChapter,
  onScrollExplore
}) {
  const beat = Math.min(4, Math.max(0, Math.round(introProgress)));
  const syncPct = Math.min(100, Math.round(97 + Math.sin(introProgress * 4) * 2));
  const corePin = boneCoords?.Spine_3_Jt;
  const headPin = boneCoords?.Head_Jt;

  return (
    <>
      <section id="hero" className="intro-track" aria-label="Interactive 3D Mecha Narrative">
        <div className="intro-sticky">
          {/* Beat 0: Hero */}
          <div className={`beat-layer ${beat === 0 ? 'is-active' : ''}`}>
            <div className="hero-hazard hazard-band" />
            <Crosshair style={{ top: '18%', left: '14%' }} />
            <Crosshair style={{ top: '24%', right: '14%' }} />
            <Crosshair style={{ bottom: '20%', left: '12%' }} />
            <Crosshair style={{ bottom: '22%', right: '12%' }} />

            <div className="hero-center">
              <div className="hero-kicker">STUDIO</div>
              <h1 className="hero-title">
                SEN<span className="hero-title__accent">TINEL</span>
              </h1>
              <p className="hero-sub">{'{creative studio for real-time 3d & interactive experiences}'}</p>
              <div className="hero-cta-row">
                <button type="button" className="hero-scroll-pill" onClick={onScrollExplore}>
                  SCROLL TO EXPLORE ↓
                </button>
                <button type="button" className="hero-inspect-btn" onClick={onToggleFreeLook}>
                  {freeLook ? 'LOCK CAMERA' : 'ORBIT MODEL 360°'}
                </button>
              </div>
            </div>
          </div>

          {/* Beat 1: Cockpit Telemetry & Bone-Tracked Reticles */}
          <div className={`beat-layer ${beat === 1 ? 'is-active' : ''}`}>
            <div className="hud-frame">
              <div className="hud-panel hud-panel--tl">
                <div className="hud-heading">SYSTEM INITIALIZATION &gt;&gt; COMPLETE</div>
                <div className="hud-kv">
                  <span>POWER CORE</span>
                  <span>&gt;&gt; ONLINE</span>
                  <span>NEURAL LINK</span>
                  <span>&gt;&gt; ESTABLISHED</span>
                  <span>MOTORS</span>
                  <span>&gt;&gt; ACTIVE</span>
                  <span>SENSORS</span>
                  <span>&gt;&gt; CALIBRATED</span>
                  <span>ARMOR SYSTEMS</span>
                  <span>&gt;&gt; NOMINAL</span>
                </div>
              </div>

              <div className="hud-panel hud-panel--tr">
                <div>NEURAL SYNC</div>
                <div className="hud-big">{syncPct}%</div>
                <div style={{ marginTop: 10, color: 'rgba(255,255,255,0.65)' }}>
                  SIGNAL QUALITY &gt;&gt; <span style={{ color: '#feff00' }}>EXCELLENT</span>
                </div>
              </div>

              <div className="hud-panel hud-panel--mid">
                <div style={{ color: '#feff00', fontWeight: 700, fontSize: '0.95rem' }}>UNIT // M-01</div>
                <div style={{ fontFamily: 'var(--font-jp)', opacity: 0.78 }}>ハウウン</div>
                <div style={{ marginTop: 6, opacity: 0.7 }}>CLASS: CREATOR</div>
                <div style={{ opacity: 0.7 }}>
                  STATUS: <span style={{ color: '#a9ff00' }}>ACTIVE</span>
                </div>
              </div>

              <div className="hud-panel hud-panel--bl">
                <div>POWER OUTPUT</div>
                <div className="hud-bars">
                  {BARS.map((h, idx) => (
                    <i key={idx} style={{ height: `${h}%` }} />
                  ))}
                </div>
                <div>
                  CORE TEMP <strong style={{ color: '#feff00', fontSize: '1.1rem' }}>36.2°C</strong>
                </div>
              </div>

              <div className="hud-panel hud-panel--br">
                <div className="hud-heading">DIAGNOSTICS</div>
                {[
                  ['MOBILITY', 98],
                  ['REACTORS', 100],
                  ['SENSORS', 97],
                  ['BALANCE', 98]
                ].map(([label, val]) => (
                  <div key={label} className="hud-diag-row">
                    <span>{label}</span>
                    <span className="hud-diag-track">
                      <i style={{ width: `${val}%` }} />
                    </span>
                    <span style={{ color: '#feff00' }}>{val}%</span>
                  </div>
                ))}
              </div>
            </div>

            {corePin?.visible && (
              <div className="bone-pin" style={{ left: `${corePin.x}%`, top: `${corePin.y}%` }}>
                <div className="bone-pin__ring">CORE</div>
                <div className="bone-pin__tag">LIVE // SPINE_03</div>
              </div>
            )}

            {headPin?.visible && (
              <div className="bone-pin" style={{ left: `${headPin.x}%`, top: `${headPin.y}%` }}>
                <div className="bone-pin__ring" style={{ width: 28, height: 28, borderColor: '#7fffff', color: '#7fffff' }}>
                  +
                </div>
                <div className="bone-pin__tag" style={{ borderColor: '#7fffff', color: '#7fffff' }}>
                  VISOR LOCK
                </div>
              </div>
            )}
          </div>

          {/* Beat 2: City Awakening (Iridescent + Pillars) */}
          <div className={`beat-layer ${beat === 2 ? 'is-active' : ''}`}>
            <div className="jp-vertical">つなぐ</div>
            <div className="edge-telemetry">SYSTEMS ON // (_GENERATING_CITY)</div>
            <div className="city-split">
              <div className="city-split__word">WHERE POSSIBLE</div>
              <div className="city-split__word" style={{ color: '#7fffff' }}>
                START TO END
              </div>
            </div>
          </div>

          {/* Beat 3: Over-the-Shoulder Kinetic Descent */}
          <div className={`beat-layer ${beat === 3 ? 'is-active' : ''}`}>
            <div className="jp-vertical">うまれる</div>
            <div className="edge-telemetry">KINETIC_DROP // 40M_ENTRY</div>
            <div className="city-split">
              <div className="city-split__word" style={{ color: '#feff00' }}>
                KINETIC ENTRY
              </div>
              <div className="city-split__word">IS WHERE WE PLAY</div>
            </div>
          </div>

          {/* Beat 4: Rooftop Finale */}
          <div className={`beat-layer ${beat === 4 ? 'is-active' : ''}`}>
            <div className="finale-overlay">
              <div className="finale-outline">SENTINEL</div>
              <div className="hazard-outline" />
              <div className="finale-grid">
                <h2 className="finale-statement">WE GIVE SHAPE TO INNOVATION.</h2>
                <p className="finale-copy">
                  Real-time 3D pipelines, custom GLSL shaders, and tactile web worlds built to run effortlessly in any
                  browser.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Chapter Jump Pills while inside Intro */}
      <div className={`chapter-rail ${showChapterRail ? '' : 'is-hidden'}`} aria-label="Intro Chapters">
        {CHAPTERS.map((ch) => (
          <button
            key={ch.id}
            type="button"
            className={`chapter-pill ${beat === ch.id ? 'is-active' : ''}`}
            onClick={() => onJumpChapter(ch.id)}
          >
            {ch.code}
          </button>
        ))}
      </div>
    </>
  );
}
