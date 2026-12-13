import { useState } from 'react';
import { NAV_ITEMS } from '../data/studioData.js';

export default function Navbar({ activeSection, onYellow, freeLook, onToggleFreeLook, onNavigate }) {
  const [drawerOpen, setDrawerOpen] = useState(false);

  const handleNav = (id) => {
    setDrawerOpen(false);
    onNavigate(id);
  };

  return (
    <>
      <div className={`scroll-rail ${onYellow ? 'is-on-yellow' : ''}`} aria-hidden="true">
        <div className="scroll-rail__fill" />
      </div>

      <header className={`mc-nav ${onYellow ? 'is-on-yellow' : ''}`}>
        <a
          href="#hero"
          className="mc-nav__brand"
          onClick={(e) => {
            e.preventDefault();
            handleNav('hero');
          }}
        >
          <span className="mc-wordmark">SENTINEL</span>
        </a>

        <nav className="mc-nav__links" aria-label="Primary">
          {NAV_ITEMS.map((item) => (
            <a
              key={item.id}
              href={`#${item.id}`}
              className={`mc-nav__link ${activeSection === item.id ? 'is-active' : ''}`}
              onClick={(e) => {
                e.preventDefault();
                handleNav(item.id);
              }}
            >
              <span className="mc-nav__idx">{item.index}</span>
              {item.label}
            </a>
          ))}
        </nav>

        <div className="mc-nav__right">
          <button
            type="button"
            className="mc-nav__pill"
            onClick={onToggleFreeLook}
            title="Toggle interactive 3D orbit anywhere"
          >
            <span
              className="mc-nav__dot"
              style={{
                background: freeLook ? '#feff00' : '#a9ff00',
                boxShadow: freeLook ? '0 0 10px #feff00' : '0 0 8px #a9ff00'
              }}
            />
            {freeLook ? 'EXIT 3D' : 'ORBIT 3D'}
          </button>

          <button
            type="button"
            className="mc-nav__burger"
            aria-label="Open menu"
            aria-expanded={drawerOpen}
            onClick={() => setDrawerOpen(true)}
          >
            <span />
            <span />
          </button>
        </div>
      </header>

      <div className={`mc-drawer ${drawerOpen ? 'is-open' : ''}`} aria-hidden={!drawerOpen}>
        <div className="mc-drawer__top">
          <span className="mc-wordmark" style={{ color: '#050607' }}>
            SENTINEL
          </span>
          <button
            type="button"
            className="mc-nav__pill"
            style={{ color: '#050607', borderColor: '#050607', background: 'transparent' }}
            onClick={() => setDrawerOpen(false)}
          >
            CLOSE [X]
          </button>
        </div>

        <div className="mc-drawer__list">
          {NAV_ITEMS.map((item) => (
            <button key={item.id} type="button" className="mc-drawer__item" onClick={() => handleNav(item.id)}>
              <span>{item.index}</span>
              {item.label}
            </button>
          ))}
        </div>

        <div className="mc-drawer__meta">
          <span>SENTINEL STUDIO // REAL-TIME 3D &amp; INTERACTIVE WORLDS</span>
          <span>HELLO@SENTINEL.STUDIO</span>
        </div>
      </div>
    </>
  );
}
