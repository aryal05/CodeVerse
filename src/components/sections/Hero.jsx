"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ArrowRight, ArrowUpRight, Code2, Globe2, Layers3, LayoutDashboard, Palette, Pause, Play, ShoppingBag, Store } from "lucide-react";
import { BASE_PRICE, money } from "@/lib/quote.mjs";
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
  const [marqueePaused, setMarqueePaused] = useState(false);
  const [activeLayer, setActiveLayer] = useState(0);
  const [paused, setPaused] = useState(false);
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
              <div className={styles.messages}>
                {projectTypes.map(({message, label}, index) => (
                  <p key={label} aria-hidden={index !== activeLayer}>{message}</p>
                ))}
              </div>
              <strong>From {money(BASE_PRICE)}</strong>
            </div>
            <div className={styles.actions}>
              <Link href="/quote" className={styles.primary}>Get my quote <ArrowUpRight size={18} aria-hidden="true" /></Link>
              <Link prefetch={false} href="/portfolio" className={styles.secondary}>Explore our work <ArrowRight size={17} aria-hidden="true" /></Link>
            </div>
            <ul className={styles.capabilities} aria-label="Our approach">{approach.map(({ label }) => <li key={label}>{label}</li>)}</ul>
          </div>
          <div className={styles.orbitScene} data-layer={activeLayer}>
            <svg className={styles.network} viewBox="0 0 600 520" aria-hidden="true">
              <path d="M12 160 118 55 224 89 356 17 490 86 586 48M24 433 112 384 262 483 379 421 540 495"/>
              {[[12,160],[118,55],[224,89],[356,17],[490,86],[586,48],[24,433],[112,384],[262,483],[379,421],[540,495]].map(([x,y],index) =>
                <circle key={x} cx={x} cy={y} r={index % 3 ? 2.5 : 4} style={{animationDelay: -index * .55 + "s"}} />
              )}
            </svg>
            <div className={styles.orbitArtwork} aria-hidden="true">
              <div className={styles.orbitTrack} aria-hidden="true" /><div className={styles.orbitFineLine} aria-hidden="true" />
              {approach.map(({ Icon, label, angle }, index) => (
                <div key={label} className={styles.orbitItem} style={{ "--start-angle": `${angle}deg`, "--counter-angle": `${-angle}deg`, "--orbit-delay": `${-3 - index * 6}s` }}>
                  <span className={styles.orbitIcon} title={label}><Icon strokeWidth={1.5} /></span>
                </div>
              ))}
            </div>
            <div className={styles.layerStack} role="group" aria-label="Explore project previews"
              data-resting={paused || !inView}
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
            <button className={styles.motionButton} type="button" aria-label={paused ? "Resume project animation" : "Pause project animation"} onClick={() => setPaused(value => !value)}>
              {paused ? <Play size={14} /> : <Pause size={14} />}
            </button>
            <div id="hero-layer-detail" className={styles.layerDetail} aria-live="off"><span>0{activeLayer + 1} / {projectTypes[activeLayer].label}</span><p>{projectTypes[activeLayer].detail}</p></div>

          </div>
        </div>
      </div>
      <div className={styles.serviceRail} role="region" aria-label={clients.length ? "Built with CodeVerse: project clients" : "CodeVerse expertise"}>
        <div className={styles.railHeading}>
          <span>{clients.length ? "Built with CodeVerse" : "From idea to impact"}</span>
          <button type="button" className={styles.marqueeToggle} onClick={() => setMarqueePaused(paused => !paused)} aria-label={marqueePaused ? 'Resume client marquee' : 'Pause client marquee'} aria-pressed={marqueePaused} aria-controls="hero-client-marquee">
            {marqueePaused ? <Play size={12} aria-hidden="true" /> : <Pause size={12} aria-hidden="true" />}
          </button>
        </div>
        <div id="hero-client-marquee" className={styles.marqueeViewport} data-paused={marqueePaused}>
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
