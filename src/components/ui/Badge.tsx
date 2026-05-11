import { cn } from "@/lib/utils"
import type { ReactNode } from "react"

interface BadgeProps {
  children: ReactNode
  className?: string
  variant?: "default" | "outline" | "glass" | "gradient"
}

export function Badge({ children, className, variant = "default" }: BadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium transition-colors",
        variant === "default" && "bg-violet-500/15 text-violet-400",
        variant === "outline" && "border border-border text-muted-foreground",
        variant === "glass" && "glass text-foreground",
        variant === "gradient" && "bg-gradient-to-r from-violet-500/20 to-pink-500/20 text-violet-300 border border-violet-500/30",
        className
      )}
    >
      {children}
    </span>
  )
}
