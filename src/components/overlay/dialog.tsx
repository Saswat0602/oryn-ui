"use client"

import * as React from "react"
import { X } from "../../icons"
import { cn } from "../../lib/utils"
import { Portal } from "../../lib/portal"
import { Slot } from "../../lib/slot"
import { Presence } from "../../primitives/presence"
import { tokens } from "../../theme/tokens"
import { overlayStack, OverlayScopeContext, useOverlayLayer } from "../../primitives/overlay-stack"
import { useControllableState } from "../../lib/use-controllable-state"

interface DialogContextValue {
  open: boolean
  setOpen: (open: boolean) => void
  titleId: string
  descriptionId: string
  triggerRef: React.MutableRefObject<HTMLElement | null>
}

const DialogContext = React.createContext<DialogContextValue | null>(null)

export function useDialogContext() {
  const context = React.useContext(DialogContext)
  if (!context) {
    throw new Error("Dialog compound components must be used within a Dialog")
  }
  return context
}

export interface DialogProps {
  children?: React.ReactNode
  open?: boolean
  defaultOpen?: boolean
  onOpenChange?: (open: boolean) => void
}

export const Dialog: React.FC<DialogProps> = ({
  children,
  open: controlledOpen,
  defaultOpen = false,
  onOpenChange,
}) => {
  const [open, setOpen] = useControllableState<boolean>({
    prop: controlledOpen,
    defaultProp: defaultOpen,
    onChange: onOpenChange,
  })

  const triggerRef = React.useRef<HTMLElement | null>(null)
  const uniqueId = React.useId()
  const titleId = `dialog-title-${uniqueId}`
  const descriptionId = `dialog-desc-${uniqueId}`

  return (
    <DialogContext.Provider
      value={{
        open,
        setOpen,
        titleId,
        descriptionId,
        triggerRef,
      }}
    >
      {children}
    </DialogContext.Provider>
  )
}

export interface DialogTriggerProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  asChild?: boolean
}

export const DialogTrigger = React.forwardRef<HTMLElement, DialogTriggerProps>(
  ({ asChild = false, onClick, children, ...props }, forwardedRef) => {
    const { setOpen, triggerRef } = useDialogContext()
    const Comp = asChild ? Slot : "button"

    const handleClick = (e: React.MouseEvent<HTMLButtonElement>) => {
      onClick?.(e)
      if (!e.defaultPrevented) {
        setOpen(true)
      }
    }

    return (
      <Comp
        ref={(node: HTMLElement | null) => {
          triggerRef.current = node
          if (typeof forwardedRef === "function") forwardedRef(node)
          else if (forwardedRef) (forwardedRef as React.MutableRefObject<HTMLElement | null>).current = node
        }}
        type={asChild ? undefined : "button"}
        onClick={handleClick}
        {...props}
      >
        {children}
      </Comp>
    )
  }
)
DialogTrigger.displayName = "DialogTrigger"

export interface DialogPortalProps {
  children: React.ReactNode
}

export const DialogPortal: React.FC<DialogPortalProps> = ({ children }) => {
  const { open } = useDialogContext()
  return (
    <Presence present={open} exitDuration={tokens.motion.dialog.exitMs}>
      <Portal>{children}</Portal>
    </Presence>
  )
}

export interface DialogOverlayProps extends React.HTMLAttributes<HTMLDivElement> {}

export const DialogOverlay = React.forwardRef<HTMLDivElement, DialogOverlayProps>(
  ({ className, onClick, ...props }, ref) => {
    const { open, setOpen, titleId } = useDialogContext()

    const handleClick = (e: React.MouseEvent<HTMLDivElement>) => {
      onClick?.(e)
      if (!e.defaultPrevented && overlayStack.isTop(titleId)) {
        setOpen(false)
      }
    }

    return (
      <div
        ref={ref}
        onClick={handleClick}
        data-state={open ? "open" : "closed"}
        className={cn(
          "fixed inset-0 z-50 bg-black/60 backdrop-blur-xs duration-200",
          "data-[state=open]:motion-safe:[animation:fadeIn_var(--oryn-motion-dialog-enter,180ms)_var(--oryn-motion-ease,ease-out)_both] data-[state=closed]:motion-safe:[animation:fadeOut_var(--oryn-motion-dialog-exit,140ms)_var(--oryn-motion-ease,ease-out)_both] data-[state=closed]:pointer-events-none",
          className
        )}
        {...props}
      />
    )
  }
)
DialogOverlay.displayName = "DialogOverlay"

export interface DialogCloseProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  asChild?: boolean
}

export const DialogClose = React.forwardRef<HTMLElement, DialogCloseProps>(
  ({ asChild = false, onClick, children, ...props }, forwardedRef) => {
    const { setOpen } = useDialogContext()
    const Comp = asChild ? Slot : "button"

    const handleClick = (e: React.MouseEvent<HTMLButtonElement>) => {
      onClick?.(e)
      if (!e.defaultPrevented) {
        setOpen(false)
      }
    }

    return (
      <Comp
        ref={(node: HTMLElement | null) => {
          if (typeof forwardedRef === "function") forwardedRef(node)
          else if (forwardedRef) (forwardedRef as React.MutableRefObject<HTMLElement | null>).current = node
        }}
        type={asChild ? undefined : "button"}
        onClick={handleClick}
        {...props}
      >
        {children}
      </Comp>
    )
  }
)
DialogClose.displayName = "DialogClose"

