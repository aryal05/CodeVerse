"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { CheckCircle2, MessageCircle } from "lucide-react";
import {
  announceWhatsAppOpen,
  WHATSAPP_CONFIRMATION,
  WHATSAPP_URL,
} from "@/lib/contact";

export default function WhatsAppFloat() {
  const [showConfirmation, setShowConfirmation] = useState(false);
  const [heroVisible, setHeroVisible] = useState(false);
  const pathname = usePathname();
  const timer = useRef(null);
  const reduceMotion = useReducedMotion();
  const [mounted, setMounted] = useState(false);

  useEffect(() => { setMounted(true); }, []);
  const allowMotion = mounted && !reduceMotion;

  useEffect(() => {
    setHeroVisible(false);
    if (pathname !== "/") return;
    let intersection;
    let pending;
    const attach = () => {
      const hero = document.querySelector('section[aria-labelledby="hero-title"]');
      if (!hero) return false;
      intersection = new IntersectionObserver(([entry]) => setHeroVisible(entry.isIntersecting));
      intersection.observe(hero);
      pending?.disconnect();
      return true;
    };
    // The database-backed homepage can stream in after the shared layout mounts.
    if (!attach()) {
      pending = new MutationObserver(attach);
      pending.observe(document.getElementById("main-content") || document.body, { childList: true, subtree: true });
    }
    return () => { intersection?.disconnect(); pending?.disconnect(); };
  }, [pathname]);

  useEffect(() => {
    const showNotice = () => {
      window.clearTimeout(timer.current);
      setShowConfirmation(true);
      timer.current = window.setTimeout(() => setShowConfirmation(false), 4200);
    };

    window.addEventListener("codeverse:whatsapp-opened", showNotice);
    return () => {
      window.removeEventListener("codeverse:whatsapp-opened", showNotice);
      window.clearTimeout(timer.current);
    };
  }, []);

  return (
    <>
      <AnimatePresence>
        {showConfirmation && (
          <motion.div
            className="whatsapp-confirmation"
            role="status"
            initial={reduceMotion ? false : { opacity: 0, y: 12, scale: .96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, scale: .98 }}
          >
            <CheckCircle2 aria-hidden="true" />
            <span><strong>Message ready</strong><small>{WHATSAPP_CONFIRMATION}</small></span>
          </motion.div>
        )}
      </AnimatePresence>
      <motion.a
        href={WHATSAPP_URL}
        target="_blank"
        rel="noopener noreferrer"
        onClick={announceWhatsAppOpen}
        className={`whatsapp-float group${heroVisible ? " whatsapp-float--hero-hidden" : ""}`}
        aria-label="Message CodeVerse Build on WhatsApp at 9828556757"
        initial={false}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={reduceMotion ? { duration: 0 } : { delay: 1, type: "spring", stiffness: 260, damping: 20 }}
        whileHover={allowMotion ? { y: -4, scale: 1.04 } : undefined}
        whileTap={allowMotion ? { scale: 0.96 } : undefined}
      >
        <span className="whatsapp-float__pulse" aria-hidden="true" />
        <span className="whatsapp-float__label">
          <strong>Chat with us</strong>
          <small>Typically replies quickly</small>
        </span>
        <span className="whatsapp-float__icon" aria-hidden="true">
          <MessageCircle />
        </span>
      </motion.a>
    </>
  );
}
