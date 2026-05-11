import { cn } from "@/lib/utils"
import { type ReactNode, forwardRef } from "react"

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "default" | "ghost" | "outline" | "glass" | "gradient"
  size?: "sm" | "md" | "lg" | "icon"
  children: ReactNode
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant = "default", size = "md", children, ...props }, ref) => {
    return (
      <button
        ref={ref}
        className={cn(
          "inline-flex items-center justify-center gap-2 rounded-lg font-medium transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500 disabled:pointer-events-none disabled:opacity-50",
          size === "sm" && "h-8 px-3 text-xs",
          size === "md" && "h-10 px-4 text-sm",
          size === "lg" && "h-12 px-6 text-base",
          size === "icon" && "h-10 w-10",
          variant === "default" && "bg-violet-600 text-white hover:bg-violet-700 hover:shadow-lg hover:shadow-violet-500/25",
          variant === "ghost" && "hover:bg-white/10",
          variant === "outline" && "border border-border bg-transparent hover:bg-white/5",
          variant === "glass" && "glass text-foreground hover:bg-white/10",
          variant === "gradient" && "bg-gradient-to-r from-violet-600 to-pink-500 text-white hover:opacity-90 hover:shadow-lg hover:shadow-violet-500/25",
          className
        )}
        {...props}
      >
        {children}
      </button>
    )
  }
)
Button.displayName = "Button"
