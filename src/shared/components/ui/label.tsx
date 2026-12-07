import { cn } from "cn";
import * as React from "react";
import type { JSX } from "react";

export type LabelProps = React.ComponentProps<"label">;

export function Label({ className, ...props }: LabelProps): JSX.Element {
  return (
    // eslint-disable-next-line jsx-a11y/label-has-associated-control -- Base label component associates with control via htmlFor or nesting
    <label
      className={cn(
        "text-xs font-medium text-foreground leading-none select-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70",
        className,
      )}
      {...props}
    />
  );
}
