"use client";

import {
  motion,
  useInView,
  useScroll,
  useTransform,
  useMotionValue,
  useSpring,
  animate,
} from "framer-motion";
import { useRef, useEffect, type ReactNode } from "react";

// ─── Easing presets ──────────────────────────────────────────
const EASE = [0.16, 1, 0.3, 1] as const;      // expo out — snappy luxury
const EASE_SOFT = [0.22, 1, 0.36, 1] as const; // smooth

// ─── FadeUp ──────────────────────────────────────────────────
export function FadeUp({
  children,
  delay = 0,
  duration = 0.75,
  className,
}: {
  children: ReactNode;
  delay?: number;
  duration?: number;
  className?: string;
}) {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: "-80px" });
  return (
    <motion.div
      ref={ref}
      className={className}
      initial={{ opacity: 0, y: 36 }}
      animate={inView ? { opacity: 1, y: 0 } : {}}
      transition={{ duration, ease: EASE, delay }}
    >
      {children}
    </motion.div>
  );
}

// ─── FadeIn ───────────────────────────────────────────────────
export function FadeIn({
  children,
  delay = 0,
  className,
}: {
  children: ReactNode;
  delay?: number;
  className?: string;
}) {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: "-40px" });
  return (
    <motion.div
      ref={ref}
      className={className}
      initial={{ opacity: 0 }}
      animate={inView ? { opacity: 1 } : {}}
      transition={{ duration: 0.9, ease: "easeOut", delay }}
    >
      {children}
    </motion.div>
  );
}

// ─── ScaleIn ──────────────────────────────────────────────────
export function ScaleIn({
  children,
  delay = 0,
  className,
}: {
  children: ReactNode;
  delay?: number;
  className?: string;
}) {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: "-40px" });
  return (
    <motion.div
      ref={ref}
      className={className}
      initial={{ opacity: 0, scale: 0.92 }}
      animate={inView ? { opacity: 1, scale: 1 } : {}}
      transition={{ duration: 0.85, ease: EASE, delay }}
    >
      {children}
    </motion.div>
  );
}

// ─── SlideLeft / SlideRight ───────────────────────────────────
export function SlideLeft({ children, delay = 0, className }: { children: ReactNode; delay?: number; className?: string }) {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: "-60px" });
  return (
    <motion.div ref={ref} className={className}
      initial={{ opacity: 0, x: -48 }}
      animate={inView ? { opacity: 1, x: 0 } : {}}
      transition={{ duration: 0.8, ease: EASE, delay }}
    >
      {children}
    </motion.div>
  );
}

export function SlideRight({ children, delay = 0, className }: { children: ReactNode; delay?: number; className?: string }) {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: "-60px" });
  return (
    <motion.div ref={ref} className={className}
      initial={{ opacity: 0, x: 48 }}
      animate={inView ? { opacity: 1, x: 0 } : {}}
      transition={{ duration: 0.8, ease: EASE, delay }}
    >
      {children}
    </motion.div>
  );
}

// ─── ImageReveal — clip-path wipe from bottom ─────────────────
export function ImageReveal({
  children,
  delay = 0,
  className,
}: {
  children: ReactNode;
  delay?: number;
  className?: string;
}) {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: "-60px" });
  return (
    <motion.div
      ref={ref}
      className={className}
      initial={{ clipPath: "inset(100% 0% 0% 0%)", opacity: 0 }}
      animate={inView ? { clipPath: "inset(0% 0% 0% 0%)", opacity: 1 } : {}}
      transition={{ duration: 1.1, ease: EASE, delay }}
    >
      {children}
    </motion.div>
  );
}

// ─── TextReveal — words pop in one by one ─────────────────────
export function TextReveal({
  text,
  className,
  wordClassName,
  delay = 0,
  stagger = 0.06,
  tag = "h2",
}: {
  text: string;
  className?: string;
  wordClassName?: string;
  delay?: number;
  stagger?: number;
  tag?: "h1" | "h2" | "h3" | "p" | "span";
}) {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: "-80px" });
  const words = text.split(" ");
  const Tag = tag as "h1" | "h2" | "h3" | "p" | "span";
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const tagRef = ref as any;

  return (
    <Tag ref={tagRef} className={className}>
      {words.map((word, i) => (
        <span key={i} className="inline-block overflow-hidden mr-[0.25em] last:mr-0">
          <motion.span
            className={`inline-block ${wordClassName ?? ""}`}
            initial={{ y: "110%", opacity: 0 }}
            animate={inView ? { y: "0%", opacity: 1 } : {}}
            transition={{ duration: 0.65, ease: EASE, delay: delay + i * stagger }}
          >
            {word}
          </motion.span>
        </span>
      ))}
    </Tag>
  );
}

// ─── CountUp — number animates from 0 ────────────────────────
export function CountUp({
  value,
  suffix = "",
  prefix = "",
  className,
  duration = 2,
}: {
  value: number;
  suffix?: string;
  prefix?: string;
  className?: string;
  duration?: number;
}) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, margin: "-60px" });
  const motionVal = useMotionValue(0);
  const spring = useSpring(motionVal, { duration: duration * 1000, bounce: 0 });

  useEffect(() => {
    if (inView) animate(motionVal, value, { duration, ease: EASE_SOFT });
  }, [inView, value, duration, motionVal]);

  useEffect(() => {
    return spring.on("change", (v) => {
      if (ref.current) ref.current.textContent = prefix + Math.round(v).toLocaleString("ru-RU") + suffix;
    });
  }, [spring, prefix, suffix]);

  return <span ref={ref} className={className}>{prefix}0{suffix}</span>;
}

