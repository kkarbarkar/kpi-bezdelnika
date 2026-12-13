import * as React from "react"
import { cva } from "class-variance-authority";
import { cn } from "@/lib/utils"
import { Slot } from "radix-ui"

// Доработано под DESIGN.md: все кнопки — пилюли высотой 44, label-lg 15/600,
// фокус — кольцо 3 px primary 40% с отступом 2 px, неактивная — прозрачность 40%.
const buttonVariants = cva(
  "inline-flex shrink-0 items-center justify-center gap-2 rounded-full text-[15px] font-semibold whitespace-nowrap transition-[color,background-color,border-color,box-shadow,scale] duration-150 outline-none motion-safe:active:scale-[0.96] focus-visible:ring-[3px] focus-visible:ring-ring/40 focus-visible:ring-offset-2 focus-visible:ring-offset-background disabled:pointer-events-none disabled:opacity-40 aria-invalid:ring-destructive/20 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-5",
  {
    variants: {
      variant: {
        // button-increment (+1) — графит
        default: "bg-ink text-on-ink hover:bg-ink-hover",
        // button-primary — жёлтый, одно главное действие на экране
        accent: "bg-sunny text-on-sunny hover:bg-sunny-hover",
        // button-decrement (−1) — белая пилюля с рамкой 1 px; неактивная — 60%, а не 40%
        white: "border border-border bg-card text-foreground hover:bg-card/70 disabled:opacity-60",
        // button-destructive
        destructive: "bg-destructive text-white hover:bg-destructive/90",
        // button-secondary («Отмена») — белая с рамкой
        outline: "border border-border bg-card text-foreground hover:bg-accent",
        secondary: "bg-secondary text-secondary-foreground hover:bg-secondary/80",
        // button-icon (×)
        ghost: "text-muted-foreground hover:bg-card/70 hover:text-foreground",
        // button-link — серый текст с подчёркиванием (используется с size="inline")
        link: "text-sm font-normal text-muted-foreground underline underline-offset-4 hover:text-foreground",
      },
      size: {
        default: "h-11 px-5 has-[>svg]:px-4",
        sm: "h-9 gap-1.5 px-4 has-[>svg]:px-3",
        lg: "h-12 px-6 has-[>svg]:px-5",
        icon: "size-10",
        "icon-sm": "size-8",
        "icon-lg": "size-11",
        // для ссылок: без высоты и отступов
        inline: "h-auto rounded-sm p-0",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
)

function Button({
  className,
  variant = "default",
  size = "default",
  asChild = false,
  ...props
}) {
  const Comp = asChild ? Slot.Root : "button"

  return (
    <Comp
      data-slot="button"
      data-variant={variant}
      data-size={size}
      className={cn(buttonVariants({ variant, size, className }))}
      {...props}
    />
  )
}

export { Button, buttonVariants }
