'use client';

import { useEffect, useRef } from 'react';

const tailLength = 12;

export function BugCursor() {
  const layerRef = useRef<HTMLDivElement>(null);
  const bugRef = useRef<HTMLDivElement>(null);
  const tailRef = useRef<SVGPathElement>(null);

  useEffect(() => {
    const layer = layerRef.current;
    const bug = bugRef.current;
    const tail = tailRef.current;
    if (!layer || !bug || !tail) return;

    const mouse = matchMedia('(any-hover: hover) and (any-pointer: fine)');
    const reduced = matchMedia('(prefers-reduced-motion: reduce)');
    const root = document.documentElement;
    const points = Array.from({ length: tailLength }, () => ({ x: 0, y: 0 }));
    let x = 0;
    let y = 0;
    let angle = 0;
    let frame = 0;
    let lastTime = 0;
    let lastMove = 0;
    let active = false;

    const hide = () => {
      active = false;
      delete root.dataset.bugCursor;
      delete layer.dataset.walking;
      tail.removeAttribute('d');
      cancelAnimationFrame(frame);
      frame = 0;
      lastTime = 0;
    };

    const draw = (time: number) => {
      frame = 0;
      const elapsed = lastTime ? time - lastTime : 16;
      lastTime = time;
      const gentle = reduced.matches;
      const moving = time - lastMove < 32;
      const follow = 1 - Math.exp(-elapsed / (moving ? 25 : 72));
      const count = gentle ? 6 : tailLength;
      const spacing = gentle ? 6 : 9;
      const trail = [{ x, y }];
      let leadX = x;
      let leadY = y;
      let length = 0;

      for (let index = 0; index < count; index++) {
        const point = points[index];
        point.x += (leadX - point.x) * follow;
        point.y += (leadY - point.y) * follow;
        const dx = point.x - leadX;
        const dy = point.y - leadY;
        const distance = Math.hypot(dx, dy);
        if (distance < .05) continue;

        const segment = Math.min(distance, spacing);
        length += segment;
        point.x = leadX + dx * segment / distance;
        point.y = leadY + dy * segment / distance;
        const wave = Math.sin(length / (gentle ? 4.5 : 6) - (gentle ? 0 : time / 82))
          * (gentle ? 3 : 7) * Math.min(length / 16, 1);
        trail.push({ x: point.x - dy * wave / distance, y: point.y + dx * wave / distance });
        leadX = point.x;
        leadY = point.y;
      }

      if (length > 2) {
        let path = `M ${x} ${y}`;
        for (let index = 1; index < trail.length - 1; index++) {
          const point = trail[index];
          const next = trail[index + 1];
          path += ` Q ${point.x} ${point.y} ${(point.x + next.x) / 2} ${(point.y + next.y) / 2}`;
        }
        const tip = trail[trail.length - 1];
        tail.setAttribute('d', `${path} L ${tip.x} ${tip.y}`);
        tail.style.opacity = String(Math.min(length / 18, 1));
        layer.dataset.walking = 'true';
        frame = requestAnimationFrame(draw);
      } else {
        tail.removeAttribute('d');
        delete layer.dataset.walking;
        lastTime = 0;
      }
    };

    const move = (event: PointerEvent) => {
      if (!mouse.matches || event.pointerType !== 'mouse') {
        hide();
        return;
      }
      const dx = event.clientX - x;
      const dy = event.clientY - y;
      if (dx || dy) lastMove = performance.now();
      x = event.clientX;
      y = event.clientY;
      if (!active) {
        active = true;
        points.forEach(point => { point.x = x; point.y = y; });
        root.dataset.bugCursor = 'true';
      } else if (Math.hypot(dx, dy) > 2 && !reduced.matches) {
        angle = Math.atan2(dy, dx) * 180 / Math.PI + 90;
      }
      bug.style.transform = `translate3d(${x}px,${y}px,0) rotate(${reduced.matches ? 0 : angle}deg)`;
      if (!frame) frame = requestAnimationFrame(draw);
    };

    window.addEventListener('pointermove', move, { passive: true });
    window.addEventListener('blur', hide);
    root.addEventListener('pointerleave', hide);
    root.addEventListener('pointercancel', hide);
    document.addEventListener('visibilitychange', hide);
    mouse.addEventListener('change', hide);
    reduced.addEventListener('change', hide);
    return () => {
      window.removeEventListener('pointermove', move);
      window.removeEventListener('blur', hide);
      root.removeEventListener('pointerleave', hide);
      root.removeEventListener('pointercancel', hide);
      document.removeEventListener('visibilitychange', hide);
      mouse.removeEventListener('change', hide);
      reduced.removeEventListener('change', hide);
      hide();
    };
  }, []);

  return (
    <div className="bug-layer" ref={layerRef} aria-hidden="true">
      <svg className="bug-tail" width="100%" height="100%">
        <path ref={tailRef} />
      </svg>
      <div className="bug-pointer" ref={bugRef}>
        <svg className="bug-drawing" width="35" height="33" viewBox="0 0 35 33">
          <path className="bug-antennae" d="M15 10 Q10 5 12 3 M20 10 Q25 5 23 3" />
          <path className="bug-wing bug-wing-left" d="M17 13 C11 7 4 6 4 10 Q4 13 9 15 C2 15 2 23 7 25 Q13 27 18 18Z" />
          <path className="bug-wing bug-wing-right" d="M18 13 C24 7 31 6 31 10 Q31 13 26 15 C33 15 33 23 28 25 Q22 27 17 18Z" />
          <path className="bug-body" d="M17.5 8 C12 8 12 14 14 16 Q12 25 17.5 28 Q23 25 21 16 C23 14 23 8 17.5 8Z" />
          <path className="bug-antennae" d="M14 19 Q17.5 21 21 19 M15 23 Q17.5 24.5 20 23" />
        </svg>
      </div>
    </div>
  );
}
