"use client";

import { motion, HTMLMotionProps } from "framer-motion";
import clsx from "clsx";

interface GlassCardProps extends HTMLMotionProps<"div"> {
  className?: string;
  children: React.ReactNode;
}

export default function GlassCard({ className, children, ...rest }: GlassCardProps) {
  return (
    <motion.div
      className={clsx(
        "glass rounded-2xl shadow-glass border border-white/50",
        className
      )}
      {...rest}
    >
      {children}
    </motion.div>
  );
}
