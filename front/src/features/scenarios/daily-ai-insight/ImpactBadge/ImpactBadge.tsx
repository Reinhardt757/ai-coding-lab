import type { ReportHotspot } from '../types';
import './ImpactBadge.css';

type ImpactLevel = NonNullable<ReportHotspot['impactLevel']>;

const IMPACT_LABEL: Record<ImpactLevel, string> = {
  high: '高',
  medium: '中',
  low: '低',
};

type ImpactBadgeProps = {
  level: ImpactLevel;
};

export function ImpactBadge({ level }: ImpactBadgeProps) {
  return (
    <span
      className={`daily-insight__impact-badge daily-insight__impact-badge--${level}`}
    >
      影响 {IMPACT_LABEL[level]}
    </span>
  );
}
