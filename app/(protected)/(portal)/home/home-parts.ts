import type {
  HomeLayout,
  HomeSection,
} from '@/app/(protected)/(portal)/(settings)/preferences/interface';

export type HomeColumn = 'main' | 'side';

export type HomePartSection = Exclude<HomeSection, 'today'>;

const COLUMN_BY_SECTION = {
  today: null,
  latest: 'main',
  budgets: 'side',
  to_pay: 'side',
} as const satisfies Record<HomeSection, HomeColumn | null>;

export type HomePart = { section: HomePartSection; order: number };

const isPartSection = (section: HomeSection): section is HomePartSection => section !== 'today';

export const listHomeParts = (layout: HomeLayout, column: HomeColumn): HomePart[] =>
  layout.flatMap(({ section, isVisible }, order) =>
    isVisible && isPartSection(section) && COLUMN_BY_SECTION[section] === column
      ? [{ section, order }]
      : [],
  );

export const isDailyShown = (layout: HomeLayout): boolean =>
  layout.find(({ section }) => section === 'today')?.isVisible ?? true;
