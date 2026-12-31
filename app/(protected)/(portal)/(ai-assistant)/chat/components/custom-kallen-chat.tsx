'use client';

import { useRef, useState } from 'react';

import type { PickerWallet } from '@/components/custom/custom-wallet-picker';

import type { ProposalSaveActions } from '../lib/save-actions';
import { useAskKallen } from '../lib/use-ask-kallen';
import { useChatStore } from '../store';
import CustomChatComposer from './custom-chat-composer';
import CustomChatIntro from './custom-chat-intro';
import CustomChatStatus from './custom-chat-status';
import CustomKallenMessage from './custom-kallen-message';
import CustomNewChat from './custom-new-chat';
import CustomProposalSlip from './custom-proposal-slip';
import CustomYourMessage from './custom-your-message';

const VARIANT_CLASSES = {
  page: {
    root: 'mx-auto flex w-full max-w-2xl flex-col gap-6',
    composer:
      'sticky bottom-24 z-10 bg-background pt-2 after:absolute after:inset-x-0 after:top-full after:h-24 after:bg-background md:bottom-6 md:after:h-6',
  },
  panel: {
    root: 'flex min-h-full w-full flex-col gap-6',
    composer: 'sticky bottom-0 z-10 mt-auto bg-background pt-2 pb-4',
  },
} as const;

type CustomKallenChatProps = {
  saveActions: ProposalSaveActions;
  wallets?: PickerWallet[];
  isScoldingOn?: boolean;
  variant?: keyof typeof VARIANT_CLASSES;
};

const CustomKallenChat = ({
  saveActions,
  wallets = [],
  isScoldingOn = true,
  variant = 'page',
}: CustomKallenChatProps) => {
  const messages = useChatStore((state) => state.messages);
  const proposals = useChatStore((state) => state.proposals);
  const [text, setText] = useState('');
  const endRef = useRef<HTMLDivElement>(null);
  const textRef = useRef<HTMLTextAreaElement>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  const showLatest = () => {
    requestAnimationFrame(() => {
      const isReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      endRef.current?.scrollIntoView({ block: 'end', behavior: isReduced ? 'auto' : 'smooth' });
    });
  };

  const { isPending, error, ask, retry } = useAskKallen(showLatest);

  const handleFill = (starter: string) => {
    setText(starter);
    requestAnimationFrame(() => {
      const field = textRef.current;
      field?.focus();
      field?.setSelectionRange(starter.length, starter.length);
    });
  };

  const hasOpenDrafts = Object.values(proposals).some(({ status }) => status === 'open');

  return (
    <div className={VARIANT_CLASSES[variant].root}>
      {messages.length === 0 ? (
        <CustomChatIntro
          isScoldingOn={isScoldingOn}
          hasWordmark={variant === 'page'}
          onFill={handleFill}
          onSend={(starter) => ask(starter, null)}
          onPickImage={() => fileRef.current?.click()}
        />
      ) : (
        <>
          <div className="flex min-h-12 items-center justify-between gap-4">
            <p className="text-sm text-muted-foreground">
              Practice mode. This chat is gone when you leave the app.
            </p>
            <CustomNewChat hasOpenDrafts={hasOpenDrafts} onCleared={() => setText('')} />
          </div>
          <div role="log" aria-label="Conversation with K.A.L.L.E.N">
            <ol className="flex flex-col gap-6">
              {messages.map((message) =>
                message.from === 'you' ? (
                  <CustomYourMessage
                    key={message.id}
                    text={message.text}
                    imageName={message.imageName}
                  />
                ) : (
                  <CustomKallenMessage key={message.id} text={message.text} isStub={message.isStub}>
                    {message.proposalIds.map((id) => {
                      const entry = proposals[id];
                      if (!entry) return null;
                      return (
                        <CustomProposalSlip
                          key={id}
                          entry={entry}
                          saveAction={saveActions[entry.proposal.kind]}
                          wallets={wallets}
                        />
                      );
                    })}
                  </CustomKallenMessage>
                ),
              )}
              <CustomChatStatus isPending={isPending} error={error} onRetry={retry} />
            </ol>
          </div>
        </>
      )}
      <div className={VARIANT_CLASSES[variant].composer}>
        <CustomChatComposer
          text={text}
          onTextChange={setText}
          isPending={isPending}
          onSend={ask}
          textRef={textRef}
          fileRef={fileRef}
        />
      </div>
      <div ref={endRef} aria-hidden="true" className="-mt-6" />
    </div>
  );
};

export default CustomKallenChat;
