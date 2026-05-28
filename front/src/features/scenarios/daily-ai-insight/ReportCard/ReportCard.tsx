import type { ReactNode } from 'react';
import './ReportCard.css';

type ReportCardProps = {
  title: string;
  children: ReactNode;
};

export function ReportCard({ title, children }: ReportCardProps) {
  return (
    <article className="daily-insight__report-card">
      <h3 className="daily-insight__report-card-title">{title}</h3>
      <div className="daily-insight__report-card-body">{children}</div>
    </article>
  );
}
