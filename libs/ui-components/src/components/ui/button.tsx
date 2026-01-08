import * as React from "react"
import { Slot } from "@radix-ui/react-slot"
import { cva, type VariantProps } from "class-variance-authority"

import { cn } from "../../lib/utils"

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-md text-sm font-medium ring-offset-background transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0 active:scale-[0.98] transition-transform duration-150",
  {
    variants: {
      variant: {
        primary: "bg-[#375DFB] hover:bg-[#2d4ed7] text-white rounded-[10px] hover:shadow-[0px_1px_2px_0px_#375DFB14]",
        default: "bg-primary text-primary-foreground rounded-[10px] h-[40px] hover:bg-primary/90 hover:shadow-[0px_1px_2px_0px_#375DFB14]",
        destructive:
          "bg-destructive text-destructive-foreground rounded-[10px] hover:bg-destructive/90 hover:shadow-[0px_1px_2px_0px_#375DFB14]",
        outline:
          "border border-[#375DFB] text-[#375DFB] rounded-[10px] h-[40px] bg-background hover:text-[#2d4ed7] hover:border-[#2d4ed7] hover:shadow-[0px_1px_2px_0px_#375DFB14]",
        secondary:
          "bg-[#F6F8FA] border-2 border-transparent rounded-[10px] text-secondary-foreground hover:border-[#EAEEF1] hover:bg-secondary/80 hover:shadow-[0px_1px_2px_0px_#375DFB14]",
        secondaryoutline:
          "bg-transparent text-black border border-[#E2E4E9] rounded-[10px] hover:bg-transparent hover:shadow-[0px_1px_2px_0px_#5258660F] hover:text-[#2d4ed7] hover:border-[#2d4ed7]",
        ghost: "hover:bg-accent hover:text-accent-foreground",
        link: "text-primary underline-offset-4 hover:underline",
        danger: "bg-[#DF1C41] text-white rounded-[10px] hover:bg-[#b11230] hover:shadow-[0px_1px_2px_0px_#5258660F]"
      },
      size: {
        default: "h-[40px] px-4 py-2",
        sm: "h-9 rounded-md px-3",
        lg: "h-11 rounded-md px-8",
        icon: "h-10 w-10",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
)

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, asChild = false, ...props }, ref) => {
    const Comp = asChild ? Slot : "button"
    return (
      <Comp
        className={cn(buttonVariants({ variant, size, className }))}
        ref={ref}
        {...props}
      />
    )
  }
)
Button.displayName = "Button"

export { Button, buttonVariants }
