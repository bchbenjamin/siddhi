"use client";

import { useEffect } from "react";

const REVEAL_SELECTOR = [
  "main > section:not(.product-hero)",
  "main > section .card",
  "main > section .workflow-step",
  "main > section .section-heading",
  "main > section .problem-callout",
  "main > section .ngo-hero__copy",
  "main > section .ngo-hero__art",
  "main > section .ngo-hero__footnote",
  "main > section .ngo-closing__inner",
  "main > section .about-institute__logo-panel",
  "main > section .gratitude-card",
  "main > section .developer-card",
  "main > section .about-placeholder__inner",
  "main > section .policy-list li",
].join(", ");

export function ScrollReveal() {
  useEffect(() => {
    const root = document.querySelector(".landing-site");
    if (!root) return;

    const targets = Array.from(
      root.querySelectorAll<HTMLElement>(REVEAL_SELECTOR),
    );

    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;

    if (reducedMotion || !("IntersectionObserver" in window)) {
      targets.forEach((target) => target.classList.add("is-visible"));
      return;
    }

    const siblingIndexes = new Map<Element, number>();

    targets.forEach((target) => {
      target.classList.add("scroll-reveal");

      const parent = target.parentElement;
      if (!parent) return;

      const index = siblingIndexes.get(parent) ?? 0;
      siblingIndexes.set(parent, index + 1);
      target.style.setProperty(
        "--reveal-delay",
        `${Math.min(index, 4) * 75}ms`,
      );
    });

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;

          const target = entry.target as HTMLElement;
          target.classList.add("is-visible");
          observer.unobserve(target);
        });
      },
      {
        threshold: 0.12,
        rootMargin: "0px 0px -48px 0px",
      },
    );

    targets.forEach((target) => observer.observe(target));

    return () => observer.disconnect();
  }, []);

  return null;
}
