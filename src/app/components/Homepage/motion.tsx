"use client";

// Scroll animations for the landing. With reduced motion everything just
// shows its final state.

import { Fragment, useEffect, useRef, useState, type ReactNode } from "react";
import { motion, useInView, useReducedMotion, useScroll, useSpring, useTransform, type MotionValue } from "framer-motion";

const SPRING = { stiffness: 140, damping: 26, mass: 0.5 };

// Writes the heading word by word with a caret, once it comes into view.
export function WriteOn({
  text,
  className,
  as: Tag = "h2",
  keepCaret = false,
}: {
  text: string;
  className?: string;
  as?: "h2" | "h3" | "p";
  keepCaret?: boolean;
}) {
  const ref = useRef<HTMLHeadingElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.9 });
  const reduced = useReducedMotion();
  const words = text.split(" ");
  const [count, setCount] = useState(0);

  useEffect(() => {
    if (!inView || reduced) return;
    let i = 0;
    const id = setInterval(() => {
      i += 1;
      setCount(i);
      if (i >= words.length) clearInterval(id);
    }, 75);
    return () => clearInterval(id);
  }, [inView, reduced, words.length]);

  const shown = reduced ? words.length : count;
  const done = shown >= words.length;
  const caret =
    !reduced && (shown > 0 || inView) && (keepCaret || !done) ? (
      <span className="lp-caret" aria-hidden />
    ) : !reduced && done ? (
      <span className="lp-caret lp-caret-out" aria-hidden />
    ) : null;

  return (
    <Tag ref={ref} className={className} aria-label={text}>
      {shown === 0 && caret}
      {words.map((w, i) => (
        <Fragment key={i}>
          {i > 0 && " "}
          <span aria-hidden className="lp-word" data-on={i < shown ? "" : undefined}>
            {w}
          </span>
          {i === shown - 1 && caret}
        </Fragment>
      ))}
    </Tag>
  );
}

// The mockup window tilts up into place as you scroll to it.
export function TiltIn({ children, className }: { children: ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "start 0.3"] });
  const p = useSpring(scrollYProgress, SPRING);
  const rotateX = useTransform(p, [0, 1], [18, 0]);
  const scale = useTransform(p, [0, 1], [0.93, 1]);
  const y = useTransform(p, [0, 1], [56, 0]);
  const opacity = useTransform(p, [0, 0.6], [0.35, 1]);

  return (
    <motion.div
      ref={ref}
      className={className}
      style={reduced ? undefined : { rotateX, scale, y, opacity, transformPerspective: 1700, transformOrigin: "50% 0%" }}
    >
      {children}
    </motion.div>
  );
}

// Each word goes from faded to full opacity as you scroll through the text.
export function LitStatement({ text, className }: { text: string; className?: string }) {
  const ref = useRef<HTMLParagraphElement>(null);
  const reduced = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 0.85", "end 0.55"] });
  const words = text.split(" ");

  return (
    <p ref={ref} className={className}>
      {words.map((w, i) =>
        reduced ? (
          <Fragment key={i}>{w} </Fragment>
        ) : (
          <LitWord key={i} progress={scrollYProgress} from={i / words.length} to={(i + 1) / words.length}>
            {w}
          </LitWord>
        ),
      )}
    </p>
  );
}

function LitWord({ progress, from, to, children }: { progress: MotionValue<number>; from: number; to: number; children: string }) {
  const opacity = useTransform(progress, [from, to], [0.16, 1]);
  return (
    <>
      <motion.span style={{ opacity }}>{children}</motion.span>{" "}
    </>
  );
}

export function Rule() {
  const ref = useRef<HTMLHRElement>(null);
  const inView = useInView(ref, { once: true, amount: 1 });
  return <hr ref={ref} className="lp-rule" data-open={inView ? "" : undefined} />;
}

// True once the element has been on screen, for things that animate only once.
export function useSeen<T extends Element>(amount = 0.45) {
  const ref = useRef<T>(null);
  const inView = useInView(ref, { once: true, amount });
  const reduced = useReducedMotion();
  return { ref, seen: inView || !!reduced };
}

// Cards start stacked on the first one and spread to their grid spots on scroll.
// Offsets come from the real layout. On phones there is no animation.
export function useDeck(count: number) {
  const ref = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();
  const [offsets, setOffsets] = useState<{ x: number; y: number }[] | null>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 0.95", "start 0.6"] });
  const progress = useSpring(scrollYProgress, SPRING);

  useEffect(() => {
    if (reduced) return;
    const measure = () => {
      const el = ref.current;
      if (!el || !matchMedia("(min-width: 640px)").matches) return setOffsets(null);
      const kids = [...el.children] as HTMLElement[];
      const first = kids[0];
      setOffsets(kids.slice(0, count).map((k) => ({ x: first.offsetLeft - k.offsetLeft, y: first.offsetTop - k.offsetTop })));
    };
    measure();
    addEventListener("resize", measure);
    return () => removeEventListener("resize", measure);
  }, [count, reduced]);

  return { ref, offsets, progress };
}

const TILT = [0, -3, 2.5, -1.5];

export function DeckCard({
  index,
  offset,
  progress,
  children,
  className,
}: {
  index: number;
  offset: { x: number; y: number } | null;
  progress: MotionValue<number>;
  children: ReactNode;
  className?: string;
}) {
  const x = useTransform(progress, [0, 1], [offset?.x ?? 0, 0]);
  const y = useTransform(progress, [0, 1], [(offset?.y ?? 0) + index * 6, 0]);
  const rotate = useTransform(progress, [0, 1], [offset ? TILT[index % TILT.length] : 0, 0]);
  return (
    <motion.div className={className} style={offset ? { x, y, rotate, zIndex: 10 - index } : undefined}>
      {children}
    </motion.div>
  );
}
