import type { Easing, Variants } from "motion/react";

import type {
  AnimationTransitionOptions,
  AnimationViewportOptions,
  ContainerAnimationPreset,
  TextAnimationPreset,
} from "../types/animation";

export const defaultViewportConfig: AnimationViewportOptions = {
  once: true,
  amount: 0.2,
  margin: "0px",
};

export const defaultTransitionConfig: Required<Pick<AnimationTransitionOptions, "duration" | "ease">> = {
  duration: 0.5,
  ease: [0.21, 0.47, 0.32, 0.98],
};

interface TransitionContext {
  duration: number;
  delay: number;
  ease: Easing | Easing[];
  stagger: number;
}

const containerVariantsMap: Record<
  ContainerAnimationPreset,
  (ctx: TransitionContext) => Variants
> = {
  fadeUp: ({ duration, delay, ease }) => ({
    hidden: { opacity: 0, y: 24 },
    visible: { opacity: 1, y: 0, transition: { duration, delay, ease } },
  }),
  fadeDown: ({ duration, delay, ease }) => ({
    hidden: { opacity: 0, y: -24 },
    visible: { opacity: 1, y: 0, transition: { duration, delay, ease } },
  }),
  fadeIn: ({ duration, delay, ease }) => ({
    hidden: { opacity: 0 },
    visible: { opacity: 1, transition: { duration, delay, ease } },
  }),
  slideLeft: ({ duration, delay, ease }) => ({
    hidden: { opacity: 0, x: 32 },
    visible: { opacity: 1, x: 0, transition: { duration, delay, ease } },
  }),
  slideRight: ({ duration, delay, ease }) => ({
    hidden: { opacity: 0, x: -32 },
    visible: { opacity: 1, x: 0, transition: { duration, delay, ease } },
  }),
  scaleUp: ({ duration, delay, ease }) => ({
    hidden: { opacity: 0, scale: 0.92 },
    visible: { opacity: 1, scale: 1, transition: { duration, delay, ease } },
  }),
  blurReveal: ({ duration, delay, ease }) => ({
    hidden: { opacity: 0, filter: "blur(12px)", y: 16 },
    visible: { opacity: 1, filter: "blur(0px)", y: 0, transition: { duration, delay, ease } },
  }),
  stagger: ({ delay, stagger }) => ({
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        delayChildren: delay,
        staggerChildren: stagger,
      },
    },
  }),
  none: () => ({
    hidden: {},
    visible: {},
  }),
};

export function getContainerVariants(
  preset: ContainerAnimationPreset = "fadeUp",
  options?: AnimationTransitionOptions,
): Variants {
  const ctx: TransitionContext = {
    duration: options?.duration ?? defaultTransitionConfig.duration,
    delay: options?.delay ?? 0,
    ease: options?.ease ?? defaultTransitionConfig.ease,
    stagger: options?.staggerDelay ?? 0.08,
  };

  const getVariant = containerVariantsMap[preset];
  return getVariant(ctx);
}

export function getTextParentVariants(staggerDelay = 0.04, delay = 0): Variants {
  return {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        delayChildren: delay,
        staggerChildren: staggerDelay,
      },
    },
  };
}

const textVariantsMap: Record<
  TextAnimationPreset,
  (ctx: { duration: number; ease: Easing | Easing[] }) => Variants
> = {
  wordsPullUp: ({ duration, ease }) => ({
    hidden: { opacity: 0, y: "100%" },
    visible: { opacity: 1, y: "0%", transition: { duration, ease } },
  }),
  blurIn: ({ duration, ease }) => ({
    hidden: { opacity: 0, filter: "blur(8px)", y: 12 },
    visible: { opacity: 1, filter: "blur(0px)", y: 0, transition: { duration, ease } },
  }),
  fadeIn: ({ duration, ease }) => ({
    hidden: { opacity: 0 },
    visible: { opacity: 1, transition: { duration, ease } },
  }),
  charsStagger: ({ ease }) => ({
    hidden: { opacity: 0, y: 16, scale: 0.8 },
    visible: { opacity: 1, y: 0, scale: 1, transition: { duration: 0.35, ease } },
  }),
  maskReveal: ({ duration, ease }) => ({
    hidden: { opacity: 0, y: 20 },
    visible: { opacity: 1, y: 0, transition: { duration, ease } },
  }),
  none: () => ({
    hidden: {},
    visible: {},
  }),
};

export function getTextItemVariants(
  preset: TextAnimationPreset = "wordsPullUp",
  options?: AnimationTransitionOptions,
): Variants {
  const duration = options?.duration ?? 0.45;
  const ease = options?.ease ?? defaultTransitionConfig.ease;

  const getVariant = textVariantsMap[preset];
  return getVariant({ duration, ease });
}
