import { usePathname, useSearchParams } from 'next/navigation';

type SettingsPart = 'salary' | 'budgets';

type SettingsEdit = {
  isEditing: boolean;
  itemId: string | null;
  open: (itemId?: string) => void;
  close: () => void;
};

export const useSettingsEdit = (part: SettingsPart): SettingsEdit => {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const isEditing = searchParams.get('edit') === part;

  const show = (query: string) =>
    window.history.replaceState(null, '', `${pathname}${query}`);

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
