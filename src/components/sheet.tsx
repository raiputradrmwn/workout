"use client";

import { Dialog as DialogPrimitive } from "@base-ui/react/dialog";
import { X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogClose, DialogDescription, DialogOverlay, DialogPortal, DialogTitle } from "@/components/ui/dialog";

/** Bottom sheet on phones, centered dialog on larger screens. */
export function Sheet({
  open,
  onOpenChange,
  title,
  description,
  cat,
  children,
  footer,
  tall = false,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  description?: string;
  cat?: string;
  children: React.ReactNode;
  footer?: React.ReactNode;
  tall?: boolean;
}) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogPortal>
        <DialogOverlay className="bg-black/60 supports-backdrop-filter:backdrop-blur-none" />
        <DialogPrimitive.Popup
          data-cat={cat}
          className={`sheet-up fixed inset-x-0 bottom-0 z-50 mx-auto flex max-h-[92dvh] w-full max-w-lg flex-col rounded-t-3xl border bg-popover text-popover-foreground outline-none sm:inset-y-0 sm:my-auto sm:h-fit sm:max-h-[86dvh] sm:rounded-3xl ${
            tall ? "h-[92dvh] sm:h-[86dvh]" : ""
          }`}
        >
          <header className="flex items-start gap-3 px-5 pt-5 pb-3">
            <div className="min-w-0 flex-1">
              <DialogTitle className="display text-2xl">{title}</DialogTitle>
              {description && (
                <DialogDescription className="mt-1 text-sm text-muted-foreground">{description}</DialogDescription>
              )}
            </div>
            <DialogClose render={<Button variant="ghost" size="icon-tap" className="-mt-1 -mr-2 text-muted-foreground" />} aria-label="Close">
              <X className="size-5" strokeWidth={1.75} />
            </DialogClose>
          </header>
          <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-5 pb-5">{children}</div>
          {footer && (
            <footer className="border-t px-5 pt-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))]">{footer}</footer>
          )}
        </DialogPrimitive.Popup>
      </DialogPortal>
    </Dialog>
  );
}
