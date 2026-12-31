'use client';

import { useState } from 'react';

import { SquarePen } from 'lucide-react';
import { toast } from 'sonner';

import CustomConfirmDialog from '@/components/custom/custom-confirm-dialog';
import { Button } from '@/components/ui/button';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';

import { useChatStore } from '../store';

type CustomNewChatProps = {
  hasOpenDrafts: boolean;
  onCleared: () => void;
};

const CustomNewChat = ({ hasOpenDrafts, onCleared }: CustomNewChatProps) => {
  const [isConfirming, setIsConfirming] = useState(false);
  const clear = useChatStore((state) => state.clear);

  const startOver = () => {
    clear();
    onCleared();
    toast.info('Started a new chat', { description: 'Saved drafts stay in your budgets.' });
  };

  const handleClick = () => {
    if (hasOpenDrafts) {
      setIsConfirming(true);
      return;
    }
    startOver();
  };

  return (
    <>
      <Tooltip>
        <TooltipTrigger
          render={
            <Button
              variant="ghost"
              aria-label="Start a new chat"
              className="size-12 shrink-0 rounded-xl text-foreground"
              onClick={handleClick}
            />
          }
        >
          <SquarePen aria-hidden="true" className="size-6" />
        </TooltipTrigger>
        <TooltipContent>Start a new chat</TooltipContent>
      </Tooltip>
      <CustomConfirmDialog
        open={isConfirming}
        onOpenChange={setIsConfirming}
        title="Start a new chat?"
        description="The drafts you have not saved will be cleared. Saved ones stay in your budgets."
        confirmLabel="Clear drafts"
        onConfirm={startOver}
      />
    </>
  );
};

export default CustomNewChat;
