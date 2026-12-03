"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import AnimatedGrid from "@/components/ui/AnimatedGrid";
import { ScrambleTextPlugin } from "gsap/ScrambleTextPlugin";

const PageHeader = ({ badge, title, titleHighlight, description }) => {
  const root = useRef(null);
  useEffect(() => {
    gsap.registerPlugin(ScrambleTextPlugin);
    const media = gsap.matchMedia();
    media.add("(prefers-reduced-motion: no-preference)", () => {
      gsap.fromTo(".container-custom > *", { autoAlpha: 0, y: 28 }, { autoAlpha: 1, y: 0, stagger: .1, duration: .82, ease: "power3.out", delay: .06 });
      const label = root.current.querySelector(".studio-eyebrow");
      if (label) gsap.to(label, { duration: .72, scrambleText: { text: label.textContent, chars: "upperCase", revealDelay: .06, speed: .45 }, ease: "none", delay: .12 });
    }, root);
    return () => media.revert();
  }, [badge, title, titleHighlight, description]);
  return (
  <section ref={root} className="studio-page-header">
    <AnimatedGrid />
    <div className="container-custom">
      {badge && <p className="studio-eyebrow">{badge}</p>}
      <h1>{title}{titleHighlight && <span>{titleHighlight}</span>}</h1>
      {description && <p className="studio-page-header__description">{description}</p>}
    </div>
  </section>
  );
};

export default PageHeader;
