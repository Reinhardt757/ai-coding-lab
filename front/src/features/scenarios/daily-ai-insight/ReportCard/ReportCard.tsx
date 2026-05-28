import type { ReactNode } from 'react';
import './ReportCard.css';

export type ReportCardVariant = 'hotspot' | 'deep' | 'trend' | 'risk' | 'default';

type ReportCardProps = {
  title: string;
  variant?: ReportCardVariant;
  children: ReactNode;
};

export function ReportCard({
  title,
  variant = 'default',
  children,
}: ReportCardProps) {
  return (
    <article
      className={`daily-insight__report-card daily-insight__report-card--${variant}`}
    >
      <h3 className="daily-insight__report-card-title">{title}</h3>
      <div className="daily-insight__report-card-body">{children}</div>
    </article>
  );
}
