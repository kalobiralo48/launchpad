import type { Easing } from "motion/react";
import type { ElementType, ReactNode } from "react";

export type ContainerAnimationPreset =
  | "fadeUp"
  | "fadeDown"
  | "fadeIn"
  | "slideLeft"
  | "slideRight"
  | "scaleUp"
  | "blurReveal"
  | "stagger"
  | "none";

export type TextAnimationPreset =
  | "wordsPullUp"
  | "blurIn"
  | "fadeIn"
  | "charsStagger"
  | "maskReveal"
  | "none";

export type TextSplitMode = "words" | "chars" | "none";

export interface AnimationViewportOptions {
  once?: boolean;
  amount?: "some" | "all" | number;
  margin?: string;
}

export interface AnimationTransitionOptions {
  duration?: number;
  delay?: number;
  staggerDelay?: number;
  ease?: Easing | Easing[];
}

export interface AnimatedContainerBaseProps {
  preset?: ContainerAnimationPreset;
  viewport?: AnimationViewportOptions;
  transition?: AnimationTransitionOptions;
  delay?: number;
  duration?: number;
  staggerDelay?: number;
  className?: string;
  children?: ReactNode;
}

export type AnimatedContainerProps<T extends ElementType = "div"> = {
  as?: T;
} & AnimatedContainerBaseProps &
  Omit<React.ComponentPropsWithoutRef<T>, keyof AnimatedContainerBaseProps | "as">;

export interface AnimatedTextBaseProps {
  preset?: TextAnimationPreset;
  split?: TextSplitMode;
  viewport?: AnimationViewportOptions;
  transition?: AnimationTransitionOptions;
  delay?: number;
  duration?: number;
  staggerDelay?: number;
  className?: string;
  children: string;
}

export type AnimatedTextProps<T extends ElementType = "p"> = {
  as?: T;
} & AnimatedTextBaseProps &
  Omit<React.ComponentPropsWithoutRef<T>, keyof AnimatedTextBaseProps | "as">;
