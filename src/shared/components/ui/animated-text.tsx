"use client";

import { motion } from "motion/react";
import React, { useMemo, type ElementType, type JSX } from "react";

import {
  defaultViewportConfig,
  getTextItemVariants,
  getTextParentVariants,
} from "../../config/animation";
import type { AnimatedTextProps, TextSplitMode } from "../../types/animation";

function resolveSplitMode(preset?: string, split?: TextSplitMode): TextSplitMode {
  if (split) {
    return split;
  }
  if (preset === "charsStagger") {
    return "chars";
  }
  if (preset === "none" || preset === "fadeIn") {
    return "none";
  }
  return "words";
}

function renderMotionTextElement(
  as: unknown,
  props: Record<string, unknown>,
  children: React.ReactNode,
): JSX.Element {
  if (as === "h1") {
    return <motion.h1 {...props}>{children}</motion.h1>;
  }
  if (as === "h2") {
    return <motion.h2 {...props}>{children}</motion.h2>;
  }
  if (as === "h3") {
    return <motion.h3 {...props}>{children}</motion.h3>;
  }
  if (as === "h4") {
    return <motion.h4 {...props}>{children}</motion.h4>;
  }
  if (as === "h5") {
    return <motion.h5 {...props}>{children}</motion.h5>;
  }
  if (as === "h6") {
    return <motion.h6 {...props}>{children}</motion.h6>;
  }
  if (as === "span") {
    return <motion.span {...props}>{children}</motion.span>;
  }
  if (as === "div") {
    return <motion.div {...props}>{children}</motion.div>;
  }

  return <motion.p {...props}>{children}</motion.p>;
}

export function AnimatedText<T extends ElementType = "p">({
  as,
  preset = "wordsPullUp",
  split,
  viewport,
  transition,
  delay,
  duration,
  staggerDelay,
  className,
  children,
  ...props
}: AnimatedTextProps<T>): JSX.Element {
  const activeSplit = resolveSplitMode(preset, split);

  const parentVariants = useMemo(
    () => getTextParentVariants(staggerDelay ?? (activeSplit === "chars" ? 0.02 : 0.04), delay ?? 0),
    [staggerDelay, activeSplit, delay],
  );

  const itemVariants = useMemo(
    () => getTextItemVariants(preset, { duration, ...transition }),
    [preset, duration, transition],
  );

  const mergedViewport = useMemo(
    () => ({
      ...defaultViewportConfig,
      ...viewport,
    }),
    [viewport],
  );

  const tokenList = useMemo(() => {
    if (activeSplit === "words") {
      return children
        .split(/\s+/)
        .filter(Boolean)
        .map((word, index) => ({
          key: `word_${word}_${String(index)}`,
          text: word,
        }));
    }
    if (activeSplit === "chars") {
      return Array.from(children).map((char, index) => ({
        key: `char_${char}_${String(index)}`,
        text: char,
      }));
    }
    return [{ key: "full", text: children }];
  }, [children, activeSplit]);

  if (activeSplit === "none") {
    return renderMotionTextElement(
      as,
      {
        initial: "hidden",
        whileInView: "visible",
        viewport: mergedViewport,
        variants: itemVariants,
        className,
        ...props,
      },
      children,
    );
  }

  return renderMotionTextElement(
    as,
    {
      initial: "hidden",
      whileInView: "visible",
      viewport: mergedViewport,
      variants: parentVariants,
      className,
      "aria-label": children,
      ...props,
    },
    tokenList.map((token, index) => (
      <span
        key={token.key}
        className="inline-block overflow-hidden align-bottom"
        aria-hidden="true"
      >
        <motion.span variants={itemVariants} className="inline-block">
          {token.text}
        </motion.span>
        {activeSplit === "words" && index < tokenList.length - 1 ? "\u00A0" : ""}
      </span>
    )),
  );
}
