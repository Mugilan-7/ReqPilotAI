import { forwardRef, useRef, type ButtonHTMLAttributes, type ReactNode } from 'react'
import { Slot } from '@radix-ui/react-slot'
import { cva, type VariantProps } from 'class-variance-authority'
import { motion } from 'framer-motion'
import { cn } from '@/lib/utils'

const buttonVariants = cva(
  'inline-flex items-center justify-center whitespace-nowrap rounded-lg text-sm font-medium transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 select-none active:scale-[0.97]',
  {
    variants: {
      variant: {
        default: 'bg-primary text-primary-foreground shadow hover:bg-primary/90',
        destructive: 'bg-destructive text-destructive-foreground shadow-sm hover:bg-destructive/90',
        outline:
          'border border-input bg-background shadow-sm hover:bg-accent hover:text-accent-foreground',
        secondary: 'bg-secondary text-secondary-foreground shadow-sm hover:bg-secondary/80',
        ghost: 'hover:bg-accent hover:text-accent-foreground',
        link: 'text-primary underline-offset-4 hover:underline',
        gradient:
          'relative overflow-hidden bg-gradient-to-r from-purple-600 to-blue-500 text-white shadow-lg shadow-purple-500/25 hover:shadow-purple-500/40 hover:shadow-xl before:absolute before:inset-0 before:bg-gradient-to-r before:from-purple-500 before:to-blue-400 before:opacity-0 hover:before:opacity-100 before:transition-opacity before:duration-300',
      },
      size: {
        default: 'h-10 px-5 py-2',
        sm: 'h-8 px-3 text-xs',
        lg: 'h-12 px-8 text-base',
        xl: 'h-14 px-10 text-lg',
        icon: 'h-10 w-10',
      },
    },
    defaultVariants: {
      variant: 'default',
      size: 'default',
    },
  },
)

export interface ButtonProps
  extends ButtonHTMLAttributes<HTMLButtonElement>, VariantProps<typeof buttonVariants> {
  asChild?: boolean
  magnetic?: boolean
}

function MagneticWrapper({ children, magnetic }: { children: ReactNode; magnetic?: boolean }) {
  const ref = useRef<HTMLDivElement>(null)

  if (!magnetic) return <>{children}</>

  return (
    <motion.div
      ref={ref}
      className="inline-block"
      whileHover={{ scale: 1.02 }}
      onMouseMove={(e) => {
        if (!ref.current) return
        const rect = ref.current.getBoundingClientRect()
        const x = e.clientX - rect.left - rect.width / 2
        const y = e.clientY - rect.top - rect.height / 2
        ref.current.style.transform = `translate(${x * 0.15}px, ${y * 0.15}px)`
      }}
      onMouseLeave={() => {
        if (!ref.current) return
        ref.current.style.transform = 'translate(0px, 0px)'
      }}
      transition={{ type: 'spring', stiffness: 300, damping: 20 }}
    >
      {children}
    </motion.div>
  )
}

const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, asChild = false, magnetic, ...props }, ref) => {
    const Comp = asChild ? Slot : 'button'
    return (
      <MagneticWrapper magnetic={magnetic}>
        <Comp className={cn(buttonVariants({ variant, size, className }))} ref={ref} {...props} />
      </MagneticWrapper>
    )
  },
)
Button.displayName = 'Button'

export { Button, buttonVariants }
