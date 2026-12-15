"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ArrowRight, ArrowUpRight, Code2, Layers3, Palette } from "lucide-react";
import styles from "./Hero.module.css";

const capabilities = [
  { Icon: Layers3, label: "Strategy", angle: -30 },
  { Icon: Palette, label: "Design", angle: 0 },
  { Icon: Code2, label: "Engineering", angle: 30 },
];

export default function Hero({ projects = [] }) {
  const clients = projects.filter((project) => project.slug && project.client).slice(0, 3);
  const [activeLayer, setActiveLayer] = useState(2);
  const [wires, setWires] = useState([]);
  const gridRef = useRef(null);
  const wordRef = useRef(null);
  const sceneRef = useRef(null);

  useEffect(() => {
    const grid = gridRef.current;
    let frame = 0;
    let until = 0;
    let disposed = false;
    const measure = () => {
      const bounds = grid.getBoundingClientRect();
      const word = wordRef.current.getBoundingClientRect();
      const scene = sceneRef.current.getBoundingClientRect();
      const end = { x: word.right - bounds.left + 8, y: word.top - bounds.top + word.height * .72 };
      const ports = [...grid.querySelectorAll('[data-layer-port]')];
      setWires(ports.map((port, index) => {
        const point = port.getBoundingClientRect();
        const x = point.left + point.width / 2 - bounds.left;
        const y = point.top + point.height / 2 - bounds.top;
        const bus = Math.max(end.x + 12, Math.min(x - 12, scene.left - bounds.left + (index - 1) * (bounds.width < 600 ? 4 : 9)));
        const radius = Math.min(14, Math.abs(y - end.y) / 2, Math.max(2, (x - bus) / 2));
        const direction = y > end.y ? 1 : -1;
        return { x, y, end, path: 'M '+x+' '+y+' H '+(bus+radius)+' Q '+bus+' '+y+' '+bus+' '+(y-direction*radius)+' V '+(end.y+direction*radius)+' Q '+bus+' '+end.y+' '+(bus-radius)+' '+end.y+' H '+end.x };
      }));
      if (performance.now() < until) frame = requestAnimationFrame(measure);
    };
    const refresh = () => {
      cancelAnimationFrame(frame);
      until = performance.now() + 600;
      frame = requestAnimationFrame(measure);
    };
    const observer = new ResizeObserver(refresh);
    observer.observe(grid);
    observer.observe(wordRef.current);
    refresh();
    document.fonts.ready.then(() => { if (!disposed) refresh(); });
    return () => { disposed = true; observer.disconnect(); cancelAnimationFrame(frame); };
  }, [activeLayer]);

  return (
    <section className={styles.hero} aria-labelledby="hero-title">
      <div className={styles.layout}>
        <div className={styles.topline}>
          <p className={styles.kicker}><span aria-hidden="true" /> Your digital product partner</p>
          <span className={styles.origin}>Kathmandu, Nepal / Built for everywhere</span>
        </div>
        <div ref={gridRef} className={styles.mainGrid}>
          <svg className={styles.connections} aria-hidden="true">
            {wires.map((wire, index) => <g key={index} data-active={activeLayer === index}><path className={styles.wireBase} d={wire.path} /><path key={`${index}-${activeLayer}`} className={styles.wirePulse} d={wire.path} pathLength="100" /><circle cx={wire.x} cy={wire.y} r="2.5" /></g>)}
            {wires[0] && <circle className={styles.connectionEnd} cx={wires[0].end.x} cy={wires[0].end.y} r="3" />}
          </svg>
          <div className={styles.intro}>
            <h1 id="hero-title" className={styles.title} aria-label="Built to evolve.">
              <span className={styles.titleLead} aria-hidden="true">Built to</span>
              <span ref={wordRef} className={styles.word} aria-hidden="true"><span>ev</span><span className={styles.wordSwitch}><i /></span><span>lve<span className={styles.wordPeriod}>.</span></span></span>
            </h1>
            <p className={styles.description}>We turn your next big idea into websites, apps, and software your business can build on.</p>
            <div className={styles.actions}>
              <Link href="/contact" className={styles.primary}>Start a project <ArrowUpRight size={18} aria-hidden="true" /></Link>
              <Link href="/portfolio" className={styles.secondary}>Explore our work <ArrowRight size={17} aria-hidden="true" /></Link>
            </div>
            <ul className={styles.capabilities} aria-label="Our approach">{capabilities.map(({ label }) => <li key={label}>{label}</li>)}</ul>
          </div>
          <div ref={sceneRef} className={styles.orbitScene} data-layer={activeLayer}>
            <div className={styles.orbitArtwork} aria-hidden="true">
              <div className={styles.orbitTrack} /><div className={styles.orbitFineLine} />
              {capabilities.map(({ label, angle }, index) => (
                <div key={label} className={styles.orbitItem} style={{ "--start-angle": `${angle}deg`, "--counter-angle": `${-angle}deg`, "--orbit-delay": `${index * -6}s` }}>
                  <span className={styles.orbitSignal} />
                </div>
              ))}
            </div>
            <div className={styles.layerStack} role="group" aria-label="Explore how we build">
              {capabilities.map(({ Icon, label }, index) => <button key={label} type="button" className={styles.layerCard} style={{ '--layer-index': index }} data-active={activeLayer === index} aria-pressed={activeLayer === index} aria-controls="hero-layer-detail" onPointerEnter={event => { if (event.pointerType === 'mouse') setActiveLayer(index); }} onFocus={() => setActiveLayer(index)} onClick={() => setActiveLayer(index)}>
                <span className={styles.layerNumber}>0{index + 1}</span>
                <Icon className={styles.layerIcon} strokeWidth={1.4} aria-hidden="true" />
                <span className={styles.layerLabel}>{label}</span>
                <span className={styles.layerPort} data-layer-port aria-hidden="true" />
              </button>)}
            </div>
            <div id="hero-layer-detail" className={styles.layerDetail} aria-live="polite"><span>0{activeLayer + 1} / {capabilities[activeLayer].label}</span><p>{['Your next big idea', 'Websites, apps, and software', 'From idea to launch'][activeLayer]}</p></div>

          </div>
        </div>
      </div>
      <div className={styles.serviceRail} aria-label={clients.length ? "Recent project clients" : "Our expertise"}>
        <span>{clients.length ? "Built with CodeVerse" : "Strategy to launch"}</span>
        <ul>{clients.length ? clients.map((project) => <li key={project.slug}><Link href={`/portfolio/${project.slug}`}>{project.client}</Link></li>) : <><li>Websites</li><li>Web applications</li><li>Business systems</li></>}</ul>
        <Link href={clients.length ? "/portfolio" : "/services"}>{clients.length ? "View all work" : "Explore our expertise"}</Link>
      </div>
    </section>
  );
}
