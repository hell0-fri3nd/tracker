'use client';

import type { ReactNode } from 'react';

import { Camera, ChartPie, PiggyBank, Receipt, Wallet } from 'lucide-react';

import { cn } from '@/lib/utils';

const NAME_LETTERS = [
  { id: 'k', letter: 'K' },
  { id: 'a', letter: 'A' },
  { id: 'l-1', letter: 'L' },
  { id: 'l-2', letter: 'L' },
  { id: 'e', letter: 'E' },
  { id: 'n', letter: 'N' },
] as const;

const LAST_LETTER_ID = 'n';

type Starter = {
  id: string;
  label: string;
  icon: ReactNode;
  start: { kind: 'fill'; text: string } | { kind: 'send'; text: string } | { kind: 'image' };
};

const STARTERS: Starter[] = [
  {
    id: 'log',
    label: 'Log what I spent today',
    icon: <Receipt />,
    start: { kind: 'fill', text: 'Gastos ko today: ' },
  },
  { id: 'photo', label: 'Send a photo of a receipt', icon: <Camera />, start: { kind: 'image' } },
  {
    id: 'assign',
    label: 'Assign my salary',
    icon: <Wallet />,
    start: { kind: 'send', text: 'Assign my salary to my budgets' },
  },
  {
    id: 'save',
    label: 'Help me save for something',
    icon: <PiggyBank />,
    start: { kind: 'fill', text: 'Help me save for ' },
  },
  {
    id: 'where',
    label: 'Where is my money going?',
    icon: <ChartPie />,
    start: { kind: 'send', text: 'Where is my money going this pay period?' },
  },
];

type CustomChatIntroProps = {
  isScoldingOn: boolean;
  hasWordmark: boolean;
  onFill: (text: string) => void;
  onSend: (text: string) => void;
  onPickImage: () => void;
};

const CustomChatIntro = ({
  isScoldingOn,
  hasWordmark,
  onFill,
  onSend,
  onPickImage,
}: CustomChatIntroProps) => {
  const handleStart = ({ start }: Starter) => {
    if (start.kind === 'image') {
      onPickImage();
      return;
    }
    if (start.kind === 'fill') {
      onFill(start.text);
      return;
    }
    onSend(start.text);
  };

  return (
    <div className={cn('flex flex-col gap-6 pt-2', hasWordmark && 'gap-8 md:pt-8')}>
      <div className="flex flex-col gap-4">
        {hasWordmark ? (
          <h2 className="text-5xl font-semibold tracking-tight select-none sm:text-display">
            <span className="sr-only">K.A.L.L.E.N</span>
            <span aria-hidden="true">
              {NAME_LETTERS.map(({ id, letter }) => (
                <span key={id}>
                  {letter}
                  {id === LAST_LETTER_ID ? null : <span className="text-brand">.</span>}
                </span>
              ))}
            </span>
          </h2>
        ) : null}
        <p
          className={cn(
            'max-w-prose border-l-2 border-brand pl-4',
            hasWordmark ? 'text-lg' : 'text-base',
          )}
        >
          {isScoldingOn
            ? 'Hi. Sabihin mo lang kung saan napunta ang pera mo, o i-send ang picture ng resibo. Ako na ang maglilista. Pero aasarin kita pag sobra ka na sa budget, ha.'
            : 'Hi. Sabihin mo lang kung saan napunta ang pera mo, o i-send ang picture ng resibo. Ako na ang maglilista.'}
        </p>
        <p className="max-w-prose text-sm text-muted-foreground">
          Nothing is saved until you tap Save on a draft. K.A.L.L.E.N is in practice mode, so its
          replies are samples for now.
        </p>
      </div>
      <ul aria-label="Ways to start" className="flex flex-wrap gap-2">
        {STARTERS.map((starter) => (
          <li key={starter.id}>
            <button
              type="button"
              className="flex min-h-12 items-center gap-2 rounded-xl border border-input bg-card px-3.5 py-2 text-left text-base transition-colors hover:bg-muted active:bg-accent motion-reduce:transition-none [&_svg]:size-5 [&_svg]:shrink-0 [&_svg]:text-muted-foreground"
              onClick={() => handleStart(starter)}
            >
              {starter.icon}
              {starter.label}
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
};

export default CustomChatIntro;
