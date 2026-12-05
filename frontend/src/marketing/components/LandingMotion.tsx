'use client';

import { useEffect } from 'react';

/** Reveal sections once, without hiding any content before JavaScript loads. */
export function LandingMotion() {
  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (reduced.matches || !('IntersectionObserver' in window)) return;
    const root = document.getElementById('main-content');
    if (!root) return;
    const observer = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        entry.target.classList.add('siddhi-reveal');
        observer.unobserve(entry.target);
      }
    }, { threshold: 0.12 });
    const sections = root.querySelectorAll(':scope > section:not(.product-hero)');
    sections.forEach(section => observer.observe(section));
    const stop = () => { if (reduced.matches) observer.disconnect(); };
    reduced.addEventListener('change', stop);
    return () => {
      observer.disconnect();
      reduced.removeEventListener('change', stop);
      sections.forEach(section => section.classList.remove('siddhi-reveal'));
    };
  }, []);
  return null;
}
