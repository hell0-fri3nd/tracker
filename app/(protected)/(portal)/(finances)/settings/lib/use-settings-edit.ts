import { useSearchParams } from 'next/navigation';

import { ROUTES } from '@/lib/routes';

type SettingsPart = 'salary' | 'budgets' | 'wallet';

type SettingsEdit = {
  isEditing: boolean;
  itemId: string | null;
  open: (itemId?: string) => void;
  close: () => void;
};

export const useSettingsEdit = (part: SettingsPart): SettingsEdit => {
  const searchParams = useSearchParams();
  const isEditing = searchParams.get('edit') === part;

  const show = (query: string) =>
    window.history.replaceState(null, '', `${ROUTES.settings}${query}`);

  return {
    isEditing,
    itemId: isEditing ? searchParams.get('id') : null,
    open: (itemId) =>
      show(`?${new URLSearchParams({ edit: part, ...(itemId ? { id: itemId } : {}) }).toString()}`),
    close: () => {
      if (isEditing) show('');
    },
  };
};
