'use client';

import { type ReactNode, useEffect, useRef, useState } from 'react';

import { X } from 'lucide-react';

import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from '@/components/ui/dialog';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';
import { useKeyboardInset } from '@/lib/use-keyboard-inset';
import { cn } from '@/lib/utils';

import { DialogHeaderSlotContext } from './dialog-header-slot';
import { ICON_BUTTON_CLASSES } from './icon-button-classes';

type CustomDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  description?: string;
  children: ReactNode;
  isFullScreenOnPhone?: boolean;
  initialFocusId?: string;
};

const CustomDialog = ({
  open,
  onOpenChange,
  title,
  description,
  children,
  isFullScreenOnPhone = false,
  initialFocusId,
}: CustomDialogProps) => {
  const keyboardInset = useKeyboardInset(open);
  const popupRef = useRef<HTMLDivElement>(null);
  const openerRef = useRef<HTMLElement | null>(null);
  const [headerSlot, setHeaderSlot] = useState<HTMLElement | null>(null);

  useEffect(() => {
    if (open) return;
    const remember = (event: FocusEvent) => {
      if (!(event.target instanceof HTMLElement)) return;
      if (popupRef.current?.contains(event.target)) return;
      openerRef.current = event.target;
    };
    document.addEventListener('focusin', remember);
    return () => document.removeEventListener('focusin', remember);
  }, [open]);

  return (
    <Dialog open={open} onOpenChange={(isOpen) => onOpenChange(isOpen)}>
      <DialogContent
        ref={popupRef}
        showCloseButton={false}
        style={{ paddingBottom: keyboardInset }}
        initialFocus={
          initialFocusId ? () => document.getElementById(initialFocusId) ?? true : undefined
        }
        finalFocus={() => (openerRef.current?.isConnected ? openerRef.current : true)}
        className={cn(
          'group/dialog top-auto bottom-0 left-0 flex max-h-11/12 max-w-none translate-x-0 translate-y-0 flex-col gap-0 overflow-hidden rounded-t-2xl rounded-b-none p-0 text-base duration-200 motion-reduce:animate-none sm:max-w-none',
          'data-closed:slide-out-to-bottom data-open:slide-in-from-bottom md:data-closed:slide-out-to-bottom-4 md:data-open:slide-in-from-bottom-4',
          'md:top-1/2 md:bottom-auto md:left-1/2 md:max-w-lg md:-translate-x-1/2 md:-translate-y-1/2 md:rounded-2xl',
          'data-nested-dialog-open:brightness-50',
          'md:has-data-[dialog-width=wide]:max-w-3xl',
          isFullScreenOnPhone && 'h-dvh max-h-dvh rounded-none md:h-auto md:max-h-11/12',
        )}
      >
        <div className="flex flex-col gap-1 pt-4 pr-18 pb-3 pl-4 group-has-[[data-dialog-slot]:not(:empty)]/dialog:pr-52 md:pt-6 md:pb-4 md:pl-6">
          <DialogTitle className="flex min-h-12 items-center text-lg font-semibold wrap-anywhere">
            {title}
          </DialogTitle>
          {description ? <DialogDescription>{description}</DialogDescription> : null}
        </div>
        <DialogHeaderSlotContext value={headerSlot}>
          <div className="min-h-0 flex-1 scroll-pb-28 overflow-y-auto px-4 pt-1 pb-[max(1.5rem,env(safe-area-inset-bottom))] md:px-6">{children}</div>
        </DialogHeaderSlotContext>
        <div
          ref={setHeaderSlot}
          data-dialog-slot=""
          className="absolute top-4 right-14 flex items-center empty:hidden md:top-6 md:right-16"
        />
        <Tooltip>
          <TooltipTrigger
            render={
              <DialogClose
                render={
                  <Button
                    variant="ghost"
                    aria-label="Close"
                    className={cn('absolute top-4 right-1 md:top-6 md:right-3', ICON_BUTTON_CLASSES)}
                  />
                }
              />
            }
          >
            <X className="size-6" />
          </TooltipTrigger>
          <TooltipContent>Close</TooltipContent>
        </Tooltip>
      </DialogContent>
    </Dialog>
  );
};

export default CustomDialog;
