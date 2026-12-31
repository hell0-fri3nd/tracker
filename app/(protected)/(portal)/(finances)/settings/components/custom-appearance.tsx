'use client';

import { useId, useSyncExternalStore } from 'react';

import { type LucideIcon, Monitor, Moon, Sun } from 'lucide-react';
import { useTheme } from 'next-themes';

import CustomPickedMark from '@/components/custom/custom-picked-mark';
import CustomSection from '@/components/custom/custom-section';
import { PICKED_CLASSES } from '@/components/custom/picked-classes';
import { cn } from '@/lib/utils';

type ThemeOption = {
  value: string;
  label: string;
  Icon: LucideIcon;
};

const THEME_OPTIONS: ThemeOption[] = [
  { value: 'light', label: 'Light', Icon: Sun },
  { value: 'dark', label: 'Dark', Icon: Moon },
  { value: 'system', label: 'System', Icon: Monitor },
];

const subscribe = () => () => undefined;

const CustomAppearance = () => {
  const name = useId();
  const { theme, setTheme } = useTheme();
  const isHydrated = useSyncExternalStore(
    subscribe,
    () => true,
    () => false,
  );

  return (
    <CustomSection title="Appearance">
      <fieldset className="min-w-0">
        <legend className="sr-only">Theme</legend>
        <div className="grid grid-cols-3 gap-2">
          {THEME_OPTIONS.map(({ value, label, Icon }) => (
            <label
              key={value}
              className={cn(
                'group/pick relative flex min-h-12 min-w-0 cursor-pointer items-center justify-center gap-2 rounded-xl border border-input px-2 text-base font-medium transition-colors hover:bg-muted has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-ring motion-reduce:transition-none',
                PICKED_CLASSES,
              )}
            >
              <input
                type="radio"
                name={name}
                value={value}
                checked={isHydrated && theme === value}
                className="sr-only"
                onChange={() => setTheme(value)}
              />
              <Icon aria-hidden="true" className="size-5 shrink-0" />
              {label}
              <CustomPickedMark />
            </label>
          ))}
        </div>
      </fieldset>
    </CustomSection>
  );
};

export default CustomAppearance;
