import { EXPERTISE_PILLARS } from '../data/studioData.js';

function PillarIcon({ id, color }) {
  return (
    <svg width="26" height="26" viewBox="0 0 28 28" fill="none" style={{ color }} aria-hidden="true">
      {id === 'creativity' && (
        <>
          <circle cx="14" cy="14" r="11" stroke="currentColor" strokeWidth="1.5" />
          <path d="M14 5l2.2 6.8L23 14l-6.8 2.2L14 23l-2.2-6.8L5 14l6.8-2.2z" stroke="currentColor" strokeWidth="1.4" />
        </>
      )}
      {id === 'craft' && (
        <>
          <rect x="4" y="4" width="20" height="20" stroke="currentColor" strokeWidth="1.5" />
          <path d="M4 14h20M14 4v20M4 4l20 20" stroke="currentColor" strokeWidth="1.2" />
        </>
      )}
      {id === 'technology' && (
        <>
          <rect x="4" y="16" width="5" height="8" fill="currentColor" />
          <rect x="11.5" y="10" width="5" height="14" fill="currentColor" />
          <rect x="19" y="4" width="5" height="20" fill="currentColor" />
        </>
      )}
      {id === 'strategy' && (
        <>
          <circle cx="14" cy="14" r="10.5" stroke="currentColor" strokeWidth="1.5" />
          <path d="M5 10h18M4 14h20M5 18h18" stroke="currentColor" strokeWidth="1.4" />
        </>
      )}
      {id === 'innovation' && (
        <path
          d="M14 14c0-2 2-3 4-2s2 5-1 7-8 1-10-3 0-9 5-11 10 1 11 7"
          stroke="currentColor"
          strokeWidth="1.6"
          strokeLinecap="round"
        />
      )}
      {id === 'delivery' && (
        <>
          <path d="M5 20a11 11 0 0 1 18-8" stroke="currentColor" strokeWidth="1.6" />
          <path d="M9 22a7 7 0 0 1 11-5" stroke="currentColor" strokeWidth="1.6" />
          <circle cx="15" cy="19" r="2.5" fill="currentColor" />
        </>
      )}
    </svg>
  );
}

export default function ExpertiseSection({ activePillar, onSelectPillar }) {
  return (
    <section id="expertise" className="expertise-section" aria-label="Core Expertise">
      <div className="expertise-frame">
        <div className="expertise-top">
          <div>
            <div style={{ fontSize: '0.72rem', letterSpacing: '0.16em', opacity: 0.68, marginBottom: 6 }}>
              system_ready // bayer_dither_stage
            </div>
            <h2 className="expertise-title">CORE EXPERTISE</h2>
          </div>
          <div style={{ fontSize: '0.74rem', color: '#feff00', letterSpacing: '0.12em' }}>
            HOVER OR SELECT PILLAR TO FOCUS 3D RIG
          </div>
        </div>

        <div className="expertise-grid">
          {EXPERTISE_PILLARS.map((pillar) => {
            const isActive = activePillar?.id === pillar.id;
            return (
              <button
                key={pillar.id}
                type="button"
                className={`pillar-card ${isActive ? 'is-active' : ''}`}
                style={{ '--pillar-color': pillar.color }}
                onMouseEnter={() => onSelectPillar(pillar)}
                onFocus={() => onSelectPillar(pillar)}
                onClick={() => onSelectPillar(isActive ? null : pillar)}
              >
                <div className="pillar-card__head">
                  <span className="pillar-card__interact">
                    <span
                      style={{
                        width: 10,
                        height: 10,
                        border: `1.5px solid ${pillar.color}`,
                        display: 'inline-block'
                      }}
                    />
                    {pillar.interact}
                  </span>
                  <PillarIcon id={pillar.id} color={pillar.color} />
                </div>

                <span className="pillar-card__badge">{pillar.title}</span>
                <p className="pillar-card__copy">{pillar.copy}</p>
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}