export interface DialogContentProps extends React.HTMLAttributes<HTMLDivElement> {
  showCloseButton?: boolean
}

export const DialogContent = React.forwardRef<HTMLDivElement, DialogContentProps>(
  ({ className, children, showCloseButton = true, ...props }, forwardedRef) => {
    const { open, setOpen, titleId, descriptionId, triggerRef } = useDialogContext()
    const { scope, setContent } = useOverlayLayer(titleId, open, () => setOpen(false), true, 50, triggerRef)
    const setRef = React.useCallback((node: HTMLDivElement | null) => {
      setContent(node)
      if (typeof forwardedRef === "function") forwardedRef(node)
      else if (forwardedRef) forwardedRef.current = node
    }, [forwardedRef, setContent])

    return (
      <DialogPortal>
        <DialogOverlay style={{ zIndex: scope.zIndex }} />
        <div
          ref={setRef}
          tabIndex={-1}
          role="dialog"
          aria-modal="true"
          aria-hidden={!open || undefined}
          aria-labelledby={props["aria-labelledby"] || titleId}
          aria-describedby={props["aria-describedby"] || descriptionId}
          data-state={open ? "open" : "closed"}
          className={cn(
            "fixed left-[50%] top-[50%] z-50 grid box-border w-[calc(100%-2rem)] max-w-lg translate-x-[-50%] translate-y-[-50%] gap-4 border border-border bg-card p-6 text-card-foreground shadow-2xl duration-200 rounded-2xl",
            "data-[state=open]:motion-safe:[animation:fadeIn_var(--oryn-motion-dialog-enter,180ms)_var(--oryn-motion-ease,ease-out)_both] data-[state=closed]:motion-safe:[animation:fadeOut_var(--oryn-motion-dialog-exit,140ms)_var(--oryn-motion-ease,ease-out)_both] data-[state=closed]:pointer-events-none",
            className
          )}
          {...props}
          style={{ zIndex: scope.zIndex + 1, ...props.style }}
        >
          <OverlayScopeContext.Provider value={scope}>{children}</OverlayScopeContext.Provider>
          {showCloseButton && (
            <button
              type="button"
              aria-label="Close dialog"
              onClick={() => setOpen(false)}
              className="absolute right-4 top-4 rounded-lg p-1 text-muted-foreground hover:text-foreground hover:bg-accent transition-colors focus:outline-none focus:ring-2 focus:ring-ring cursor-pointer disabled:pointer-events-none"
            >
              <X className="h-4 w-4" />
              <span className="sr-only">Close</span>
            </button>
          )}
        </div>
      </DialogPortal>
    )
  }
)
DialogContent.displayName = "DialogContent"

export interface DialogHeaderProps extends React.HTMLAttributes<HTMLDivElement> {}

export const DialogHeader = React.forwardRef<HTMLDivElement, DialogHeaderProps>(
  ({ className, ...props }, ref) => (
    <div
      ref={ref}
      className={cn("flex flex-col space-y-1.5 text-center sm:text-left", className)}
      {...props}
    />
  )
)
DialogHeader.displayName = "DialogHeader"

export interface DialogFooterProps extends React.HTMLAttributes<HTMLDivElement> {}

export const DialogFooter = React.forwardRef<HTMLDivElement, DialogFooterProps>(
  ({ className, ...props }, ref) => (
    <div
      ref={ref}
      className={cn(
        "flex flex-col-reverse sm:flex-row sm:justify-end sm:space-x-2 gap-2 sm:gap-0 mt-6",
        className
      )}
      {...props}
    />
  )
)
DialogFooter.displayName = "DialogFooter"

export interface DialogTitleProps extends React.HTMLAttributes<HTMLHeadingElement> {}

export const DialogTitle = React.forwardRef<HTMLHeadingElement, DialogTitleProps>(
  ({ className, id, ...props }, ref) => {
    const { titleId } = useDialogContext()
    return (
      <h2
        ref={ref}
        id={id || titleId}
        className={cn(
          "text-base font-semibold leading-none tracking-tight text-foreground",
          className
        )}
        {...props}
      />
    )
  }
)
DialogTitle.displayName = "DialogTitle"

export interface DialogDescriptionProps extends React.HTMLAttributes<HTMLParagraphElement> {}

export const DialogDescription = React.forwardRef<HTMLParagraphElement, DialogDescriptionProps>(
  ({ className, id, ...props }, ref) => {
    const { descriptionId } = useDialogContext()
    return (
      <p
        ref={ref}
        id={id || descriptionId}
        className={cn("text-xs text-muted-foreground leading-relaxed", className)}
        {...props}
      />
    )
  }
)
DialogDescription.displayName = "DialogDescription"

export const useDialog = () => {
  const context = React.useContext(DialogContext)
  if (context) {
    return {
      open: context.open,
      onOpenChange: context.setOpen,
    }
  }
  return {
    open: false,
    onOpenChange: () => {},
  }
}

export default Dialog
