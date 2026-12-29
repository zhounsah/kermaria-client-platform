"use client";

import { useEffect } from "react";

// Lors d’une arrivée depuis un lien Markdown, le navigateur cherche parfois
// le fragment dans le HTML de chargement, avant l’affichage des titres.
export function QualificationAnchor() {
  useEffect(() => {
    const { hash } = window.location;
    if (!["#accreditations-veeam", "#qualifications-professionnelles", "#formations-microsoft-learn"].includes(hash)) return;
    const frame = window.requestAnimationFrame(() => {
      if (hash !== window.location.hash) return;
      const title = document.getElementById(hash.slice(1));
      if (!title || !title.getClientRects().length) return;
      const top = title.getBoundingClientRect().top;
      if (top < 0 || top >= window.innerHeight) {
        title.scrollIntoView({ block: "start", behavior: "instant" });
      }
    });
    return () => window.cancelAnimationFrame(frame);
  }, []);

  return null;
}
