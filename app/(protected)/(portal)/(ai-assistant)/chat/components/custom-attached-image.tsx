'use client';

import { Image as ImageIcon, X } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';

type CustomAttachedImageProps = {
  name: string;
  onRemove: () => void;
};

const CustomAttachedImage = ({ name, onRemove }: CustomAttachedImageProps) => (
  <div className="flex min-w-0 items-center gap-3 rounded-xl bg-muted py-0 pr-0 pl-3">
    <ImageIcon aria-hidden="true" className="size-5 shrink-0 text-muted-foreground" />
    <p className="min-w-0 flex-1 text-sm">
      <span className="block truncate" title={name}>
        {name}
      </span>
      <span className="block text-muted-foreground">Read once, then deleted</span>
    </p>
    <Tooltip>
      <TooltipTrigger
        render={
          <Button
            type="button"
            variant="ghost"
            aria-label={`Remove ${name}`}
            className="size-12 shrink-0 rounded-xl text-foreground"
            onClick={onRemove}
          />
        }
      >
        <X aria-hidden="true" className="size-5" />
      </TooltipTrigger>
      <TooltipContent>Remove image</TooltipContent>
    </Tooltip>
  </div>
);

export default CustomAttachedImage;
