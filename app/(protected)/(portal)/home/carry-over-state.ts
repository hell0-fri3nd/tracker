export const CARRY_OVER_COOKIE = 'carry-over-dismissed';

const NINETY_DAYS_SECONDS = 7_776_000;

export const saveCarryOverDismissed = (incomeId: string): void => {
  document.cookie = `${CARRY_OVER_COOKIE}=${incomeId}; path=/; max-age=${NINETY_DAYS_SECONDS}; samesite=lax`;
};
