"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import AnimatedGrid from "@/components/ui/AnimatedGrid";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ScrambleTextPlugin } from "gsap/ScrambleTextPlugin";
import Link from "next/link";
import { Asterisk, Check, Code2, Layers3, Palette } from "lucide-react";
import styles from "./Hero.module.css";
import OptimizedImage from "@/components/ui/OptimizedImage";

const capabilities = ["Web development", "Mobile apps", "UI/UX design", "Brand identity"];

export default function Hero({ project }) {
  const root = useRef(null);
  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger, ScrambleTextPlugin);
    const media = gsap.matchMedia();
    media.add("(prefers-reduced-motion: no-preference)", () => {
      const element = root.current;
      const label = element.querySelector(".studio-eyebrow");
      gsap.timeline({ defaults: { ease: "power3.out" } })
        .from(label, { opacity: 0, y: 18, duration: .6 })
        .from(".studio-hero__copy > :not(.studio-eyebrow)", { opacity: 0, y: 24, stagger: .12, duration: .65 }, "-=.25")
        .from(".studio-feature", { opacity: 0, x: 55, scale: .96, duration: 1 }, "-=.8");
      gsap.to(label, { duration: .82, scrambleText: { text: label.textContent, chars: "upperCase", revealDelay: .08, speed: .45 }, ease: "none", delay: .12 });
      if (window.matchMedia("(min-width: 768px)").matches) {
        gsap.timeline({ scrollTrigger: { trigger: element, start: "top top", end: "bottom 35%", scrub: true, invalidateOnRefresh: true } })
          .to(".studio-hero__copy", { y: () => window.innerHeight * .2, ease: "none" }, 0)
          .to(".studio-feature", { y: () => window.innerHeight * .24, ease: "none" }, 0);
      }
      const cleanups = [];
      if (window.matchMedia("(hover: hover) and (pointer: fine)").matches) {
        element.querySelectorAll(".studio-actions .studio-button, .studio-feature__image").forEach(target => {
          const visual = target.classList.contains("studio-feature__image");
          const x = gsap.quickTo(target, visual ? "rotationY" : "x", { duration: .85, ease: "power3.out" });
          const y = gsap.quickTo(target, visual ? "rotationX" : "y", { duration: .85, ease: "power3.out" });
          const move = event => { const rect = target.getBoundingClientRect(); x(((event.clientX - rect.left) / rect.width - .5) * (visual ? 5 : 12)); y(((event.clientY - rect.top) / rect.height - .5) * (visual ? -4 : 10)); };
          const leave = () => { x(0); y(0); };
          target.addEventListener("pointermove", move);
          target.addEventListener("pointerleave", leave);
          cleanups.push(() => { target.removeEventListener("pointermove", move); target.removeEventListener("pointerleave", leave); });
        });
      }
      return () => cleanups.forEach(cleanup => cleanup());
    }, root);
    return () => media.revert();
  }, []);
  return (
    <section ref={root} className="studio-hero" aria-labelledby="studio-hero-title">
      <AnimatedGrid />
      <div className="hero-wave-field" aria-hidden="true">
        <svg viewBox="0 0 1440 760" preserveAspectRatio="none">
          <defs>
            <linearGradient id="hero-wave-fill" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0" stopColor="#38bdf8" stopOpacity="0" />
              <stop offset="0.48" stopColor="#6366f1" stopOpacity="0.13" />
              <stop offset="1" stopColor="#a855f7" stopOpacity="0" />
            </linearGradient>
            <linearGradient id="hero-wave-stroke" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0" stopColor="#38bdf8" stopOpacity="0" />
              <stop offset="0.3" stopColor="#60a5fa" stopOpacity="0.36" />
              <stop offset="0.68" stopColor="#8b5cf6" stopOpacity="0.42" />
              <stop offset="1" stopColor="#a855f7" stopOpacity="0" />
            </linearGradient>
          </defs>

          <g className="hero-wave-field__ribbon">
            <path
              d="M-160 510 C120 360 310 650 585 495 C850 346 1035 600 1600 380 L1600 760 L-160 760 Z"
              fill="url(#hero-wave-fill)"
            />
            <path
              d="M-160 510 C120 360 310 650 585 495 C850 346 1035 600 1600 380"
              fill="none"
              stroke="url(#hero-wave-stroke)"
              strokeWidth="1.4"
            />
          </g>

          <g className="hero-wave-field__contours">
            <path d="M-180 565 C130 392 330 690 615 525 C875 376 1110 626 1610 420" />
            <path d="M-180 612 C145 430 352 722 645 558 C930 400 1140 654 1610 468" />
            <path d="M-180 658 C175 470 390 752 690 590 C980 434 1205 686 1610 520" />
          </g>

          <g className="hero-wave-field__signal">
            <path d="M-120 455 C160 320 340 575 610 438 C890 298 1090 530 1540 330" />
          </g>
        </svg>
      </div>
      <div className="container-custom studio-hero__layout">
        <div className="studio-hero__copy">
          <p className="studio-eyebrow">Digital product studio &middot; Kathmandu, Nepal</p>
          <h1 id="studio-hero-title">Your next idea.<br /><span>Built for business.</span></h1>
          <p className="studio-hero__description">Websites, mobile apps, and digital brands. We bring strategy, design, and development together to help your business take its next step.</p>
          <div className="studio-actions">
            <Link href="/contact" className="studio-button studio-button--primary">Start a project</Link>
            <Link href="/portfolio" className="studio-button studio-button--secondary">Explore our work</Link>
          </div>
          <p className="studio-hero__note"><Check size={16} aria-hidden="true" /> One team, from first conversation to launch.</p>
        </div>
        {project?.image && project?.slug ? (
          <Link href={'/portfolio/' + project.slug} className="studio-feature" aria-label={'Explore ' + project.title}>
            <div className="studio-feature__bar"><span>Selected work</span><span>{project.category || "Digital product"}</span></div>
            <div className="studio-feature__image">
              <OptimizedImage src={project.image} alt={project.title + ' project preview'} fill priority sizes="(max-width: 900px) 90vw, 46vw" className="object-cover object-top" />
            </div>
            <div className="studio-feature__caption"><strong>{project.title}</strong><span>View project</span></div>
          </Link>
        ) : (
          <div className="studio-feature studio-feature--approach">
            <div className="studio-feature__bar"><span>The CodeVerse approach</span><Code2 size={18} aria-hidden="true" /></div>
            <h2>From a clear idea<br />to a considered product.</h2>
            <ul>
              {[{ Icon: Layers3, title: "Define", text: "A shared direction for your product." }, { Icon: Palette, title: "Design", text: "An experience shaped around your users." }, { Icon: Code2, title: "Develop", text: "Thoughtful engineering, ready for launch." }].map(({ Icon, title, text }) => (
                <li key={title}><Icon aria-hidden="true" /><div><strong>{title}</strong><p>{text}</p></div></li>
              ))}
            </ul>
          </div>
        )}
      </div>
      <div className={styles.marquee} aria-label="Our capabilities">
        <div className={styles.track}>
          {[0, 1].map(group => (
            <ul key={group} className={styles.group} aria-hidden={group === 1}>
              {capabilities.map(item => (
                <li key={item} className={styles.item}>
                  {item}<Asterisk size={16} aria-hidden="true" />
                </li>
              ))}
            </ul>
          ))}
        </div>
      </div>
    </section>
  );
}
