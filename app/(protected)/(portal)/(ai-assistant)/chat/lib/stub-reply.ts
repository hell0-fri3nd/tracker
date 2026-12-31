import 'server-only';

import { createId } from '@/lib/id';
import { compareMoney, formatPeso, moneySchema } from '@/lib/money';

import type { KallenQuestion, KallenReply } from '../schemas';

const TEASE_FROM = '1000.00';
const FILLER_WORDS = new Set([
  'log',
  'add',
  'gastos',
  'ko',
  'today',
  'today:',
  'kanina',
  'spent',
  'for',
  'sa',
  'ng',
  'pang',
]);

type FoundAmount = { amount: string; word: string };

const findAmount = (words: string[]): FoundAmount | null => {
  for (const word of words) {
    const parsed = moneySchema.safeParse(word);
    if (parsed.success) return { amount: parsed.data, word };
  }
  return null;
};

const toName = (words: string[], amountWord: string): string => {
  const name = words
    .filter((word) => word !== amountWord && !FILLER_WORDS.has(word.toLowerCase()))
    .join(' ')
    .slice(0, 60);
  return name.charAt(0).toUpperCase() + name.slice(1);
};

const replyToImage = (image: File): KallenReply => ({
  text: `Nakuha ko yung ${image.name}. Practice mode pa lang ako, kaya hindi ko pa siya nababasa. Pag naka-connect na ako, ilalabas ko dito ang bawat gastos bago mo i-save.`,
  proposals: [],
  isStub: true,
});

const replyWithoutAmount = (): KallenReply => ({
  text: 'Practice mode pa lang ako. Subukan mo: i-type ang gastos at halaga, gaya ng "185 lunch", tapos ipapakita ko ang draft.',
  proposals: [],
  isStub: true,
});

const getOpening = (amount: string, isScoldingOn: boolean): string => {
  if (!isScoldingOn || compareMoney(amount, TEASE_FROM) < 0) return 'Sige.';
  return `Uy, ${formatPeso(amount)} agad? Okay lang, basta may budget pa.`;
};

const replyWithDraft = (found: FoundAmount, name: string, isScoldingOn: boolean): KallenReply => {
  const question =
    name === ''
      ? `Para saan yung ${formatPeso(found.amount)}, at saang budget kukunin?`
      : 'Saang budget ’to kukunin? Piliin mo sa Edit.';

  return {
    text: `${getOpening(found.amount, isScoldingOn)} Ito ang draft, hindi pa naka-save. ${question}`,
    proposals: [{ kind: 'expense', id: createId(), name, amount: found.amount, budget: null }],
    isStub: true,
  };
};

export const buildStubReply = ({ text, image, isScoldingOn }: KallenQuestion): KallenReply => {
  if (image) return replyToImage(image);

  const words = text.split(/\s+/).filter(Boolean);
  const found = findAmount(words);
  if (!found) return replyWithoutAmount();

  return replyWithDraft(found, toName(words, found.word), isScoldingOn);
};
