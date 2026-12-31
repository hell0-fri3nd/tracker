import type { PlotTickAnchor } from './custom-plot-tick';

const ABOVE_OFFSET = -12;
const BELOW_OFFSET = 22;
const LONGEST_LABEL = 18;

type CustomPlotLabelProps = {
  x: number;
  y: number;
  text: string;
  anchor: PlotTickAnchor;
  isBelow: boolean;
  isMain?: boolean;
};

const CustomPlotLabel = ({
  x,
  y,
  text,
  anchor,
  isBelow,
  isMain = false,
}: CustomPlotLabelProps) => (
  <text
    x={x}
    y={y + (isBelow ? BELOW_OFFSET : ABOVE_OFFSET)}
    fontSize={14}
    fontWeight={isMain ? 600 : 400}
    textAnchor={anchor}
    fill="var(--foreground)"
    stroke="var(--background)"
    strokeWidth={4}
    paintOrder="stroke"
  >
    {text.length > LONGEST_LABEL ? `${text.slice(0, LONGEST_LABEL - 1).trimEnd()}…` : text}
  </text>
);

export default CustomPlotLabel;
