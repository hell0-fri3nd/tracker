export type PlotTickAnchor = 'start' | 'middle' | 'end';

type CustomPlotTickProps = {
  x: number;
  y: number;
  label: string;
  isToday: boolean;
  anchor: PlotTickAnchor;
};

const CustomPlotTick = ({ x, y, label, isToday, anchor }: CustomPlotTickProps) => (
  <text
    x={x}
    y={y}
    dy={12}
    fontSize={12}
    fontWeight={isToday ? 600 : 400}
    textAnchor={anchor}
    fill={isToday ? 'var(--foreground)' : 'var(--muted-foreground)'}
  >
    {label}
  </text>
);

export default CustomPlotTick;
