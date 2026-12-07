import { cn } from "cn"
import type * as React from "react"

export interface AspectRatioProps extends React.ComponentProps<"div"> {
  ratio: number
}

function AspectRatio({
  ratio,
  className,
  style,
  ...props
}: AspectRatioProps): React.JSX.Element {
  return (
    <div
      data-slot="aspect-ratio"
      style={{
        ...style,
        aspectRatio: `${ratio}`,
      }}
      className={cn("relative", className)}
      {...props}
    />
  )
}

export { AspectRatio }
