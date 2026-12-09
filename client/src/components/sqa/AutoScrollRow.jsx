'use client';

import React, { useEffect, useRef, useState } from 'react';

/**
 * Wraps a list of cards in an infinite left-to-right auto-scrolling horizontal track
 * with pause-on-hover. Duplicates children seamlessly for continuous looping.
 */
export default function AutoScrollRow({
  children,
  speedPxPerSec = 45,
  className = '',
  itemClassName = 'shrink-0 w-[300px] sm:w-[340px]'
}) {
  const trackRef = useRef(null);
  const [isPaused, setIsPaused] = useState(false);

  const items = React.Children.toArray(children);

  useEffect(() => {
    const el = trackRef.current;
    if (!el || items.length <= 1) return;

    const halfWidth = el.scrollWidth / 2;
    if (el.scrollLeft <= 1 && halfWidth > 0) {
      el.scrollLeft = halfWidth;
    }

    let rafId;
    let lastTime = performance.now();

    const tick = (now) => {
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;
      const half = el.scrollWidth / 2;
      if (!isPaused && half > 0) {
        el.scrollLeft -= speedPxPerSec * dt;
        if (el.scrollLeft <= 0) {
          el.scrollLeft += half;
        }
      }
      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [isPaused, items.length, speedPxPerSec]);

  if (items.length === 0) return null;

  if (items.length === 1) {
    return (
      <div className={`w-full flex justify-center py-2 ${className}`}>
        <div className={itemClassName}>{items[0]}</div>
      </div>
    );
  }

  const loopItems = [...items, ...items];

  return (
    <div
      className={`relative w-full overflow-hidden ${className}`}
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
    >
      <div
        ref={trackRef}
        className="flex gap-5 overflow-x-auto no-scrollbar py-2"
        style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
      >
        {loopItems.map((child, idx) => (
          <div key={idx} className={itemClassName}>
            {child}
          </div>
        ))}
      </div>
    </div>
  );
}
