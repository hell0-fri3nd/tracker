'use client';

import { useId } from 'react';

import dynamic from 'next/dynamic';

import { formatPeso } from '@/lib/money';

import type { CustomRunningPlotProps } from './custom-running-plot';

const CustomRunningPlot = dynamic(() => import('./custom-running-plot'), { ssr: false });

const getSummary = ({ points, totalLabel, compareLabel }: CustomRunningPlotProps): string => {
  const last = points.findLast(({ total }) => total !== null);
  const end = points.findLast(({ compare }) => compare !== null);
  if (!last) return '';
  const total = `${totalLabel} reached ${formatPeso(last.total ?? '0')} by ${last.label}.`;
  if (!end) return total;
  return `${total} ${compareLabel} was at ${formatPeso(last.compare ?? '0')} by the same day and finished at ${formatPeso(end.compare ?? '0')}.`;
};

const CustomPlot = (props: CustomRunningPlotProps) => {
  const summaryId = useId();
  return (
    <div className="h-44 min-w-0 md:h-64 lg:h-auto lg:min-h-0 lg:flex-1">
      <p id={summaryId} className="sr-only">
        {props.title}. {getSummary(props)}
      </p>
      <CustomRunningPlot {...props} summaryId={summaryId} />
    </div>
  );
};

export default CustomPlot;
