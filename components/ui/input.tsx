// Adapted from shadcn/ui Input (MIT)
import * as React from "react";
import { cn } from "@/components/utils";
export function Input({
  className,
  type,
  ...props
}: React.ComponentProps<"input">) {
  return (
    <input
      type={type}
      data-slot="input"
      className={cn(
        "flex h-10 w-full min-w-0 rounded-md border bg-transparent px-3 py-1 text-base shadow-xs transition-colors disabled:pointer-events-none disabled:opacity-50 md:text-sm focus-visible:ring-2",
        className,
      )}
      {...props}
    />
  );
}