// ─── ParallaxSection — scroll parallax ───────────────────────
export function ParallaxImage({
  children,
  className,
  strength = 60,
}: {
  children: ReactNode;
  className?: string;
  strength?: number;
}) {
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const y = useTransform(scrollYProgress, [0, 1], [-strength, strength]);
  return (
    <div ref={ref} className={className} style={{ overflow: "hidden" }}>
      <motion.div style={{ y }} className="relative w-full h-[115%] -mt-[7%]">
        {children}
      </motion.div>
    </div>
  );
}

// ─── StaggerContainer + StaggerItem ──────────────────────────
export function StaggerContainer({
  children,
  className,
  stagger = 0.09,
  delayChildren = 0,
}: {
  children: ReactNode;
  className?: string;
  stagger?: number;
  delayChildren?: number;
}) {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: "-60px" });
  return (
    <motion.div
      ref={ref}
      className={className}
      initial="hidden"
      animate={inView ? "show" : "hidden"}
      variants={{
        hidden: {},
        show: { transition: { staggerChildren: stagger, delayChildren } },
      }}
    >
      {children}
    </motion.div>
  );
}

export function StaggerItem({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <motion.div
      className={className}
      variants={{
        hidden: { opacity: 0, y: 28 },
        show: { opacity: 1, y: 0, transition: { duration: 0.7, ease: EASE } },
      }}
    >
      {children}
    </motion.div>
  );
}

// ─── HoverCard — lift + glow on hover ────────────────────────
export function HoverCard({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <motion.div
      className={className}
      whileHover={{ y: -4, transition: { duration: 0.3, ease: EASE_SOFT } }}
    >
      {children}
    </motion.div>
  );
}

// ─── LineReveal — horizontal line grows from left ────────────
export function LineReveal({
  className,
  delay = 0,
}: {
  className?: string;
  delay?: number;
}) {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: "-40px" });
  return (
    <motion.div
      ref={ref}
      className={className}
      initial={{ scaleX: 0, originX: 0 }}
      animate={inView ? { scaleX: 1 } : {}}
      transition={{ duration: 1, ease: EASE, delay }}
    />
  );
}

// ─── CountUpText — "20 000+" / "5.0" / "30+" counts up, keeps the format ──
export function CountUpText({ text, className, duration = 1.6 }: { text: string; className?: string; duration?: number }) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, margin: "-60px" });
  const m = text.match(/^(\D*)([\d\s]+(?:[.,]\d+)?)(.*)$/);

  useEffect(() => {
    if (!inView || !m || !ref.current) return;
    const [, pre, num, post] = m;
    const decimals = (num.split(/[.,]/)[1] ?? "").length;
    const target = parseFloat(num.replace(/\s/g, "").replace(",", "."));
    const sep = num.includes(".") ? "." : ",";
    const grouped = /\d\s\d/.test(num);
    const el = ref.current;
    const controls = animate(0, target, {
      duration,
      ease: EASE_SOFT,
      onUpdate: (v) => {
        let s = decimals ? v.toFixed(decimals).replace(".", sep) : String(Math.round(v));
        if (grouped) s = s.replace(/\B(?=(\d{3})+(?!\d))/g, " ");
        el.textContent = pre + s + post;
      },
    });
    return () => controls.stop();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [inView, text, duration]);

  return <span ref={ref} className={className}>{text}</span>;
}

// ─── BlurIn — fades in from a soft blur ─────────────────────
export function BlurIn({ children, delay = 0, className }: { children: ReactNode; delay?: number; className?: string }) {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: "-60px" });
  return (
    <motion.div
      ref={ref}
      className={className}
      initial={{ opacity: 0, filter: "blur(10px)", y: 16 }}
      animate={inView ? { opacity: 1, filter: "blur(0px)", y: 0 } : {}}
      transition={{ duration: 0.9, ease: EASE, delay }}
    >
      {children}
    </motion.div>
  );
}

// ─── ScrollExpand — a block that grows to full size as it scrolls in ──
export function ScrollExpand({ children, className, from = 0.9 }: { children: ReactNode; className?: string; from?: number }) {
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "start 0.35"] });
  const scale = useTransform(scrollYProgress, [0, 1], [from, 1]);
  const radius = useTransform(scrollYProgress, [0, 1], [24, 8]);
  return (
    <motion.div ref={ref} className={className} style={{ scale, borderRadius: radius, overflow: "hidden" }}>
      {children}
    </motion.div>
  );
}

// ─── Stagger variants for custom item motions ───────────────
export const itemVariants = {
  up: { hidden: { opacity: 0, y: 28 }, show: { opacity: 1, y: 0, transition: { duration: 0.7, ease: EASE } } },
  left: { hidden: { opacity: 0, x: -32 }, show: { opacity: 1, x: 0, transition: { duration: 0.7, ease: EASE } } },
  right: { hidden: { opacity: 0, x: 32 }, show: { opacity: 1, x: 0, transition: { duration: 0.7, ease: EASE } } },
  pop: { hidden: { opacity: 0, scale: 0.85 }, show: { opacity: 1, scale: 1, transition: { duration: 0.55, ease: EASE } } },
  card: { hidden: { opacity: 0, y: 40, scale: 0.96 }, show: { opacity: 1, y: 0, scale: 1, transition: { duration: 0.75, ease: EASE } } },
} as const;

export function MotionItem({ children, className, variant = "up" }: { children: ReactNode; className?: string; variant?: keyof typeof itemVariants }) {
  return (
    <motion.div className={className} variants={itemVariants[variant]}>
      {children}
    </motion.div>
  );
}

export { EASE };
