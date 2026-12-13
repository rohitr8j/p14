import { useCallback, useEffect, useRef, useState } from 'react';
import CustomCursor from './components/CustomCursor.jsx';
import Navbar from './components/Navbar.jsx';
import IntroBeats from './components/IntroBeats.jsx';
import LabSection from './components/LabSection.jsx';
import ProjectsSection from './components/ProjectsSection.jsx';
import ExpertiseSection from './components/ExpertiseSection.jsx';
import FooterSection from './components/FooterSection.jsx';
import { SHADER_MODES, ANIM_CLIPS } from './data/studioData.js';
import { MechaStage } from './three/MechaStage.js';

const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));

export default function App() {
  const canvasRef = useRef(null);
  const canvasWrapRef = useRef(null);
  const labViewportRef = useRef(null);
  const stageRef = useRef(null);

  const [loadProgress, setLoadProgress] = useState(12);
  const [loaded, setLoaded] = useState(false);
  const [loadError, setLoadError] = useState(false);

  const [introProgress, setIntroProgress] = useState(0);
  const [activeSection, setActiveSection] = useState('hero');
  const [onYellow, setOnYellow] = useState(false);
  const [labActive, setLabActive] = useState(false);
  const [freeLook, setFreeLook] = useState(false);
  const [shaderMode, setShaderMode] = useState('metallic');
  const [activeClip, setActiveClip] = useState(null);
  const [activePillar, setActivePillar] = useState(null);
  const [boneCoords, setBoneCoords] = useState({});
  const [contactOpen, setContactOpen] = useState(false);
  const [formStatus, setFormStatus] = useState('');

  const lastBeatRef = useRef(0);
  const lastBoneEmitRef = useRef(0);

  // Initialize Three.js MechaStage once
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const stage = new MechaStage(canvas, {
      onProgress: (p) => setLoadProgress(p),
      onReady: () => setTimeout(() => setLoaded(true), 220),
      onError: () => setLoadError(true),
      onBoneProject: (coords) => {
        const now = performance.now();
        if (lastBeatRef.current === 1 && now - lastBoneEmitRef.current > 33) {
          lastBoneEmitRef.current = now;
          setBoneCoords(coords);
        }
      }
    });
    stageRef.current = stage;

    return () => {
      stage.dispose();
      stageRef.current = null;
    };
  }, []);

  // Sync interactive flags into MechaStage
  useEffect(() => {
    stageRef.current?.setState({
      freeLook,
      shaderMode,
      activeClip,
      activePillarOffset: activePillar?.camOffset || null
    });
  }, [freeLook, shaderMode, activeClip, activePillar]);

  // Smooth scroll-to-section observer & scissor sync
  useEffect(() => {
    let raf = 0;

    const tick = () => {
      const vh = window.innerHeight || 900;
      const vw = window.innerWidth || 1440;
      const maxScroll = Math.max(1, document.documentElement.scrollHeight - vh);
      const sy = window.scrollY;
      document.documentElement.style.setProperty('--scroll-progress', String(clamp(sy / maxScroll)));

      const heroEl = document.getElementById('hero');
      const labEl = document.getElementById('lab');
      const projEl = document.getElementById('projects');
      const expEl = document.getElementById('expertise');
      const contactEl = document.getElementById('contact');

      let nextIntro = 0;
      if (heroEl) {
        const heroSpan = Math.max(1, heroEl.offsetHeight - vh);
        nextIntro = clamp(sy / heroSpan) * 4;
      }
      const nextBeat = Math.round(nextIntro);
      if (Math.abs(nextIntro - introProgress) > 0.01 || nextBeat !== lastBeatRef.current) {
        lastBeatRef.current = nextBeat;
        setIntroProgress(nextIntro);
      }

      // Determine active section & yellow background under top navbar
      const navSampleY = 48;
      let nextSection = 'hero';
      let nextYellow = false;

      if (contactEl && contactEl.getBoundingClientRect().top <= vh * 0.55) {
        nextSection = 'contact';
      } else if (expEl && expEl.getBoundingClientRect().top <= vh * 0.55) {
        nextSection = 'expertise';
      } else if (projEl && projEl.getBoundingClientRect().top <= vh * 0.55) {
        nextSection = 'projects';
      } else if (labEl && labEl.getBoundingClientRect().top <= vh * 0.55) {
        nextSection = 'lab';
      }

      if (
        (labEl && labEl.getBoundingClientRect().top <= navSampleY && labEl.getBoundingClientRect().bottom >= navSampleY) ||
        (contactEl && contactEl.getBoundingClientRect().top <= navSampleY)
      ) {
        nextYellow = true;
      }

      setActiveSection((prev) => (prev === nextSection ? prev : nextSection));
      setOnYellow((prev) => (prev === nextYellow ? prev : nextYellow));

      // Lab viewport scissor alignment
      let labMix = 0;
      let nextLabActive = false;
      let labRect = null;
      if (labViewportRef.current && labEl) {
        const lr = labViewportRef.current.getBoundingClientRect();
        const labBox = labEl.getBoundingClientRect();
        const inView = labBox.top < vh * 0.72 && labBox.bottom > vh * 0.18 && lr.width > 20 && lr.height > 20;
        if (inView) {
          labMix = 1;
          nextLabActive = true;
          labRect = {
            left: lr.left,
            top: lr.top,
            right: lr.right,
            bottom: lr.bottom,
            width: lr.width,
            height: lr.height
          };
        }
      }
      setLabActive((prev) => (prev === nextLabActive ? prev : nextLabActive));

      // Expertise Bayer dither mix
      let expertiseMix = 0;
      if (expEl) {
        const er = expEl.getBoundingClientRect();
        if (er.top < vh * 0.85 && er.bottom > vh * 0.1) {
          expertiseMix = clamp(1 - Math.abs(er.top + er.height * 0.5 - vh * 0.5) / (vh * 0.9));
          expertiseMix = Math.max(0.65, expertiseMix);
        }
      }

      // Clip canvas wrapper cleanly when inside Lab viewport
      if (canvasWrapRef.current) {
        if (nextLabActive && labRect && !freeLook) {
          const topClip = Math.max(68, labRect.top);
          const rightClip = Math.max(0, vw - labRect.right);
          const bottomClip = Math.max(0, vh - labRect.bottom);
          const leftClip = Math.max(0, labRect.left);
          canvasWrapRef.current.style.clipPath = `inset(${topClip}px ${rightClip}px ${bottomClip}px ${leftClip}px)`;
          canvasWrapRef.current.style.zIndex = '25';
          canvasWrapRef.current.style.pointerEvents = 'auto';
        } else {
          canvasWrapRef.current.style.clipPath = 'none';
          canvasWrapRef.current.style.zIndex = freeLook ? '45' : nextSection === 'expertise' ? '19' : '1';
          canvasWrapRef.current.style.pointerEvents = freeLook ? 'auto' : 'none';
        }
      }

      stageRef.current?.setState({
        introProgress: nextIntro,
        labMix,
        labRect: freeLook ? null : labRect,
        expertiseMix,
        pageHidden: nextSection === 'projects' || nextSection === 'contact'
      });

      raf = requestAnimationFrame(tick);
    };

    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [freeLook, introProgress]);

  const scrollToSection = useCallback((id) => {
    setFreeLook(false);
    const el = document.getElementById(id);
    if (!el) return;
    el.scrollIntoView({ behavior: 'smooth' });
  }, []);

  const jumpToChapter = useCallback((chapterIndex) => {
    setFreeLook(false);
    const heroEl = document.getElementById('hero');
    if (!heroEl) return;
    const heroSpan = Math.max(1, heroEl.offsetHeight - window.innerHeight);
    window.scrollTo({
      top: (chapterIndex / 4) * heroSpan,
      behavior: 'smooth'
    });
  }, []);

  const handleSelectClip = useCallback((clipName) => {
    setActiveClip(clipName);
    stageRef.current?.triggerClip(clipName);
  }, []);

  const handleResetOrbit = useCallback(() => {
    stageRef.current?.resetOrbit();
  }, []);

  return (
    <>
      <CustomCursor onYellow={onYellow} />

      {/* Preloader */}
      <div className={`mc-loader ${loaded ? 'is-done' : ''}`} aria-hidden={loaded}>
        <div className="mc-loader__inner">
          <div className="mc-loader__top">
            <span>UNIT // M-01</span>
            <span>{loadError ? 'ERR_LOAD' : `${loadProgress}%`}</span>
          </div>
          <h2 className="mc-loader__title">{loadError ? 'MODEL LOAD FAILED' : 'INITIALIZING SENTINEL'}</h2>
          <div className="mc-loader__bar">
            <div className="mc-loader__fill" style={{ width: `${loadProgress}%` }} />
          </div>
          <div className="mc-loader__log">
            <span>MESHOPT // KHR_QUANTIZATION</span>
            <span>BAYER_8X8_READY</span>
          </div>
        </div>
      </div>

      {/* Persistent WebGL Canvas */}
      <div
        ref={canvasWrapRef}
        className={`stage-canvas-wrap ${freeLook || labActive ? 'is-interactive' : ''}`}
      >
        <canvas ref={canvasRef} />
      </div>

      {/* Adaptive Navigation */}
      <Navbar
        activeSection={activeSection}
        onYellow={onYellow}
        freeLook={freeLook}
        onToggleFreeLook={() => setFreeLook((v) => !v)}
        onNavigate={scrollToSection}
      />

      {/* Free-Look Floating Toolbar */}
      {freeLook && (
        <div
          style={{
            position: 'fixed',
            bottom: 24,
            left: '50%',
            transform: 'translateX(-50%)',
            zIndex: 110,
            background: 'rgba(5,6,7,0.9)',
            border: '1px solid #feff00',
            padding: '10px 14px',
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'center',
            gap: 8,
            backdropFilter: 'blur(10px)'
          }}
        >
          <span style={{ fontSize: '0.7rem', color: '#feff00', marginRight: 6 }}>
            DRAG TO ORBIT 360° //
          </span>
          {SHADER_MODES.map((m) => (
            <button
              key={m.id}
              type="button"
              className={`chapter-pill ${shaderMode === m.id ? 'is-active' : ''}`}
              onClick={() => setShaderMode(m.id)}
            >
              {m.label}
            </button>
          ))}
          {ANIM_CLIPS.map((c) => (
            <button
              key={c.id}
              type="button"
              className={`chapter-pill ${activeClip === c.id ? 'is-active' : ''}`}
              onClick={() => handleSelectClip(c.id)}
            >
              {c.label}
            </button>
          ))}
          <button type="button" className="chapter-pill" onClick={() => setFreeLook(false)}>
            EXIT [X]
          </button>
        </div>
      )}

      <main>
        <IntroBeats
          introProgress={introProgress}
          showChapterRail={activeSection === 'hero'}
          boneCoords={boneCoords}
          freeLook={freeLook}
          onToggleFreeLook={() => setFreeLook((v) => !v)}
          onJumpChapter={jumpToChapter}
          onScrollExplore={() => jumpToChapter(1)}
        />

        <LabSection
          viewportRef={labViewportRef}
          shaderMode={shaderMode}
          activeClip={activeClip}
          onSelectShader={setShaderMode}
          onSelectClip={handleSelectClip}
          onResetOrbit={handleResetOrbit}
        />

        <ProjectsSection onOpenContact={() => setContactOpen(true)} />

        <ExpertiseSection activePillar={activePillar} onSelectPillar={setActivePillar} />
      </main>

      <FooterSection onOpenContact={() => setContactOpen(true)} />

      {/* Project Brief / Contact Modal */}
      {contactOpen && (
        <div className="mc-modal-backdrop" role="dialog" aria-modal="true" onClick={() => setContactOpen(false)}>
          <div className="mc-modal" onClick={(e) => e.stopPropagation()}>
            <div className="mc-modal__top">
              <span style={{ color: '#feff00', fontSize: '0.78rem', letterSpacing: '0.14em' }}>
                TRANSMISSION // NEW PROJECT BRIEF
              </span>
              <button type="button" className="mc-nav__pill" onClick={() => setContactOpen(false)}>
                CLOSE [X]
              </button>
            </div>
            <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '1.45rem', margin: '0 0 14px' }}>
              LET&apos;S BUILD SOMETHING REAL.
            </h3>
            <form
              className="mc-modal__form"
              onSubmit={(e) => {
                e.preventDefault();
                setFormStatus('Transmission received. Our 3D unit will respond within 24h.');
              }}
            >
              <input className="mc-input" type="text" placeholder="Your name or studio" required />
              <input className="mc-input" type="email" placeholder="you@studio.com" required />
              <textarea
                className="mc-input"
                rows="3"
                placeholder="Tell us about your 3D model, interactive installation, or web experience..."
                required
              />
              <button type="submit" className="chamfer-btn chamfer-btn--yellow" style={{ justifySelf: 'start' }}>
                Send transmission ↗
              </button>
              {formStatus && <div style={{ fontSize: '0.8rem', color: '#a9ff00' }}>{formStatus}</div>}
            </form>
          </div>
        </div>
      )}
    </>
  );
}
