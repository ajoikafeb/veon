"use client";

import { motion, type Variants, type Transition, type HTMLMotionProps } from "framer-motion";
import { forwardRef, type ReactNode, type ElementType, ComponentProps } from "react";

const springTransition: Transition = {
  type: "spring",
  stiffness: 300,
  damping: 30,
};

const gentleTransition: Transition = {
  type: "spring",
  stiffness: 200,
  damping: 25,
};

const smoothTransition: Transition = {
  type: "tween",
  duration: 0.2,
  ease: [0.16, 1, 0.3, 1] as [number, number, number, number],
};

const staggerContainer: Variants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.06,
      delayChildren: 0.05,
    },
  },
};

const staggerItem: Variants = {
  hidden: { opacity: 0, y: 12 },
  visible: {
    opacity: 1,
    y: 0,
    transition: smoothTransition,
  },
};

const fadeIn: Variants = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: smoothTransition },
};

const slideUp: Variants = {
  hidden: { opacity: 0, y: 16 },
  visible: { opacity: 1, y: 0, transition: smoothTransition },
};

const slideDown: Variants = {
  hidden: { opacity: 0, y: -16 },
  visible: { opacity: 1, y: 0, transition: smoothTransition },
};

const slideInRight: Variants = {
  hidden: { opacity: 0, x: 24 },
  visible: { opacity: 1, x: 0, transition: smoothTransition },
};

const scaleIn: Variants = {
  hidden: { opacity: 0, scale: 0.95 },
  visible: { opacity: 1, scale: 1, transition: smoothTransition },
};

type MotionWrapperProps = {
  children: ReactNode;
  className?: string;
  delay?: number;
} & Omit<HTMLMotionProps<"div">, "children" | "className">;

export const FadeIn = forwardRef<HTMLDivElement, MotionWrapperProps>(
  ({ children, className, delay = 0, ...props }, ref) => (
    <motion.div
      ref={ref}
      variants={fadeIn}
      initial="hidden"
      animate="visible"
      transition={{ ...smoothTransition, delay }}
      className={className}
      {...props}
    >
      {children}
    </motion.div>
  )
);
FadeIn.displayName = "FadeIn";

export const SlideUp = forwardRef<HTMLDivElement, MotionWrapperProps>(
  ({ children, className, delay = 0, ...props }, ref) => (
    <motion.div
      ref={ref}
      variants={slideUp}
      initial="hidden"
      animate="visible"
      transition={{ ...smoothTransition, delay }}
      className={className}
      {...props}
    >
      {children}
    </motion.div>
  )
);
SlideUp.displayName = "SlideUp";

export const SlideDown = forwardRef<HTMLDivElement, MotionWrapperProps>(
  ({ children, className, delay = 0, ...props }, ref) => (
    <motion.div
      ref={ref}
      variants={slideDown}
      initial="hidden"
      animate="visible"
      transition={{ ...smoothTransition, delay }}
      className={className}
      {...props}
    >
      {children}
    </motion.div>
  )
);
SlideDown.displayName = "SlideDown";

export const SlideInRight = forwardRef<HTMLDivElement, MotionWrapperProps>(
  ({ children, className, delay = 0, ...props }, ref) => (
    <motion.div
      ref={ref}
      variants={slideInRight}
      initial="hidden"
      animate="visible"
      transition={{ ...smoothTransition, delay }}
      className={className}
      {...props}
    >
      {children}
    </motion.div>
  )
);
SlideInRight.displayName = "SlideInRight";

export const ScaleIn = forwardRef<HTMLDivElement, MotionWrapperProps>(
  ({ children, className, delay = 0, ...props }, ref) => (
    <motion.div
      ref={ref}
      variants={scaleIn}
      initial="hidden"
      animate="visible"
      transition={{ ...smoothTransition, delay }}
      className={className}
      {...props}
    >
      {children}
    </motion.div>
  )
);
ScaleIn.displayName = "ScaleIn";

type StaggerProps = {
  children: ReactNode;
  className?: string;
  delay?: number;
  staggerDelay?: number;
} & Omit<HTMLMotionProps<"div">, "children" | "className">;

export const StaggerContainer = forwardRef<HTMLDivElement, StaggerProps>(
  ({ children, className, delay = 0, staggerDelay = 0.06, ...props }, ref) => (
    <motion.div
      ref={ref}
      variants={{
        hidden: { opacity: 0 },
        visible: {
          opacity: 1,
          transition: {
            staggerChildren: staggerDelay,
            delayChildren: delay,
          },
        },
      }}
      initial="hidden"
      animate="visible"
      className={className}
      {...props}
    >
      {children}
    </motion.div>
  )
);
StaggerContainer.displayName = "StaggerContainer";

export const StaggerItem = forwardRef<HTMLDivElement, MotionWrapperProps>(
  ({ children, className, ...props }, ref) => (
    <motion.div
      ref={ref}
      variants={staggerItem}
      className={className}
      {...props}
    >
      {children}
    </motion.div>
  )
);
StaggerItem.displayName = "StaggerItem";

type PageTransitionProps = {
  children: ReactNode;
  className?: string;
} & Omit<HTMLMotionProps<"div">, "children" | "className">;

export const PageTransition = forwardRef<HTMLDivElement, PageTransitionProps>(
  ({ children, className, ...props }, ref) => (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -8 }}
      transition={smoothTransition}
      className={className}
      {...props}
    >
      {children}
    </motion.div>
  )
);
PageTransition.displayName = "PageTransition";

type AnimatedCardProps = {
  children: ReactNode;
  className?: string;
  hover?: boolean;
  delay?: number;
} & Omit<HTMLMotionProps<"div">, "children" | "className">;

export const AnimatedCard = forwardRef<HTMLDivElement, AnimatedCardProps>(
  ({ children, className, hover = true, delay = 0, ...props }, ref) => (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ ...smoothTransition, delay }}
      whileHover={hover ? { y: -2, transition: springTransition } : undefined}
      whileTap={hover ? { scale: 0.995 } : undefined}
      className={className}
      {...props}
    >
      {children}
    </motion.div>
  )
);
AnimatedCard.displayName = "AnimatedCard";

type HoverScaleProps = {
  children: ReactNode;
  className?: string;
  scale?: number;
} & Omit<HTMLMotionProps<"div">, "children" | "className">;

export const HoverScale = forwardRef<HTMLDivElement, HoverScaleProps>(
  ({ children, className, scale = 1.02, ...props }, ref) => (
    <motion.div
      ref={ref}
      whileHover={{ scale }}
      whileTap={{ scale: 0.98 }}
      transition={springTransition}
      className={className}
      {...props}
    >
      {children}
    </motion.div>
  )
);
HoverScale.displayName = "HoverScale";

type CountUpProps = {
  from?: number;
  to: number;
  duration?: number;
  decimals?: number;
  className?: string;
};

export function CountUp({ from = 0, to, duration = 1.5, decimals = 0, className }: CountUpProps) {
  return (
    <motion.span
      className={className}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.3 }}
    >
      {from}
    </motion.span>
  );
}
