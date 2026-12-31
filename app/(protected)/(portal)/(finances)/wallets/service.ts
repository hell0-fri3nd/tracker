import 'server-only';

import { correctWalletBalance } from '@/app/(protected)/(portal)/(finances)/transactions/interface';
import { AppError } from '@/lib/errors';
import { createId } from '@/lib/id';
import { getToday } from '@/lib/today';

import { getPlainIcon } from './lib/plain-icon';
import { walletStore } from './sample';
import type { CreateWallet, EditWallet, UpdateWallet, Wallet, WalletIcon } from './schemas';

const getKind = (icon: WalletIcon): Wallet['kind'] =>
  getPlainIcon(icon) === 'landmark' ? 'bank' : 'wallet';

const assertNameIsFree = (wallets: Wallet[], name: string, id?: string): void => {
  const isTaken = wallets.some(
    (wallet) => wallet.id !== id && wallet.name.toLowerCase() === name.toLowerCase(),
  );
  if (!isTaken) return;

  const message = `You already have a wallet named ${name}`;
  throw new AppError(message, { name: message });
};

const build = (input: CreateWallet): Wallet => ({
  ...input,
  id: createId(),
  kind: getKind(input.icon),
  openedOn: getToday(),
});

export const walletService = {
  list: async (): Promise<Wallet[]> => walletStore.read(),

  create: async (input: CreateWallet): Promise<void> => {
    assertNameIsFree(await walletStore.read(), input.name);
    await walletStore.write((wallets) => [...wallets, build(input)]);
  },

  update: async ({ id, ...changes }: UpdateWallet): Promise<void> => {
    const saved = await walletStore.read();
    if (!saved.some((wallet) => wallet.id === id)) {
      throw new AppError('This wallet no longer exists. Refresh the page.');
    }
    assertNameIsFree(saved, changes.name, id);
    await walletStore.write((wallets) =>
      wallets.map((wallet) =>
        wallet.id === id ? { ...wallet, ...changes, kind: getKind(changes.icon) } : wallet,
      ),
    );
  },

  edit: async ({ balance, ...changes }: EditWallet): Promise<void> => {
    const wallet = (await walletStore.read()).find(({ id }) => id === changes.id);
    if (!wallet) throw new AppError('This wallet no longer exists. Refresh the page.');
    await walletService.update(changes);
    if (balance === '') return;
    await correctWalletBalance(wallet, balance);
  },

  replaceAll: async (inputs: CreateWallet[]): Promise<Wallet[]> => {
    const wallets = inputs.map(build);
    await walletStore.write(() => wallets);
    return wallets;
  },

  openOn: async (ids: string[], openedOn: string): Promise<void> => {
    const opened = new Set(ids);
    await walletStore.write((wallets) =>
      wallets.map((wallet) => (opened.has(wallet.id) ? { ...wallet, openedOn } : wallet)),
    );
  },

  hasOwn: async (): Promise<boolean> =>
    walletStore.isSaved() && (await walletStore.read()).length > 0,

  reset: (): void => walletStore.reset(),
};
