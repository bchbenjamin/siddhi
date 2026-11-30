"use client";

import Image from "next/image";
import { useState } from "react";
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
    headline: "Infosys Springboard | Computer Engineering, Atria Institute of Technology",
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

  return (
    <div className="developer-grid">
      {developers.map((developer) => {
        const isOpen = active === developer.number;
        return (
          <div className={`developer-profile ${isOpen ? "is-open" : ""}`} key={developer.number}>
            <button
              type="button"
              className="developer-name-chip"
              aria-expanded={isOpen}
              aria-controls={`developer-popout-${developer.number}`}
              onClick={() => setActive(isOpen ? null : developer.number)}
            >
              {developer.name}
            </button>
            {isOpen && (
              <section
                className="developer-popout"
                id={`developer-popout-${developer.number}`}
                aria-label={`${developer.name} profile`}
              >
                <button
                  type="button"
                  className="developer-popout__close"
                  aria-label="Close profile"
                  onClick={() => setActive(null)}
                >
                  <X size={17} />
                </button>
                <div className="developer-popout__portrait">
                  <Image src={developer.image} alt={developer.name} width={176} height={220} />
                </div>
                <div className="developer-popout__content">
                  <span className="developer-popout__eyebrow">SIDDHI DEVELOPMENT TEAM · {developer.number}</span>
                  <h3>{developer.name}</h3>
                  <p className="developer-popout__headline">{developer.headline}</p>
                  <p className="developer-popout__bio">{developer.bio}</p>
                  <div className="developer-popout__links">
                    <a href={developer.linkedin} target="_blank" rel="noopener noreferrer">
                      <Linkedin size={15} /> LinkedIn <ArrowUpRight size={13} />
                    </a>
                    <a href={developer.github} target="_blank" rel="noopener noreferrer">
                      <Github size={15} /> GitHub <ArrowUpRight size={13} />
                    </a>
                  </div>
                </div>
              </section>
            )}
          </div>
        );
      })}
    </div>
  );
}
