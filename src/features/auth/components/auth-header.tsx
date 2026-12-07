import React, { type JSX } from "react";

export interface AuthHeaderProps {
  title: string;
  description: string;
  brandName?: string;
}

export function AuthHeader({
  title,
  description,
  brandName = "Launchpad",
}: AuthHeaderProps): JSX.Element {
  return (
    <div className="mb-5 flex flex-col items-center justify-center text-center">
      <div className="mb-3 inline-flex items-center gap-2 text-foreground">
        <div className="flex size-7 items-center justify-center rounded-lg">
          <svg viewBox="0 0 28 24" className="size-6" aria-hidden="true">
            <path d="M2 21L9.5 3H14.5L7 21H2Z" fill="var(--primary)" />
            <path d="M12.5 21L20 3H25L17.5 21H12.5Z" fill="var(--primary)" opacity="0.45" />
          </svg>
        </div>
        <span className="font-secondary text-base font-bold tracking-tight text-foreground">
          {brandName}
        </span>
      </div>

      <h2 className="font-secondary text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
        {title}
      </h2>
      <p className="mt-2 max-w-sm text-xs text-muted-foreground leading-relaxed">
        {description}
      </p>
    </div>
  );
}
