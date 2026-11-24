import { useEffect, useRef } from "react";

const INTERACTIVE = "a, button, [role='tab'], label";

// Etiqueta que muestra el anillo según el elemento bajo el cursor
function labelFor(el) {
    if (!el) return "";
    if (el.matches("a[download]")) return "↓";
    if (el.matches("a[target='_blank']")) return "↗";
    return "";
}

// Cursor personalizado: un punto que sigue al puntero exactamente y un anillo que lo sigue con inercia.
// Sustituye al cursor nativo solo con ratón (pointer: fine) y sin prefers-reduced-motion.
function Cursor() {
    const dotRef = useRef(null);
    const ringRef = useRef(null);
    const labelRef = useRef(null);

    useEffect(() => {
        const finePointer = window.matchMedia("(pointer: fine)").matches;
        const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        const dot = dotRef.current;
        const ring = ringRef.current;
        const label = labelRef.current;
        if (!finePointer || reducedMotion || !dot || !ring) return;

        const root = document.documentElement;
        root.classList.add("has-custom-cursor");

        let targetX = -100, targetY = -100, x = -100, y = -100;
        let frame = 0;

        const tick = () => {
            x += (targetX - x) * 0.18;
            y += (targetY - y) * 0.18;
            ring.style.transform = `translate3d(${x}px, ${y}px, 0)`;
            frame = Math.abs(targetX - x) + Math.abs(targetY - y) > 0.1 ? requestAnimationFrame(tick) : 0;
        };

        const onMove = (e) => {
            targetX = e.clientX;
            targetY = e.clientY;
            dot.style.transform = `translate3d(${targetX}px, ${targetY}px, 0)`;
            root.classList.add("cursor-visible");

            const interactive = e.target.closest?.(INTERACTIVE);
            root.classList.toggle("cursor-hover", !!interactive);
            const text = labelFor(interactive);
            if (label.textContent !== text) label.textContent = text;
            root.classList.toggle("cursor-label", !!text);

            if (!frame) frame = requestAnimationFrame(tick);
        };
        const onLeave = () => root.classList.remove("cursor-visible");
        const onDown = () => root.classList.add("cursor-down");
        const onUp = () => root.classList.remove("cursor-down");

        window.addEventListener("pointermove", onMove, { passive: true });
        window.addEventListener("pointerdown", onDown);
        window.addEventListener("pointerup", onUp);
        root.addEventListener("pointerleave", onLeave);

        return () => {
            cancelAnimationFrame(frame);
            window.removeEventListener("pointermove", onMove);
            window.removeEventListener("pointerdown", onDown);
            window.removeEventListener("pointerup", onUp);
            root.removeEventListener("pointerleave", onLeave);
            root.classList.remove("has-custom-cursor", "cursor-visible", "cursor-hover", "cursor-label", "cursor-down");
        };
    }, []);

    return (
        <>
            <div ref={ringRef} className="cursor-ring" aria-hidden="true">
                <span ref={labelRef} className="cursor-label-text" />
            </div>
            <div ref={dotRef} className="cursor-dot" aria-hidden="true" />
        </>
    );
}

export default Cursor
