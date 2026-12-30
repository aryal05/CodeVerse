"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ArrowRight, ArrowUpRight, Code2, Globe2, Layers3, LayoutDashboard, Palette, ShoppingBag, Store } from "lucide-react";
import styles from "./Hero.module.css";

const projectTypes = [
  { Icon: Globe2, label: "Website", message: "Your website represents your business. We design it to show what sets you apart.", word: "evolve", prefix: "ev", suffix: "lve", detail: "A home for your next big idea", preview: "website" },
  { Icon: Store, label: "POS", message: "From the first order to the receipt, we make checkout feel like your brand.", word: "grow", prefix: "gr", suffix: "w", detail: "Every sale. Everything in sync.", preview: "pos" },
  { Icon: LayoutDashboard, label: "Management", message: "We build software around the way your team serves your customers.", word: "organize", prefix: "", suffix: "rganize", detail: "Your business, working together", preview: "management" },
];

const approach = [
  { Icon: Layers3, label: "Strategy", angle: 32 },
  { Icon: Palette, label: "Design", angle: 0 },
  { Icon: Code2, label: "Engineering", angle: -32 },
];

// The shield tip anchors the pendulum. Mirror the bonds around the CV mark.
function BrandMolecule() {
  return (
    <svg className={styles.molecule} viewBox="-600 -180 1200 360" aria-hidden="true" focusable="false">
      <defs>
        <radialGradient id="cv-pearl" cx="31%" cy="23%" r="80%">
          <stop stopColor="#fff" /><stop offset=".32" stopColor="#a4ccff" />
          <stop offset=".76" stopColor="#5378f8" /><stop offset="1" stopColor="#3730ad" />
        </radialGradient>
        <radialGradient id="cv-aura">
          <stop stopColor="#94baff" stopOpacity=".44" /><stop offset="1" stopColor="#ecf3ff" stopOpacity="0" />
        </radialGradient>
      </defs>
      <ellipse cx="0" cy="-37" rx="200" ry="90" fill="url(#cv-aura)" />
      <g className={styles.branches}>
        {[-1, 1].map(side => (
          <g key={side} transform={`scale(${side} 1)`}>
            <g className={styles.bonds}>
              <path d="M31 -55L62 -73H96L114 -42L96 -11H62L31 -29M62 -73L44 -43 62 -11M96 -11L122 4 154 7" />
              <path d="M32 -42H114L154 7H214L245 -46H307L338 7L307 60H245L214 7" />
              <path d="M230 7L253 -33M321 7L299 46M253 46H292" />
              <path d="M338 7H400L431 -46H493L524 7H584M400 7L431 60M431 -46L412 -79" />
              <path d="M154 7L124 59M164 12L134 64M307 -46L326 -79" />
            </g>
            <path className={styles.signal} pathLength="100" d="M32 -42H114L154 7H214L245 -46H307L338 7H400L431 -46H493L524 7H584" />
            {[[62,-73,3],[96,-11,4],[114,-42,5],[154,7,7],[129,61,5],[214,7,5],[307,-46,6],[338,7,5],[400,7,7],[431,60,4],[493,-46,5],[524,7,4]].map(([x,y,r]) =>
              <circle key={x} className={styles.atom} cx={x} cy={y} r={r * 1.22} style={{animationDelay: -x / 80 + "s"}} />
            )}
          </g>
        ))}
      </g>
      <g className={styles.values}>
        {[
          ["Trust", "M-17 0L-5 12 18 -12"],
          ["Clarity", "M-22 0Q0 -29 22 0Q0 29 -22 0ZM7 0A7 7 0 1 1 -7 0A7 7 0 1 1 7 0"],
          ["Care", "M0 17L-17 0C-30 -16 -8 -24 0 -12C8 -24 30 -16 17 0Z"],
        ].map(([word, symbol], index) => (
          <g key={word} className={styles.value} style={{ animationDelay: index * 4.2 + "s" }}>
            <text x="-276" y="15" textAnchor="middle">{word}</text>
            <path transform="translate(276 7)" d={symbol} />
          </g>
        ))}
      </g>
      <g transform="translate(0 -39)">
        {[-24, 24].map(angle => (
          <g key={angle} transform={`rotate(${angle})`}>
            <ellipse className={styles.shell} rx="88" ry="22" />
            <g transform="scale(1 .25)">
              <g className={styles.electron} style={{animationDirection: angle > 0 ? "reverse" : "normal"}}>
                <g transform="translate(88 0)">
                  <g className={styles.electron} style={{animationDirection: angle > 0 ? "normal" : "reverse"}}>
                    <circle r="6" fill="url(#cv-pearl)" transform="scale(1 4)" />
                  </g>
                </g>
              </g>
            </g>
          </g>
        ))}
      </g>
      <path className={styles.nucleus} d="M0 -74Q16 -63 34 -60V-40Q34 -16 0 0Q-34 -16 -34 -40V-60Q-16 -63 0 -74Z" />
      <path className={styles.rim} d="M0 -68Q15 -59 29 -56V-40Q29 -19 0 -6Q-29 -19 -29 -40V-56Q-15 -59 0 -68Z" />
      <image href="/cv-mark.svg" x="-23" y="-55" width="46" height="27" />
    </svg>
  );
}

