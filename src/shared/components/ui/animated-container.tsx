"use client";

import { motion } from "motion/react";
import React, { useMemo, type ElementType, type JSX } from "react";

import {
  defaultViewportConfig,
  getContainerVariants,
} from "../../config/animation";
import type { AnimatedContainerProps } from "../../types/animation";

export function AnimatedContainer<T extends ElementType = "div">({
  as,
  preset = "fadeUp",
  viewport,
  transition,
  delay,
  duration,
  staggerDelay,
  className,
  children,
  ...props
}: AnimatedContainerProps<T>): JSX.Element {
  const variants = useMemo(
    () =>
      getContainerVariants(preset, {
        delay,
        duration,
        staggerDelay,
        ...transition,
      }),
    [preset, delay, duration, staggerDelay, transition],
  );

  const mergedViewport = useMemo(
    () => ({
      ...defaultViewportConfig,
      ...viewport,
    }),
    [viewport],
  );

  const sharedProps = {
    initial: "hidden" as const,
    whileInView: "visible" as const,
    viewport: mergedViewport,
    variants,
    className,
  };

  if (as === "section") {
    return <motion.section {...sharedProps} {...props}>{children}</motion.section>;
  }
  if (as === "article") {
    return <motion.article {...sharedProps} {...props}>{children}</motion.article>;
  }
  if (as === "ul") {
    return <motion.ul {...sharedProps} {...props}>{children}</motion.ul>;
  }
  if (as === "ol") {
    return <motion.ol {...sharedProps} {...props}>{children}</motion.ol>;
  }
  if (as === "li") {
    return <motion.li {...sharedProps} {...props}>{children}</motion.li>;
  }
  if (as === "span") {
    return <motion.span {...sharedProps} {...props}>{children}</motion.span>;
  }
  if (as === "header") {
    return <motion.header {...sharedProps} {...props}>{children}</motion.header>;
  }
  if (as === "footer") {
    return <motion.footer {...sharedProps} {...props}>{children}</motion.footer>;
  }
  if (as === "nav") {
    return <motion.nav {...sharedProps} {...props}>{children}</motion.nav>;
  }

  return (
    <motion.div {...sharedProps} {...props}>
      {children}
    </motion.div>
  );
}
