'use client';
import { useLayoutEffect, useRef } from 'react';
import { animate, easeOut } from 'popmotion';
import { usePathname } from 'next/navigation';

/** One interruptible indicator; no cloned sidebar or layout animation. */
export function NavigationIndicator() {
  const pathname = usePathname();
  const marker = useRef<HTMLSpanElement>(null);
  const y = useRef<number | null>(null);
  useLayoutEffect(() => {
    const el = marker.current;
    const nav = el?.parentElement;
    if (!el || !nav) return;
    let motion: ReturnType<typeof animate> | undefined;
    let targetY: number | undefined;
    const place = (immediate = false) => {
      const active = nav.querySelector<HTMLElement>('a[aria-current="page"]');
      if (!active) { el.style.visibility = 'hidden'; y.current = null; return; }
      const target = active.offsetTop + (active.offsetHeight - 24) / 2;
      if (targetY === target) return;
      targetY = target;
      motion?.stop();
      el.style.visibility = 'visible';
      const paint = (value: number) => { y.current = value; el.style.transform = `translate3d(0,${value}px,0)`; };
      if (immediate || y.current === null || window.matchMedia('(prefers-reduced-motion: reduce)').matches) paint(target);
      else motion = animate({ from: y.current, to: target, duration: 180, ease: easeOut, onUpdate: paint });
    };
    place();
    const observer = new ResizeObserver(() => place(true));
    observer.observe(nav);
    return () => { observer.disconnect(); motion?.stop(); };
  }, [pathname]);
  return <span ref={marker} className="siddhi-nav-indicator" aria-hidden="true" />;
}
