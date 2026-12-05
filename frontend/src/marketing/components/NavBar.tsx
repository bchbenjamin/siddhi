"use client";

import Image from "next/image";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { animate, easeOut } from "popmotion";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { SIDDHI_PLATFORM_URL } from "../config";
import { Button } from "./Button";

const navigationLinks = [
  { href: "/", label: "Home" },
  { href: "/ngo", label: "Réussir Trust" },
  { href: "/about", label: "About Us" },
];

export function NavBar() {
  const [menuOpen, setMenuOpen] = useState(false);
  const pathname = usePathname();
  const nav = useRef<HTMLElement>(null);
  const marker = useRef<HTMLSpanElement>(null);
  const previous = useRef<{x:number;width:number} | null>(null);
  const toggle = useRef<HTMLButtonElement>(null);
  const header = useRef<HTMLElement>(null);

  useLayoutEffect(() => {
    let motion: ReturnType<typeof animate> | undefined;
    const place = (instant = false) => {
      const target = nav.current?.querySelector<HTMLElement>('a[aria-current="page"]');
      const el = marker.current;
      if (!target || !el || !nav.current) return;
      const to = { x: target.offsetLeft, width: target.offsetWidth };
      const from = previous.current;
      if (from?.x === to.x && from.width === to.width) return;
      motion?.stop();
      const draw = (t:number) => {
        const x = (from?.x ?? to.x) + (to.x - (from?.x ?? to.x))*t;
        const width = (from?.width ?? to.width) + (to.width-(from?.width ?? to.width))*t;
        previous.current = {x,width};
        el.style.transform = `translateX(${x}px)`;
        el.style.width = width+'px';
      };
      if (!from || instant || matchMedia('(prefers-reduced-motion: reduce)').matches) draw(1);
      else motion = animate({from:0,to:1,duration:220,ease:easeOut,onUpdate:draw});
    };
    place();
    let width = nav.current?.offsetWidth;
    const observer = new ResizeObserver(() => { const next = nav.current?.offsetWidth; if(next !== width){width=next;place(true);} });
    if(nav.current)observer.observe(nav.current);
    return () => {motion?.stop();observer.disconnect();};
  }, [pathname]);

  useEffect(() => {
    const update = () => header.current?.setAttribute('data-scrolled', String(window.scrollY > 12));
    update();
    window.addEventListener('scroll',update,{passive:true});
    return () => window.removeEventListener('scroll',update);
  }, []);
  useEffect(() => {
    if (!menuOpen) return;
    const escape = (e:KeyboardEvent) => {if(e.key==='Escape'){setMenuOpen(false);toggle.current?.focus();}};
    const outside = (e:PointerEvent) => {if(!header.current?.contains(e.target as Node))setMenuOpen(false);};
    document.addEventListener('keydown',escape);
    document.addEventListener('pointerdown',outside);
    return () => {document.removeEventListener('keydown',escape);document.removeEventListener('pointerdown',outside);};
  }, [menuOpen]);

  useEffect(() => { setMenuOpen(false); }, [pathname]);

  function closeMenu() {
    setMenuOpen(false);
  }

  return (
    <header ref={header} className="site-header">
      <div className="nav-container">
        <Link className="nav-brand" href="/" aria-label="Siddhi home" onClick={closeMenu}>
          <Image
            className="nav-brand-logo"
            src="/images/reussir-trust-official.png"
            alt="Réussir Trust logo"
            width={44}
            height={44}
            priority
          />
          <span className="nav-brand-copy">
            <span className="nav-brand-title">Siddhi</span>
            <small>by Réussir Trust</small>
          </span>
        </Link>

        <nav ref={nav} className="nav-links" aria-label="Primary navigation">
          <span ref={marker} className="nav-current-indicator" aria-hidden="true"/>
          {navigationLinks.map((item) => (
            <Link key={item.href} href={item.href} aria-current={pathname === item.href ? "page" : undefined}>
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="nav-actions">
          <Button href={SIDDHI_PLATFORM_URL} variant="nav">
            Sign in
          </Button>
          <button
            ref={toggle}
            className="mobile-menu-button"
            type="button"
            aria-label={menuOpen ? "Close navigation menu" : "Open navigation menu"}
            aria-expanded={menuOpen}
            aria-controls="mobile-navigation"
            onClick={() => setMenuOpen((open) => !open)}
          >
            <span className="menu-glyph" aria-hidden="true"><i/><i/></span><span className="sr-only">{menuOpen ? "Close" : "Menu"}</span>
          </button>
        </div>
      </div>

      <nav
        className="mobile-nav"
        id="mobile-navigation"
        aria-label="Mobile navigation"
        data-open={menuOpen}
        inert={!menuOpen}
      >
        <div className="mobile-nav-inner">{navigationLinks.map((item) => (
          <Link key={item.href} href={item.href} onClick={closeMenu} aria-current={pathname === item.href ? "page" : undefined}>
            {item.label}
          </Link>
        ))}</div>
      </nav>
    </header>
  );
}
