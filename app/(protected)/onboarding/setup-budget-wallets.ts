export const getBudgetWalletKey = (
  budgetWallets: Record<string, string>,
  budgetId: string,
  picked: { id: string }[],
  salaryWalletKey: string,
): string => {
  const chosen = budgetWallets[budgetId];
  if (chosen && picked.some(({ id }) => id === chosen)) return chosen;
  if (picked.some(({ id }) => id === salaryWalletKey)) return salaryWalletKey;
  return picked[0]?.id ?? '';
};

export const toBudgetWallets = (
  budgetIds: string[],
  budgetWallets: Record<string, string>,
  picked: { id: string }[],
  salaryWalletKey: string,
): { budgetId: string; walletId: string }[] =>
  budgetIds.flatMap((budgetId) => {
    const walletId = getBudgetWalletKey(budgetWallets, budgetId, picked, salaryWalletKey);
    return walletId ? [{ budgetId, walletId }] : [];
  });
