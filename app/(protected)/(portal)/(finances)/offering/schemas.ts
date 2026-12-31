export type OfferingItem = {
  id: string;
  incomeId: string;
  name: string;
  description: string | null;
  amount: string | null;
  isEveryPayday: boolean;
};

export type CreateOfferingItem = {
  incomeId: string;
  name: string;
  description: string | null;
  amount: string | null;
  isEveryPayday: boolean;
};

export type UpdateOfferingItem = {
  id: string;
  name: string;
  description: string | null;
  amount: string | null;
  isEveryPayday: boolean;
};
