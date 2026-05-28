import type { ReactNode } from 'react';
import { ImpactBadge } from '../ImpactBadge/ImpactBadge';
import type { ReportHotspot } from '../types';
import './ReportRow.css';

type ImpactLevel = NonNullable<ReportHotspot['impactLevel']>;

type ReportRowVariant = 'risk' | 'opportunity';

type ReportRowProps = {
  title?: string;
  rank?: number;
  impactLevel?: ImpactLevel;
  headerBadge?: ReactNode;
  meta?: ReactNode;
  variant?: ReportRowVariant;
  children: ReactNode;
  footer?: ReactNode;
};

export function ReportRow({
  title,
  rank,
  impactLevel,
  headerBadge,
  meta,
  variant,
  children,
  footer,
}: ReportRowProps) {
  const rowClass = [
    'daily-insight__report-row',
    variant ? `daily-insight__report-row--${variant}` : '',
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <article className={rowClass}>
      <header className="daily-insight__report-row-header">
        {rank !== undefined ? (
          <span className="daily-insight__report-row-rank" aria-hidden>
            {rank}
          </span>
        ) : null}
        <div className="daily-insight__report-row-heading">
          {title ? (
            <h4 className="daily-insight__report-row-title">{title}</h4>
          ) : null}
          {meta ? (
            <div className="daily-insight__report-row-meta">{meta}</div>
          ) : null}
        </div>
        {headerBadge ??
          (impactLevel ? <ImpactBadge level={impactLevel} /> : null)}
      </header>
      <div className="daily-insight__report-row-body">{children}</div>
      {footer ? (
        <footer className="daily-insight__report-row-footer">{footer}</footer>
      ) : null}
    </article>
  );
}
