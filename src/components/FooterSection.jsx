export default function FooterSection({ onOpenContact }) {
  return (
    <footer id="contact" className="mc-footer">
      <div className="mc-footer__rule" aria-hidden="true">
        <span>✦</span>
        <span>✦</span>
        <div className="mc-footer__line" />
        <span style={{ fontFamily: 'var(--font-jp)', fontWeight: 700, fontSize: '0.9rem' }}>準備完了</span>
      </div>

      <div className="mc-footer__top">
        <h2 className="mc-footer__headline">
          HAVE AN IDEA WORTH
          <br />
          BUILDING?
          <br />
          LET&apos;S MAKE IT REAL.
        </h2>

        <div className="mc-footer__contact">
          <button type="button" className="chamfer-btn chamfer-btn--dark" onClick={onOpenContact}>
            Start a project ↗
          </button>
          <div className="mc-footer__links">
            <span>
              <strong>E.</strong> hello@sentinel.studio
            </span>
            <span>
              <strong>M.</strong> Real-Time 3D &amp; Interactive Web
            </span>
          </div>
        </div>
      </div>

      <div className="mc-footer__stencil" aria-hidden="true">
        <span className="mc-footer__stencil-grid">SENTINEL</span>
      </div>

      <div className="mc-footer__rows">
        <div className="mc-footer__row">
          <div className="mc-footer__row-label">Capabilities</div>
          <div className="mc-footer__row-items">
            <span>WebGL / Three.js</span>
            <span>GLSL Shaders</span>
            <span>Interactive Installations</span>
            <span>Character &amp; Mecha Rigging</span>
          </div>
        </div>
        <div className="mc-footer__row">
          <div className="mc-footer__row-label">Model Engine</div>
          <div className="mc-footer__row-items">
            <span>Mecha_Full.glb // Meshopt + KHR_mesh_quantization // 4 Skeletal Clips</span>
          </div>
        </div>
      </div>

      <div className="mc-footer__strip" aria-hidden="true">
        <div className="mc-footer__marquee">
          <span>みらい // REAL-TIME 3D // INTERACTIVE EXPERIENCES // BAYER 8X8 // SENTINEL STUDIO 2026</span>
          <span>✦</span>
          <span>みらい // REAL-TIME 3D // INTERACTIVE EXPERIENCES // BAYER 8X8 // SENTINEL STUDIO 2026</span>
          <span>✦</span>
          <span>みらい // REAL-TIME 3D // INTERACTIVE EXPERIENCES // BAYER 8X8 // SENTINEL STUDIO 2026</span>
          <span>✦</span>
        </div>
      </div>
    </footer>
  );
}
