import type { Metadata } from "next";
import Image from "next/image";
import { ArrowUpRight } from "lucide-react";
import { DeveloperProfiles } from "./DeveloperProfiles";
import { EyebrowLabel } from "../../src/marketing/components/EyebrowLabel";
import { LandingLayout } from "../../src/marketing/LandingLayout";

export const metadata: Metadata = {
  title: "About the Team | Siddhi",
  description:
    "The Atria Institute of Technology community, mentors and student developers behind Siddhi.",
};

export default function AboutPage() {
  return (
    <LandingLayout>
      <section className="about-hero section--dark">
        <div className="page-container about-hero__inner">
          <EyebrowLabel>THE PEOPLE BEHIND SIDDHI</EyebrowLabel>
          <h1>Built with purpose. Shaped by people.</h1>
          <p>
            Siddhi is a student-built platform created to make the work around
            individual learning plans more connected. This page recognises the
            institution, mentors and developers who helped bring it together.
          </p>
          <span className="about-hero__index" aria-hidden="true">S / 03</span>
        </div>
      </section>

      <section className="section section--light about-institute">
        <div className="page-container about-institute__layout">
          <div className="about-institute__logo-panel">
            <Image
              src="/images/atria-institute-logo.png"
              alt="Atria Institute of Technology"
              width={835}
              height={214}
              priority
              className="about-institute__logo"
            />
            <span>AN AUTONOMOUS INSTITUTION · BENGALURU</span>
          </div>
          <div className="about-institute__copy">
            <EyebrowLabel>OUR INSTITUTION</EyebrowLabel>
            <h2>Atria Institute of Technology</h2>
            <p>
              Established in 2000, Atria Institute of Technology (AIT) is an
              autonomous institution in Bengaluru affiliated with Visvesvaraya
              Technological University (VTU). The institute describes its
              approach around experiential learning, research collaboration,
              innovation and the holistic development of students.
            </p>
            <p>
              Atria reports NAAC A++ accreditation and NBA accreditation for
              four undergraduate and one postgraduate programme.
            </p>
            <a
              className="about-institute__visit"
              href="https://atria.edu.in/about-us/"
              target="_blank"
              rel="noopener noreferrer"
            >
              Explore Atria Institute of Technology
              <ArrowUpRight size={16} aria-hidden="true" />
            </a>
          </div>
        </div>
      </section>

      <section className="section section--dark about-gratitude">
        <div className="page-container">
          <div className="about-section-heading">
            <EyebrowLabel>WITH GRATITUDE</EyebrowLabel>
            <h2>Thank you for your guidance and support.</h2>
            <p>
              We are grateful to the faculty leaders who supported and
              encouraged this project.
            </p>
          </div>

          <div className="gratitude-grid">
            <article className="gratitude-card">
              <span className="gratitude-card__eyebrow">HEAD OF DEPARTMENT · CSE</span>
              <h3>Dr. Devi Kannan</h3>
              <p>Professor &amp; Head, Department of Computer Science and Engineering</p>
              <a
                href="https://www.linkedin.com/in/devi-kannan-02699133/"
                target="_blank"
                rel="noopener noreferrer"
              >
                LinkedIn <ArrowUpRight size={15} aria-hidden="true" />
              </a>
            </article>
            <article className="gratitude-card">
              <span className="gratitude-card__eyebrow">INTERNAL QUALITY ASSURANCE CELL</span>
              <h3>Dr. Vasanthi Satyananda</h3>
              <p>Dean, Internal Quality Assurance Cell (IQAC)</p>
              <a
                href="https://www.linkedin.com/in/dr-vasanthi-satyananda-212aab141/"
                target="_blank"
                rel="noopener noreferrer"
              >
                LinkedIn <ArrowUpRight size={15} aria-hidden="true" />
              </a>
            </article>
          </div>
        </div>
      </section>

      <section id="developers" className="section section--light about-developers">
        <div className="page-container">
          <div className="about-section-heading about-section-heading--dark">
            <EyebrowLabel>THE DEVELOPERS</EyebrowLabel>
            <h2>The people who built Siddhi.</h2>
            <p>Choose a name to meet the developer and open their professional profiles.</p>
          </div>

          <DeveloperProfiles />
        </div>
      </section>
    </LandingLayout>
  );
}
