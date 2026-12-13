import { useEffect, useRef, useState } from 'react';

export default function CustomCursor({ onYellow }) {
  const dotRef = useRef(null);
  const ringRef = useRef(null);
  const [visible, setVisible] = useState(false);
  const [hovering, setHovering] = useState(false);

  useEffect(() => {
    const canHover = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
    if (!canHover) return;

    document.body.classList.add('has-custom-cursor');
    let mx = window.innerWidth / 2;
    let my = window.innerHeight / 2;
    let rx = mx;
    let ry = my;
    let raf = 0;

    const onMove = (e) => {
      mx = e.clientX;
      my = e.clientY;
      if (!visible) setVisible(true);
      if (dotRef.current) {
        dotRef.current.style.transform = `translate3d(${mx}px, ${my}px, 0)`;
      }
    };

    const onOver = (e) => {
      const hit = !!e.target?.closest?.('a, button, [role="button"], input, textarea');
      setHovering(hit);
    };

    const onLeave = () => setVisible(false);

    const loop = () => {
      rx += (mx - rx) * 0.18;
      ry += (my - ry) * 0.18;
      if (ringRef.current) {
        const angle = hovering ? 45 : 0;
        ringRef.current.style.transform = `translate3d(${rx}px, ${ry}px, 0) rotate(${angle}deg)`;
      }
      raf = requestAnimationFrame(loop);
    };

    window.addEventListener('pointermove', onMove, { passive: true });
    document.addEventListener('pointerover', onOver, { passive: true });
    document.addEventListener('mouseleave', onLeave);
    raf = requestAnimationFrame(loop);

    return () => {
      cancelAnimationFrame(raf);
      document.body.classList.remove('has-custom-cursor');
      window.removeEventListener('pointermove', onMove);
      document.removeEventListener('pointerover', onOver);
      document.removeEventListener('mouseleave', onLeave);
    };
  }, [hovering, visible]);

  return (
    <div
      className={`mc-cursor ${visible ? 'is-visible' : ''} ${hovering ? 'is-hover' : ''} ${
        onYellow ? 'is-on-yellow' : ''
      }`}
      aria-hidden="true"
    >
      <div ref={ringRef} className="mc-cursor__ring" />
      <div ref={dotRef} className="mc-cursor__dot" />
    </div>
  );
}
