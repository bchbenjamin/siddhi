import type { ReactNode } from 'react';
import { NavBar } from './components/NavBar';
import { Footer } from './components/Footer';
import { LandingMotion } from './components/LandingMotion';

export function LandingLayout({ children }: { children: ReactNode }) {
  return (
    <div className="landing-site">
      <a className="skip-link" href="#main-content">Skip to content</a>
      <NavBar />
      <main id="main-content"><LandingMotion />{children}</main>
      <Footer />
    </div>
  );
}
