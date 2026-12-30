"use client";

import { useEffect, useRef, useState } from "react";
import { LocateFixed, Navigation } from "lucide-react";
import { OFFICE_ADDRESS, OFFICE_POINT, OFFICE_DIRECTIONS } from "@/lib/contact";
import "leaflet/dist/leaflet.css";
import styles from "./OfficeMap.module.css";

export default function OfficeMap() {
  const host = useRef(null);
  const instance = useRef(null);
  const [status, setStatus] = useState("loading");

  useEffect(() => {
    let disposed = false;
    const observer = new IntersectionObserver(async ([entry]) => {
      if (!entry.isIntersecting) return;
      observer.disconnect();
      try {
        const L = (await import("leaflet")).default;
        if (disposed) return;
        const map = L.map(host.current, { scrollWheelZoom: false, zoomControl: false, dragging: !L.Browser.mobile });
        instance.current = map;
        map.setView(OFFICE_POINT, 17);
        map.attributionControl.setPosition("topleft");
        L.control.zoom({position: "topright"}).addTo(map);
        const tiles = L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
          attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
          maxZoom: 19
        });
        tiles.on("tileload", () => setStatus("ready"));
        tiles.on("tileerror", () => setStatus(old => old === "ready" ? old : "error"));
        tiles.addTo(map);
        L.marker(OFFICE_POINT, {
          title: "CodeVerse Build on Bogati Marg",
          icon: L.divIcon({className: styles.pin, iconSize: [160,85], iconAnchor: [80,85],
            html: "<strong>Hi, we’re here!</strong><span></span>"})
        }).addTo(map).bindPopup("CodeVerse Build · " + OFFICE_ADDRESS);
      } catch {
        if (!disposed) setStatus("error");
      }
    }, {rootMargin:"400px"});
    observer.observe(host.current);
    return () => {
      disposed = true;
      observer.disconnect();
      instance.current?.remove();
      instance.current = null;
    };
  }, []);

  return (
    <section id="studio" className={styles.studio} aria-label="CodeVerse office">
      <div className={styles.info}>
        <div>
          <h2>Visit CodeVerse Build</h2>
          <p>{OFFICE_ADDRESS}</p>
        </div>
        <a href={OFFICE_DIRECTIONS} target="_blank" rel="noopener noreferrer">
          Get directions <Navigation size={17} aria-hidden="true" />
        </a>
      </div>
      <div className={styles.frame}>
        <div ref={host} className={styles.map} aria-label="Office location on Bogati Marg" />
        {status === "error" && <a className={styles.error} href={OFFICE_DIRECTIONS}>View the office on Google Maps</a>}
        <button type="button" aria-label="Recenter on CodeVerse Build" onClick={() => instance.current?.setView(OFFICE_POINT,17,{animate:false})}>
          <LocateFixed size={20} />
        </button>
      </div>
    </section>
  );
}
