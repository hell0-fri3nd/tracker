'use client';

import { type ChangeEvent, type FormEvent, type KeyboardEvent, type RefObject, useState } from 'react';

import { ArrowUp, ImagePlus } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';

import { askSchema, IMAGE_TYPES, imageSchema, MAX_MESSAGE_LENGTH } from '../schemas';
import CustomAttachedImage from './custom-attached-image';

const COMPOSER_ID = 'kallen-message';
const ERROR_ID = 'kallen-message-error';
const COUNT_FROM = MAX_MESSAGE_LENGTH - 100;

type CustomChatComposerProps = {
  text: string;
  onTextChange: (text: string) => void;
  isPending: boolean;
  onSend: (text: string, image: File | null) => void;
  textRef: RefObject<HTMLTextAreaElement | null>;
  fileRef: RefObject<HTMLInputElement | null>;
};

const CustomChatComposer = ({
  text,
  onTextChange,
  isPending,
  onSend,
  textRef,
  fileRef,
}: CustomChatComposerProps) => {
  const [image, setImage] = useState<File | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handlePick = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;

    const parsed = imageSchema.safeParse(file);
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? null);
      return;
    }
    setError(null);
    setImage(parsed.data);
  };

  const handleSubmit = (event?: FormEvent) => {
    event?.preventDefault();
    if (isPending) return;

    const parsed = askSchema.safeParse({ text, image, isScoldingOn: 'true' });
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? null);
      return;
    }
    setError(null);
    onSend(text, image);
    onTextChange('');
    setImage(null);
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    if (event.key !== 'Enter' || event.shiftKey || event.nativeEvent.isComposing) return;
    event.preventDefault();
    handleSubmit();
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="flex flex-col gap-2 rounded-2xl border border-input bg-card p-1.5 has-focus-visible:border-foreground"
    >
      {image ? <CustomAttachedImage name={image.name} onRemove={() => setImage(null)} /> : null}
      <div className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-end gap-1.5">
        <input
          ref={fileRef}
          type="file"
          accept={IMAGE_TYPES.join(',')}
          className="sr-only"
          tabIndex={-1}
          aria-hidden="true"
          onChange={handlePick}
        />
        <Tooltip>
          <TooltipTrigger
            render={
              <Button
                type="button"
                variant="ghost"
                aria-label="Add an image"
                className="size-12 rounded-xl text-foreground"
                onClick={() => fileRef.current?.click()}
              />
            }
          >
            <ImagePlus aria-hidden="true" className="size-6" />
          </TooltipTrigger>
          <TooltipContent>Add a photo of a receipt, payslip or bill</TooltipContent>
        </Tooltip>
        <label htmlFor={COMPOSER_ID} className="sr-only">
          Message to K.A.L.L.E.N
        </label>
        <Textarea
          ref={textRef}
          id={COMPOSER_ID}
          value={text}
          rows={1}
          maxLength={MAX_MESSAGE_LENGTH + 200}
          placeholder="Tell me what you spent, or ask"
          aria-invalid={Boolean(error)}
          aria-describedby={error ? ERROR_ID : undefined}
          className="max-h-40 min-h-12 resize-none border-0 bg-transparent px-2 py-3 text-base shadow-none focus-visible:ring-0 md:text-base dark:bg-transparent"
          onChange={(event) => onTextChange(event.target.value)}
          onKeyDown={handleKeyDown}
        />
        <Tooltip>
          <TooltipTrigger
            render={
              <Button
                type="submit"
                aria-label={isPending ? 'Sending' : 'Send'}
                aria-disabled={isPending}
                className="size-12 rounded-xl active:scale-95 aria-disabled:opacity-50 motion-reduce:active:scale-100"
              />
            }
          >
            <ArrowUp aria-hidden="true" className="size-6" />
          </TooltipTrigger>
          <TooltipContent>Send (Enter). New line: Shift + Enter</TooltipContent>
        </Tooltip>
      </div>
      {error ? (
        <p id={ERROR_ID} role="alert" className="px-2 pb-1.5 text-sm text-destructive">
          {error}
        </p>
      ) : null}
      {text.length > COUNT_FROM ? (
        <p
          aria-live="polite"
          className={
            text.length > MAX_MESSAGE_LENGTH
              ? 'px-2 pb-1.5 text-sm text-destructive tabular-nums'
              : 'px-2 pb-1.5 text-sm text-muted-foreground tabular-nums'
          }
        >
          {text.length.toLocaleString('en-PH')} of {MAX_MESSAGE_LENGTH.toLocaleString('en-PH')} characters
        </p>
      ) : null}
    </form>
  );
};

export default CustomChatComposer;
