import * as React from "react"

import { cn } from "@/lib/utils"

function Textarea({ className, ...props }: React.ComponentProps<"textarea">) {
  return (
    <textarea
      data-slot="textarea"
      className={cn(
        "flex w-full min-h-[120px] rounded-[10px] border border-sr-border bg-transparent px-4 py-3 text-[13.5px] text-sr-text transition-colors outline-none placeholder:text-sr-text/40 focus-visible:border-sr-text/30 disabled:cursor-not-allowed disabled:opacity-50 resize-none",
        className
      )}
      {...props}
    />
  )
}

export { Textarea }
