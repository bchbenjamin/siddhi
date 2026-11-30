import type { Metadata } from "next";
import Image from "next/image";
import { ArrowUpRight, Github, Linkedin } from "lucide-react";
import { EyebrowLabel } from "../../src/marketing/components/EyebrowLabel";
import { LandingLayout } from "../../src/marketing/LandingLayout";

export const metadata: Metadata = {
  title: "About the Team | Siddhi",
  description:
    "The Atria Institute of Technology community, mentors and student developers behind Siddhi.",
};

const developers = [
  {
    number: "01",
    name: "Aman Faizan",
    image: null,
    initials: "AF",
    bio: "Learning full-stack development, with a focus on building clean and functional web experiences.",
    linkedin: "https://www.linkedin.com/in/aman-faizan-7b46631b4/",
    github: "https://github.com/Amanfaizz",
    githubLabel: "Amanfaizz",
  },
  {
    number: "02",
    name: "BCH Benjamin",
    image: null,
    initials: "BB",
    bio: "Computer Engineering student at Atria, interested in building practical software and learning through team projects.",
    linkedin: "https://www.linkedin.com/in/bchbenjamin/",
    github: "https://github.com/bchbenjamin",
    githubLabel: "bchbenjamin",
  },
  {
    number: "03",
    name: "C Yogeetha",
    image: null,
    initials: "CY",
    bio: "Python developer and web builder, interested in creating useful and meaningful digital experiences.",
    linkedin: "https://www.linkedin.com/in/c-yogeetha/",
    github: "https://github.com/c-yogeetha",
    githubLabel: "c-yogeetha",
  },
  {
    number: "04",
    name: "Neha Khan",
    image: null,
    initials: "NK",
    bio: "Involved in research and resource work through CIA Labs, as well as curation and photo-video work with the Atria Podcast Club.",
    linkedin: "https://www.linkedin.com/in/neha-khan04/",
    github: null,
    githubLabel: null,
  },
];

function ProfileLinks({
  linkedin,
  github,
}: {
  linkedin: string;
  github: string | null;
}) {
  return (
    <div className="developer-card__links">
      <a href={linkedin} target="_blank" rel="noopener noreferrer" aria-label="Open LinkedIn profile">
        <Linkedin size={16} aria-hidden="true" />
        <span>LinkedIn</span>
        <ArrowUpRight size={14} aria-hidden="true" />
      </a>
      {github ? (
        <a href={github} target="_blank" rel="noopener noreferrer" aria-label="Open GitHub profile">
          <Github size={16} aria-hidden="true" />
          <span>GitHub</span>
          <ArrowUpRight size={14} aria-hidden="true" />
        </a>
      ) : (
        <span className="developer-card__link-pending">
          <Github size={16} aria-hidden="true" />
          <span>GitHub link pending</span>
        </span>
      )}
    </div>
  );
}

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

      <section className="section section--light about-developers">
        <div className="page-container">
          <div className="about-section-heading about-section-heading--dark">
            <EyebrowLabel>THE DEVELOPERS</EyebrowLabel>
            <h2>The people who built Siddhi.</h2>
            <p>
              Hover over a profile to see a little more about each developer
              and find their professional profiles.
            </p>
          </div>

          <div className="developer-grid">
            {developers.map((developer) => (
              <article className="developer-card" key={developer.number}>
                <div className="developer-card__base">
                  <div className="developer-card__topline">
                    <span>{developer.number} / 04</span>
                    <ArrowUpRight size={18} aria-hidden="true" />
                  </div>
                  <div>
                    <p className="developer-card__role">SIDDHI · DEVELOPER</p>
                    <h3>{developer.name}</h3>
                  </div>
                  <span className="developer-card__hint">HOVER TO MEET THE DEVELOPER</span>
                </div>

                <div className="developer-card__reveal">
                  <div className="developer-card__portrait">
                    {developer.image ? (
                      <Image
                        src={developer.image}
                        alt={developer.name}
                        width={144}
                        height={144}
                        className="developer-card__photo"
                      />
                    ) : (
                      <span className="developer-card__initials" aria-label="Profile photo pending">
                        {developer.initials}
                      </span>
                    )}
                  </div>
                  <div className="developer-card__details">
                    <p className="developer-card__role">THE TEAM</p>
                    <h3>{developer.name}</h3>
                    <p className="developer-card__bio">{developer.bio}</p>
                    <ProfileLinks linkedin={developer.linkedin} github={developer.github} />
                  </div>
                </div>
              </article>
            ))}
          </div>

          <p className="developer-note">
            Portrait placeholders are shown until each developer supplies a preferred headshot. The public GitHub avatars were not suitable as personal photos; Neha&apos;s GitHub profile has not been confirmed.
          </p>
        </div>
      </section>
    </LandingLayout>
  );
}
