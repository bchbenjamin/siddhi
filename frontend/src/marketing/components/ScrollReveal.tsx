"use client";
import { useEffect } from "react";

export function ScrollReveal() {
  useEffect(() => {
    const root = document.querySelector(".landing-site");
    const preference = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (!root || !("IntersectionObserver" in window) || preference.matches) return;
    const animations = new Set<Animation>();
    // Animate one layer at a time, not sections AND their children.
    const targets = root.querySelectorAll<HTMLElement>(
      "main > section:not(.product-hero) .section-heading, .about-section-heading, .ngo-hero__copy, .about-institute__copy, .workflow-step, .gratitude-card"
    );
    const observer = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        observer.unobserve(entry.target);
        if (preference.matches) continue;
        const animation = entry.target.animate(
          [{ opacity: .55, transform: "translateY(12px)" }, { opacity: 1, transform: "none" }],
          { duration: 420, easing: "cubic-bezier(.22,1,.36,1)" }
        );
        animations.add(animation);
        animation.onfinish = animation.oncancel = () => { animations.delete(animation); };
      }
    }, { threshold: .12 });
    targets.forEach(el => { if (el.getBoundingClientRect().top >= window.innerHeight) observer.observe(el); });
    const stop = () => { if (preference.matches) { observer.disconnect(); animations.forEach(a => a.cancel()); } };
    preference.addEventListener("change", stop);
    return () => { observer.disconnect(); animations.forEach(a => a.cancel()); preference.removeEventListener("change", stop); };
  }, []);
  return null;
}
