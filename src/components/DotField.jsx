import { useEffect, useRef } from "react";

const SPACING = 28;   // separación de la malla; debe coincidir con --dot-spacing en main.css
const RADIUS = 180;   // radio del halo de luz alrededor del cursor
const BASE = [237, 237, 237];
const ACCENT = [255, 107, 44];

// Fondo de puntos que se iluminan alrededor del cursor.
// La malla base es un background CSS (coste cero); el canvas solo pinta los puntos
// iluminados dentro del halo, y el bucle de animación se detiene en cuanto el halo se asienta.
function DotField() {
    const canvasRef = useRef(null);

    useEffect(() => {
        const canvas = canvasRef.current;
        const finePointer = window.matchMedia("(pointer: fine)").matches;
        const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        if (!canvas || !finePointer || reducedMotion) return;

        const ctx = canvas.getContext("2d");
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        const target = { x: -1000, y: -1000, strength: 0 };
        const current = { x: -1000, y: -1000, strength: 0 };
        let dirty = null;
        let frame = 0;
        let resizeTimer = 0;

        const resize = () => {
            canvas.width = window.innerWidth * dpr;
            canvas.height = window.innerHeight * dpr;
            ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
            dirty = null;
            schedule();
        };

        const draw = () => {
            current.x += (target.x - current.x) * 0.2;
            current.y += (target.y - current.y) * 0.2;
            current.strength += (target.strength - current.strength) * 0.1;

            // Borra solo la zona pintada en el frame anterior
            if (dirty) ctx.clearRect(dirty.x, dirty.y, dirty.size, dirty.size);

            if (current.strength > 0.01) {
                const firstCol = Math.max(0, Math.floor((current.x - RADIUS) / SPACING));
                const lastCol = Math.ceil((current.x + RADIUS) / SPACING);
                const firstRow = Math.max(0, Math.floor((current.y - RADIUS) / SPACING));
                const lastRow = Math.ceil((current.y + RADIUS) / SPACING);

                for (let col = firstCol; col <= lastCol; col++) {
                    for (let row = firstRow; row <= lastRow; row++) {
                        const cx = col * SPACING + SPACING / 2;
                        const cy = row * SPACING + SPACING / 2;
                        const distance = Math.hypot(cx - current.x, cy - current.y);
                        if (distance > RADIUS) continue;

                        const light = (1 - distance / RADIUS) ** 2 * current.strength;
                        // En el centro del halo el blanco vira levemente hacia el naranja de acento
                        const warm = Math.max(0, (light - 0.55) / 0.45) * 0.85;
                        const [r, g, b] = BASE.map((c, i) => Math.round(c + (ACCENT[i] - c) * warm));

                        ctx.fillStyle = `rgba(${r}, ${g}, ${b}, ${0.1 + light * 0.75})`;
                        ctx.beginPath();
                        ctx.arc(cx, cy, 1 + light * 1.2, 0, Math.PI * 2);
                        ctx.fill();
                    }
                }
                const pad = RADIUS + 4;
                dirty = { x: current.x - pad, y: current.y - pad, size: pad * 2 };
            } else {
                dirty = null;
            }

            const settled = Math.abs(target.x - current.x) < 0.3
                && Math.abs(target.y - current.y) < 0.3
                && Math.abs(target.strength - current.strength) < 0.005;
            frame = settled ? 0 : requestAnimationFrame(draw);
        };

        const schedule = () => {
            if (!frame && !document.hidden) frame = requestAnimationFrame(draw);
        };

        const onMove = (e) => {
            target.x = e.clientX;
            target.y = e.clientY;
            target.strength = 1;
            schedule();
        };
        const onLeave = () => {
            target.strength = 0;
            schedule();
        };
        const onResize = () => {
            clearTimeout(resizeTimer);
            resizeTimer = setTimeout(resize, 150);
        };
        const onVisibility = () => {
            if (document.hidden) {
                cancelAnimationFrame(frame);
                frame = 0;
            }
        };

        resize();
        window.addEventListener("pointermove", onMove, { passive: true });
        window.addEventListener("resize", onResize);
        document.documentElement.addEventListener("pointerleave", onLeave);
        document.addEventListener("visibilitychange", onVisibility);

        return () => {
            cancelAnimationFrame(frame);
            clearTimeout(resizeTimer);
            window.removeEventListener("pointermove", onMove);
            window.removeEventListener("resize", onResize);
            document.documentElement.removeEventListener("pointerleave", onLeave);
            document.removeEventListener("visibilitychange", onVisibility);
        };
    }, []);

    return (
        <div className="dotfield" aria-hidden="true">
            <canvas ref={canvasRef} className="dotfield-canvas" />
        </div>
    );
}

export default DotField