function ProjectPreview({ type }) {
  return (
    <span className={styles.projectPreview} data-preview={type} aria-hidden="true">
      <span className={styles.previewBar}><i /><i /><i /><span /></span>
      {type === "website" ? (
        <span className={styles.websitePreview}><span><b /><i /><i /><em /></span><span className={styles.websiteArt}><Globe2 strokeWidth={1} /></span></span>
      ) : type === "pos" ? (
        <span className={styles.posPreview}><span className={styles.products}>{[0, 1, 2, 3].map(item => <span key={item}><ShoppingBag /><i /></span>)}</span><span className={styles.receipt}><i /><i /><i /><b /><em /></span></span>
      ) : (
        <span className={styles.managementPreview}><span className={styles.previewSidebar}><i /><i /><i /></span><span className={styles.dashboard}><span><i /><i /><i /></span><span className={styles.chart}>{[36, 58, 44, 72, 60, 90].map((height, index) => <i key={index} style={{ height: `${height}%` }} />)}</span></span></span>
      )}
    </span>
  );
}

export default function Hero({ projects = [] }) {
  const names = projects
    .filter(project => project.slug && project.client?.trim())
    .map(project => project.client.trim())
    .filter(name => !/^plat(?:in|im)um holidays\b/i.test(name))
    .map(name => /^fitnation\b/i.test(name) ? "Forge Athletics" : name);
  const clients = [...new Set(names)];
  const marqueeItems = clients.length ? clients : ['Websites', 'Web applications', 'POS systems', 'Business management', 'Digital experiences'];
  const [activeLayer, setActiveLayer] = useState(0);
  const [inView, setInView] = useState(true);
  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting));
    observer.observe(gridRef.current);
    return () => observer.disconnect();
  }, []);
  const [wordSizes, setWordSizes] = useState([]);
  const gridRef = useRef(null);
  const wordMeasureRef = useRef(null);
  const activeProject = projectTypes[activeLayer];
  const nextProject = () => setActiveLayer(current => (current + 1) % projectTypes.length);
  const selectProject = index => setActiveLayer(index);

  // Measure the actual typeface so the same switch lands exactly in each "o" slot.
  useEffect(() => {
    const container = wordMeasureRef.current;
    if (!container) return;
    let disposed = false;
    const measure = () => {
      // Font loading and resize callbacks can arrive after React detaches refs.
      if (disposed || !container.isConnected) return;
      const sizes = [...container.children].map(row => ({
        width: row.getBoundingClientRect().width,
        prefix: row.firstElementChild?.getBoundingClientRect().width ?? 0,
      }));
      setWordSizes(previous => previous.length === sizes.length && previous.every((size, index) => size.width === sizes[index].width && size.prefix === sizes[index].prefix) ? previous : sizes);
    };
    const observer = new ResizeObserver(measure);
    [...container.children].forEach(row => observer.observe(row));
    measure();
    document.fonts.ready.then(measure);
    return () => { disposed = true; observer.disconnect(); };
  }, []);


  return (
    <section className={styles.hero} data-paused={!inView} aria-labelledby="hero-title">
      <div className={styles.layout}>
        <div className={styles.topline}>
          <p className={styles.kicker}><span aria-hidden="true" /> Your digital product partner</p>
          <span className={styles.origin}>Kathmandu, Nepal / Built for everywhere</span>
        </div>
        <div ref={gridRef} className={styles.mainGrid}>
          <div className={styles.intro}>
            <h1 id="hero-title" className={styles.title} aria-label={`Built to ${activeProject.word}.`}>
              <span className={styles.titleLead} aria-hidden="true">Built to</span>
              <button
                type="button"
                className={styles.word}
                style={{ '--switch-step': activeLayer, '--prefix-width': wordSizes[activeLayer] ? `${wordSizes[activeLayer].prefix}px` : undefined, width: wordSizes[activeLayer]?.width }}
                aria-label={`Built to ${activeProject.word}. Showing ${activeProject.label}. Click for ${projectTypes[(activeLayer + 1) % projectTypes.length].label}.`}
                aria-controls="hero-layer-detail"
                onClick={nextProject}
                onKeyDown={event => {
                  if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) return;
                  event.preventDefault();
                  setActiveLayer(current => event.key === 'Home' ? 0 : event.key === 'End' ? projectTypes.length - 1 : (current + (event.key === 'ArrowRight' ? 1 : projectTypes.length - 1)) % projectTypes.length);
                }}
              >
                <span className={styles.wordPrefix} aria-hidden="true"><span key={activeProject.word} className={styles.wordLetters}>{activeProject.prefix}</span></span>
                <span className={styles.wordSwitch} aria-hidden="true"><i /></span>
                <span className={styles.wordSuffix} aria-hidden="true"><span key={activeProject.word} className={styles.wordLetters}>{activeProject.suffix}<span className={styles.wordPeriod}>.</span></span></span>
              </button>
              <span ref={wordMeasureRef} className={styles.wordMeasurements} aria-hidden="true">
                {projectTypes.map(project => <span key={project.word} className={styles.wordMeasure}><span>{project.prefix}</span><span className={styles.wordSwitch} /><span className={styles.wordSuffix}>{project.suffix}<span className={styles.wordPeriod}>.</span></span></span>)}
              </span>
            </h1>
            <div className={styles.description}>
              <span className={styles.storyLabel}>0{activeLayer + 1} / {activeProject.label}</span>
              <div className={styles.messages}>
                {projectTypes.map(({message, label}, index) => (
                  <p key={label} aria-hidden={index !== activeLayer}>{message}</p>
                ))}
              </div>
            </div>
            <div className={styles.actions}>
              <Link href="/quote" className={styles.primary}>Get my quote <ArrowUpRight size={18} aria-hidden="true" /></Link>
              <Link prefetch={false} href="/portfolio" className={styles.secondary}>Explore our work <ArrowRight size={17} aria-hidden="true" /></Link>
            </div>
            <ul className={styles.capabilities} aria-label="Our approach">{approach.map(({ label }) => <li key={label}>{label}</li>)}</ul>
          </div>
          <div className={styles.orbitScene} data-layer={activeLayer}>
            <div className={styles.orbitArtwork} aria-hidden="true">
              <div className={styles.orbitTrack} aria-hidden="true" /><div className={styles.orbitFineLine} aria-hidden="true" />
              {approach.map(({ Icon, label, angle }, index) => (
                <div key={label} className={styles.orbitItem} style={{ "--start-angle": `${angle}deg`, "--counter-angle": `${-angle}deg`, "--orbit-delay": `${-3 - index * 6}s` }}>
                  <span className={styles.orbitIcon} title={label}><Icon strokeWidth={1.5} /></span>
                </div>
              ))}
            </div>
            <BrandMolecule />
            <div className={styles.layerStack} role="group" aria-label="Explore project previews"
              data-resting={!inView}
              onAnimationIteration={event => { if (event.target === event.currentTarget) nextProject(); }}>
              <svg className={styles.cords} viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
                <path d="M3 100 50 0 97 100" fill="none" stroke="currentColor" vectorEffect="non-scaling-stroke" />
              </svg>
              <span className={styles.hinge} aria-hidden="true" />
              {projectTypes.map(({ Icon, label, preview }, index) => <button key={label} type="button" className={styles.layerCard} style={{ '--stack-position': (index - activeLayer + projectTypes.length) % projectTypes.length }} data-active={activeLayer === index} aria-label={`Show ${label} preview`} aria-pressed={activeLayer === index} aria-controls="hero-layer-detail" onFocus={() => selectProject(index)} onClick={() => selectProject(index)}>
                <span className={styles.layerNumber}>0{index + 1}</span>
                <Icon className={styles.layerIcon} strokeWidth={1.4} aria-hidden="true" />
                <span className={styles.layerLabel}>{label}</span>
                <ProjectPreview type={preview} />
              </button>)}
            </div>
            <div id="hero-layer-detail" className={styles.layerDetail} aria-live="off"><span>0{activeLayer + 1} / {projectTypes[activeLayer].label}</span><p>{projectTypes[activeLayer].detail}</p></div>

          </div>
        </div>
      </div>
      <div className={styles.serviceRail} role="region" aria-label={clients.length ? "Built with CodeVerse: project clients" : "CodeVerse expertise"}>
        <div className={styles.railHeading}>
          <span>{clients.length ? "Built with CodeVerse" : "From idea to impact"}</span>
        </div>
        <div id="hero-client-marquee" className={styles.marqueeViewport} tabIndex={0}>
          <div className={styles.marqueeTrack} style={{ '--marquee-duration': `${Math.max(24, marqueeItems.join('').length * .28)}s` }}>
            {[0, 1].map(copy => <ul key={copy} className={styles.marqueeGroup} aria-hidden={copy === 1 ? true : undefined}>
              {marqueeItems.map(name => <li key={name}><span className={styles.marqueeSpark} aria-hidden="true">✦</span><span>{name}</span></li>)}
            </ul>)}
          </div>
        </div>
        <Link className={styles.railLink} href={clients.length ? "/portfolio" : "/services"}>{clients.length ? "View all work" : "Explore services"}<ArrowUpRight size={14} aria-hidden="true" /></Link>
      </div>
    </section>
  );
}
