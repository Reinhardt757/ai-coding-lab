import type { ReportRiskOrOpportunity } from '../types';
import './ReportTypeBadge.css';

type ReportTypeBadgeProps = {
  type: ReportRiskOrOpportunity['type'];
  label: string;
};

export function ReportTypeBadge({ type, label }: ReportTypeBadgeProps) {
  return (
    <span
      className={`daily-insight__report-type-badge daily-insight__report-type-badge--${type}`}
    >
      {label}
    </span>
  );
}
