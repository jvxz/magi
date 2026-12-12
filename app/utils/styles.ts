import type { VariantProps } from 'tailwind-variants'

// @unocss-include
export const interactionStates = tv({
  base: 'cursor-pointer text-start outline-none select-none focus-visible:(ring-ring/40 ring-[3px]) disabled:(pointer-events-none opacity-50 cursor-not-allowed)',
})

const interactiveGhostVariantClass =
  'text-muted-foreground border border-transparent hover:(bg-secondary text-foreground) data-[highlighted]:(bg-secondary text-foreground) data-[state=open]:(bg-secondary text-foreground)'
export const interactiveBase = tv({
  base: [
    interactionStates(),
    'font-medium shrink-0 gap-2 rounded text-base whitespace-nowrap outline-none  disabled:(opacity-50 cursor-not-allowed pointer-events-none caret-transparent) underline-offset-4 [&_svg]:pointer-events-none transition-transform duration-75',
  ],
  compoundVariants: [
    {
      class: 'h-fit py-0',
      variant: 'link',
    },
    {
      class: 'h-fit p-0',
      variant: 'ghost-inline',
    },
  ],
  variants: {
    size: {
      default: 'h-8 px-2.5 py-0.75 text-sm',
      icon: 'aspect-square size-8',
      'icon-sm': 'aspect-square size-7 text-xs',
      'icon-xs': 'aspect-square size-6 text-xs',
      lg: 'h-10 px-5 text-base text-base',
      sm: 'h-7 px-2.5 py-1 text-xs',
    },
    variant: {
      danger: 'bg-danger border border-transparent hover:(bg-danger-hover) text-danger-foreground',
      default: 'bg-primary text-primary-foreground border border-transparent',
      ghost: interactiveGhostVariantClass,
      'ghost-inline': 'text-muted-foreground hover:text-foreground data-[state=open]:text-foreground',
      'ghost-raised': [
        interactiveGhostVariantClass,
        'hover:(bg-surface-raised-hover text-foreground) data-[highlighted]:(bg-surface-raised-hover text-foreground) data-[state=open]:(bg-surface-raised-hover text-foreground)',
      ],
      link: 'text-foreground px-2.5 -mx-2.5 underline-offset-4 hover:underline data-[state=open]:underline',
      outline:
        'text-muted-foreground border-border/90 hover:(text-foreground bg-secondary border-border-strong) focus-visible:(text-foreground bg-secondary border-border-strong) data-[state=open]:(text-foreground bg-secondary border-border-strong) border bg-transparent',
      soft: 'bg-secondary border-secondary-border text-muted-foreground border hover:(text-foreground border-secondary-border-strong) focus-visible:(text-foreground border-secondary-border-strong) data-[state=open]:(text-foreground border-secondary-border-strong)',
      'soft-raised':
        'bg-surface-top border-surface-top-hover text-muted-foreground border hover:(text-foreground border-border-strong) focus-visible:(text-foreground border-border-strong) data-[state=open]:(text-foreground border-border-strong)',
    },
  },
})

export const staticBase = tv({
  base: 'rounded focus-visible:outline-none disabled:pointer-events-none disabled:opacity-50',
  defaultVariants: {
    spacing: 'default',
    variant: 'default',
  },
  variants: {
    spacing: {
      default: 'p-2.5 gap-2',
      lg: 'p-4 gap-4',
    },
    variant: {
      danger: 'bg-surface border-danger border [&>svg]:text-current',
      default: 'bg-surface border text-surface-foreground',
      raised: 'bg-surface-raised border text-surface-foreground',
      top: 'bg-surface-top border border-border-strong text-surface-foreground',
    },
  },
})
export type StaticVariants = VariantProps<typeof staticBase>

export const popoverContentBase = tv({
  base: [
    'z-popover min-w-52 overflow-hidden font-medium',
    'origin-[var(--reka-popper-transform-origin,top_right)]',
    'data-[state=open]:(animate-in fade-in-0 zoom-in-96 ease-snappy)',
  ],
  defaultVariants: {
    spacing: 'default',
    variant: 'default',
  },
  extend: staticBase,
  variants: {
    spacing: {
      default: 'p-1',
    },
    variant: {
      default: 'popover-edge shadow-popover',
      raised: '',
    },
  },
})

export const popoverItemBase = tv({
  base: 'rounded-sm duration-0 relative flex shadow-none cursor-default items-center text-sm outline-hidden transition-all select-none focus-visible:ring-0 data-[disabled]:pointer-events-none data-[disabled]:opacity-50 data-[inset]:pl-8 [&_svg]:pointer-events-none [&_svg]:shrink-0',
  defaultVariants: {
    size: 'default',
    variant: 'ghost',
  },
  extend: interactiveBase,
  variants: {
    size: {
      default: 'p-1 px-2',
    },
    variant: {
      danger: 'text-danger bg-transparent hover:bg-transparent focus:bg-danger-hover',
      ghost: 'text-foreground focus:bg-secondary-raised',
    },
  },
})
export type PopoverItemVariants = VariantProps<typeof popoverItemBase>

export const tooltipContentBase = tv({
  base: [
    popoverContentBase({ variant: 'raised' }),
    'will-change-transform relative overflow-visible min-w-fit will-change-opacity border-border-strong bg-surface-top z-tooltip p-0 px-3 py-1.5 text-sm text-balance font-medium',
  ],
})

export const overlayStyles =
  'duration-75 data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 fixed inset-0 z-overlay bg-overlay'

export const inputStyles = tv({
  base: [
    staticBase({ variant: 'default' }),
    interactiveBase({ size: 'default' }),
    'w-full cursor-text border-border font-normal truncate placeholder:(font-medium text-muted-foreground) focus-visible:(border-border-strong ring-0) has-focus-visible:(border-border-strong ring-0) text-sm',
  ],
  variants: {
    variant: {
      default: 'bg-surface',
      raised: 'bg-surface-raised',
      top: 'bg-surface-top border-border-strong',
    },
  },
})
export type InputVariants = VariantProps<typeof inputStyles>

export const dialogStyles = tv({
  base: [
    'fixed top-[50%] left-[50%] z-dialog flex flex-col translate-x-[-50%] translate-y-[-50%] data-[state=open]:(animate-in fade-in-0 zoom-in-95 slide-in-from-bottom-2 animate-in fade-in-0) data-[state=closed]:(animate-out fade-out-0) group/dialog',
    'w-full',
  ],
  defaultVariants: { size: 'default', variant: 'default' },
  extend: staticBase,
  variants: {
    size: {
      default: 'max-w-[calc(100%-2rem)] max-h-[calc(100%-2rem)] sm:max-w-lg',
      lg: 'h-full max-h-[calc(100%-2rem)] md:(border rounded max-w-352 max-h-90%) sm:max-w-full',
      md: 'h-full max-h-192 sm:max-w-256',
      sm: 'h-full max-h-176 sm:max-w-160',
    },
    // override spacing inherited from staticBase
    spacing: { default: 'p-5 gap-4' },
  },
})
export type DialogVariants = VariantProps<typeof dialogStyles>

export const dialogHeaderStyles = tv({
  base: ['gap-1 mb-4 shrink-0 text-center sm:text-left flex flex-col'],
  defaultVariants: { variant: 'default' },
  variants: {
    variant: {
      bordered: 'border-b',
      default: '',
    },
  },
})
export type DialogHeaderVariants = VariantProps<typeof dialogHeaderStyles>
