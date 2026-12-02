import { linePoints } from "../chart.ts";

export interface ChartSeries {
  values: number[];
  /** Second series style: dashed, warm colour. */
  alt?: boolean;
  /** Fill under the line. */
  area?: boolean;
}

/** Small live line chart (e.g. download / upload). All series share one scale. */
export function LineChart({ series, label, gridLines = 3, height }: { series: ChartSeries[]; label: string; gridLines?: number; height?: number }) {
  const W = 300;
  const H = 80;
  const max = Math.max(1e-9, ...series.flatMap((s) => s.values)) * 1.15;
  return (
    <svg className="pb-chart" viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" role="img" aria-label={label} style={height ? { height } : undefined}>
      {Array.from({ length: gridLines }, (_, i) => {
        const y = ((i + 1) * H) / (gridLines + 1);
        return <line key={i} className="pb-chart__grid" x1={0} y1={y} x2={W} y2={y} vectorEffect="non-scaling-stroke" />;
      })}
      {series.map((s, i) => {
        const pts = linePoints(s.values, { width: W, height: H, max });
        return s.area && pts ? <polygon key={`a${i}`} className="pb-chart__area" points={`0,${H} ${pts} ${W},${H}`} /> : null;
      })}
      {series.map((s, i) => (
        <polyline key={i} className={`pb-chart__line ${s.alt ? "is-alt" : ""}`} points={linePoints(s.values, { width: W, height: H, max })} vectorEffect="non-scaling-stroke" />
      ))}
    </svg>
  );
}
