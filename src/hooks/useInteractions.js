import { useEffect } from "react";

// Qué elementos reciben cada efecto (por selector, sin tocar el JSX de cada sección)
const SPOTLIGHT = ".featured, .project-card, .contact-item, .experience-card-content, .featured-panel";
const MAGNETIC = ".btn, .nav-brand, .featured-nav-btn, .footer-links a, .project-web-redirect";
const SCRAMBLE = ".nav-links a, .featured-tab, .project-tag";
const TILT = ".featured-slider-container, .project-card-img, .hero-overlay-image";

const GLYPHS = "!<>-_\\/[]{}=+*^?#01";
const MAGNET_STRENGTH = 0.3;
const TILT_DEGREES = 8;

// Las letras se mezclan como código y se recomponen de izquierda a derecha.
// Modifica el nodo de texto existente (no lo sustituye) para no interferir con React.
function scramble(el) {
    const node = el.firstChild;
    if (el.childNodes.length !== 1 || node.nodeType !== Node.TEXT_NODE || el.dataset.scrambling) return;

    const original = node.nodeValue;
    const chars = [...original];
    const duration = 420;
    const start = performance.now();
    el.dataset.scrambling = "true";

    const step = (now) => {
        const progress = Math.min((now - start) / duration, 1);
        const revealed = Math.floor(progress * chars.length);
        node.nodeValue = chars
            .map((c, i) => (i < revealed || c === " " ? c : GLYPHS[Math.floor(Math.random() * GLYPHS.length)]))
            .join("");

        if (progress < 1) {
            requestAnimationFrame(step);
        } else {
            node.nodeValue = original;
            delete el.dataset.scrambling;
        }
    };
    requestAnimationFrame(step);
}

// Efectos de hover globales: borde-linterna, botones magnéticos, inclinación 3D y texto que se descifra.
// Todo por delegación de eventos y agrupado en un único requestAnimationFrame por movimiento.
function useInteractions() {
    useEffect(() => {
        const finePointer = window.matchMedia("(pointer: fine)").matches;
        const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        if (!finePointer) return;

        let magnet = null;
        let tilted = null;
        let lastEvent = null;
        let frame = 0;

        const releaseMagnet = () => {
            if (!magnet) return;
            magnet.style.removeProperty("--mag-x");
            magnet.style.removeProperty("--mag-y");
            magnet = null;
        };
        const releaseTilt = () => {
            if (!tilted) return;
            tilted.style.removeProperty("--rx");
            tilted.style.removeProperty("--ry");
            tilted = null;
        };

        const update = () => {
            frame = 0;
            const { target, clientX, clientY } = lastEvent;
            if (!target.closest) return;

            // Borde-linterna y posición del relleno de botones (sin movimiento: también con reduced motion)
            const spot = target.closest(SPOTLIGHT);
            if (spot) {
                const r = spot.getBoundingClientRect();
                spot.style.setProperty("--mx", `${clientX - r.left}px`);
                spot.style.setProperty("--my", `${clientY - r.top}px`);
            }
            const btn = target.closest(".btn");
            if (btn) {
                const r = btn.getBoundingClientRect();
                btn.style.setProperty("--bx", `${clientX - r.left}px`);
                btn.style.setProperty("--by", `${clientY - r.top}px`);
            }

            if (reducedMotion) return;

            const nextMagnet = target.closest(MAGNETIC);
            if (nextMagnet !== magnet) releaseMagnet();
            if (nextMagnet) {
                const r = nextMagnet.getBoundingClientRect();
                magnet = nextMagnet;
                magnet.style.setProperty("--mag-x", `${(clientX - r.left - r.width / 2) * MAGNET_STRENGTH}px`);
                magnet.style.setProperty("--mag-y", `${(clientY - r.top - r.height / 2) * MAGNET_STRENGTH}px`);
            }

            const nextTilt = target.closest(TILT);
            if (nextTilt !== tilted) releaseTilt();
            if (nextTilt) {
                const r = nextTilt.getBoundingClientRect();
                const px = (clientX - r.left) / r.width;
                const py = (clientY - r.top) / r.height;
                tilted = nextTilt;
                tilted.style.setProperty("--ry", `${(px - 0.5) * TILT_DEGREES}deg`);
                tilted.style.setProperty("--rx", `${(0.5 - py) * TILT_DEGREES}deg`);
                tilted.style.setProperty("--gx", `${px * 100}%`);
                tilted.style.setProperty("--gy", `${py * 100}%`);
            }
        };

        const onMove = (e) => {
            lastEvent = e;
            if (!frame) frame = requestAnimationFrame(update);
        };
        const onOver = (e) => {
            if (reducedMotion || !e.target.closest) return;
            const el = e.target.closest(SCRAMBLE);
            if (el && !el.contains(e.relatedTarget)) scramble(el);
        };
        const onLeave = () => {
            releaseMagnet();
            releaseTilt();
        };

        document.addEventListener("pointermove", onMove, { passive: true });
        document.addEventListener("pointerover", onOver);
        document.documentElement.addEventListener("pointerleave", onLeave);

        return () => {
            cancelAnimationFrame(frame);
            document.removeEventListener("pointermove", onMove);
            document.removeEventListener("pointerover", onOver);
            document.documentElement.removeEventListener("pointerleave", onLeave);
        };
    }, []);
}

export default useInteractions
