import { useEffect, useState, type ReactNode } from "react";
import { useInView } from "../hooks/useInView";

/** Fait apparaître son contenu en fondu lorsqu'il entre à l'écran. */
export function Reveal({ children, delay = 0, className = "" }: { children: ReactNode; delay?: number; className?: string }) {
  const { ref, seen } = useInView<HTMLDivElement>();
  return (
    <div ref={ref} style={{ transitionDelay: `${delay}ms` }}
      className={`transition-all duration-700 ease-out ${seen ? "translate-y-0 opacity-100" : "translate-y-5 opacity-0"} ${className}`}>
      {children}
    </div>
  );
}

/** Nombre qui s'incrémente de 0 à la valeur lorsqu'il devient visible. */
export function CountUp({ value }: { value?: number }) {
  const { ref, seen } = useInView<HTMLSpanElement>();
  const [n, setN] = useState(0);
  useEffect(() => {
    if (!seen || value === undefined) return;
    if (value === 0 || window.matchMedia("(prefers-reduced-motion: reduce)").matches) { setN(value); return; }
    const start = performance.now();
    const duree = 1200;
    let raf = 0;
    const tick = (t: number) => {
      const p = Math.min((t - start) / duree, 1);
      setN(Math.round(value * (1 - Math.pow(1 - p, 3))));
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [seen, value]);
  return <span ref={ref}>{value === undefined ? "–" : n}</span>;
}