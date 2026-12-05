import Image from "next/image";
import Link from "next/link";

export function Footer() {
  return (
    <footer className="site-footer">
      <div className="page-container footer-inner">
        <div className="footer-brand">
          <div className="footer-trust-logo-wrap">
            <Image
              src="/images/reussir-trust-official.png"
              alt="Réussir Trust — Changing Lives"
              width={104}
              height={104}
              className="footer-trust-logo"
            />
          </div>
          <div>
            <p className="footer-wordmark">Siddhi</p>
            <p className="footer-copy">
              An Individualized Education Program tracking platform, created with Réussir Trust.
            </p>
          </div>
        </div>
        <nav className="footer-links" aria-label="Footer navigation">
          <Link href="/">Home</Link>
          <Link href="/ngo">Réussir Trust</Link>
          <Link href="/about">About Us</Link>
        </nav>
      </div>
    </footer>
  );
}
