"use client";

import Image from "next/image";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { ArrowUpRight, Github, Linkedin, X } from "lucide-react";

const developers = [
  {
    number: "01",
    name: "Aman Faizan",
    image: "/images/aman-faizan.webp",
    headline: "Learning Full Stack Development | Atria Institute of Technology",
    bio: "Focused on building clean, functional web experiences and growing as a full-stack developer.",
    linkedin: "https://www.linkedin.com/in/aman-faizan-7b46631b4/",
    github: "https://github.com/Amanfaizz",
  },
  {
    number: "02",
    name: "BCH Benjamin",
    image: "/images/bch-benjamin.webp",
    headline:
      "Infosys Springboard | Computer Engineering, Atria Institute of Technology",
    bio: "Computer Engineering student exploring software development, cloud technologies and practical engineering projects.",
    linkedin: "https://www.linkedin.com/in/bchbenjamin/",
    github: "https://github.com/bchbenjamin",
  },
  {
    number: "03",
    name: "C Yogeetha",
    image: "/images/c-yogeetha.webp",
    headline: "Python Developer | Web Builder | Atria Institute of Technology",
    bio: "Interested in Python, open-source development and creating useful digital experiences.",
    linkedin: "https://www.linkedin.com/in/c-yogeetha/",
    github: "https://github.com/c-yogeetha",
  },
  {
    number: "04",
    name: "Neha Khan",
    image: "/images/neha-khan.webp",
    headline: "Atria Institute of Technology",
    bio: "Part of CIA Labs (Research and Resource Management), Atria Podcast Club and Rotaract Club.",
    linkedin: "https://www.linkedin.com/in/neha-khan04/",
    github: "https://github.com/NKhan17",
  },
];

export function DeveloperProfiles() {
  const [active, setActive] = useState<string | null>(null);
  const [pinned, setPinned] = useState(false);
  const stage = useRef<HTMLDivElement>(null);
  const row = useRef<HTMLDivElement>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const last = useRef<string | null>(null);
  const clear = () => { if (timer.current) clearTimeout(timer.current); timer.current = null; };
  useEffect(() => () => clear(), []);
  const open = (id: string, pin = false) => { clear(); setActive(id); setPinned(pin); };
  const close = () => { clear(); setActive(null); setPinned(false); };

  useLayoutEffect(() => {
    const root = stage.current, rail = row.current;
    if (!root || !rail) return;
    const measure = () => {
      const bounds = rail.getBoundingClientRect();
      const width = Math.min(680, bounds.width);
      let extra = 0;
      for (const slot of rail.querySelectorAll<HTMLElement>('.morph-slot')) {
        const rect = slot.getBoundingClientRect();
        const shell = slot.querySelector<HTMLElement>('.morph-shell')!;
        const details = slot.querySelector<HTMLElement>('.morph-details')!;
        shell.style.setProperty('--morph-width', width + 'px');
        shell.style.setProperty('--morph-x', (bounds.left + (bounds.width-width)/2 - rect.left) + 'px');
        shell.style.setProperty('--morph-y', (bounds.bottom - rect.top + 12) + 'px');
        const height = 64 + details.offsetHeight;
        shell.style.setProperty('--morph-height', height + 'px');
        if (slot.dataset.id === active) extra = height + 12;
      }
      root.style.setProperty('--morph-space', extra + 'px');
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(rail);
    for (const details of rail.querySelectorAll('.morph-details')) observer.observe(details);
    return () => observer.disconnect();
  }, [active]);

  useEffect(() => {
    function outside(event: PointerEvent) {
      if (!stage.current?.contains(event.target as Node)) close();
    }
    function escape(event: KeyboardEvent) {
      if (event.key !== 'Escape' || !active) return;
      const button = row.current?.querySelector<HTMLButtonElement>('[data-id="'+active+'"] .morph-name');
      close(); button?.focus({ preventScroll: true });
    }
    document.addEventListener('pointerdown', outside);
    document.addEventListener('keydown', escape);
    return () => { document.removeEventListener('pointerdown', outside); document.removeEventListener('keydown', escape); };
  }, [active]);
  // Only the departing surface may reverse; switching directly snaps it shut.
  const switching = active !== null && last.current !== null && active !== last.current;
  useLayoutEffect(() => { last.current = active; }, [active]);
  return (
    <div ref={stage} className="team-morph-stage"
      onPointerLeave={event => {
        if (event.pointerType !== 'mouse' || pinned) return;
        clear();
        timer.current = setTimeout(close, 180);
      }}
      onPointerEnter={() => clear()}
      onBlur={event => { if (!event.currentTarget.contains(event.relatedTarget as Node) && pinned) close(); }}>
      <div ref={row} className="team-morph-row">
        {developers.map(developer => {
          const expanded = active === developer.number;
          return (
            <div className="morph-slot" key={developer.number} data-id={developer.number}
              onPointerEnter={event => {
                if (event.pointerType !== 'mouse' || !window.matchMedia('(hover:hover) and (pointer:fine)').matches) return;
                clear();
                if (expanded || pinned) return;
                timer.current = setTimeout(() => open(developer.number), 350);
              }}
              onPointerLeave={() => clear()}>
              <span aria-hidden="true" className="morph-sizer">{developer.name}</span>
              <div className="morph-shell" data-expanded={expanded} data-snap={switching && !expanded}>
                <button type="button" className="morph-name" aria-expanded={expanded}
                  aria-controls={'developer-details-'+developer.number}
                  onClick={() => expanded ? close() : open(developer.number, true)}>
                  <span>{developer.name}</span><X className="morph-close" size={20} aria-hidden="true"/>
                </button>
                <section className="morph-details" id={'developer-details-'+developer.number}
                  aria-label={developer.name+' profile'} inert={!expanded} aria-hidden={!expanded}>
                  <div className="morph-portrait"><Image src={developer.image} alt={developer.name} width={176} height={220}/></div>
                  <div className="morph-copy">
                    <p className="morph-eyebrow">Siddhi development team · {developer.number}</p>
                    <p className="morph-headline">{developer.headline}</p>
                    <p>{developer.bio}</p>
                    <div className="morph-links">
                      <a href={developer.linkedin} target="_blank" rel="noopener noreferrer"><Linkedin size={16}/> LinkedIn <ArrowUpRight size={13}/></a>
                      <a href={developer.github} target="_blank" rel="noopener noreferrer"><Github size={16}/> GitHub <ArrowUpRight size={13}/></a>
                    </div>
                  </div>
                </section>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
