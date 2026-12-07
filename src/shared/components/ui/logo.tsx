import Link from "next/link";
import React, { type JSX } from "react";

import { headerConfig } from "@/shared/config/header";
import { cn } from "@/shared/lib/utils";

export interface LogoProps {
  className?: string;
  title?: string;
  subtitle?: string;
  href?: string;
}

export function Logo({
  className,
  title = headerConfig.logo.title,
  subtitle = headerConfig.logo.subtitle,
  href = headerConfig.logo.href,
}: LogoProps): JSX.Element {
  return (
    <Link
      href={href}
      className={cn(
        "group inline-flex items-center gap-2.5 rounded-md transition-opacity hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2",
        className,
      )}
    >
      <div className="flex size-7 items-center justify-center rounded-lg transition-transform duration-200 group-hover:scale-105">
        <svg
          viewBox="0 0 28 24"
          className="size-6"
          aria-hidden="true"
        >
          <path d="M2 21L9.5 3H14.5L7 21H2Z" fill="var(--primary)" />
          <path d="M12.5 21L20 3H25L17.5 21H12.5Z" fill="var(--primary)" opacity="0.45" />
        </svg>
      </div>

      <div className="flex items-center gap-1.5">
        <span className="font-heading text-lg font-bold text-foreground">
          {title}
        </span>
        {subtitle ? (
          <span className="rounded-md bg-muted px-1.5 py-0.5 text-[10px] font-semibold tracking-wider text-muted-foreground uppercase">
            {subtitle}
          </span>
        ) : null}
      </div>
    </Link>
  );
}
