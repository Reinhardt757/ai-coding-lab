import type { ReactNode } from 'react';
import './LabShell.css';

type Paradigm = 'vibe' | 'spec';

type LabShellProps = {
  paradigm: Paradigm;
  title: string;
  subtitle?: string;
  children?: ReactNode;
};

const PARADIGM_LABEL: Record<Paradigm, string> = {
  vibe: 'Vibe Coding',
  spec: 'Spec Coding',
};

export function LabShell({
  paradigm,
  title,
  subtitle,
  children,
}: LabShellProps) {
  return (
    <div className="lab-shell">
      <header className="lab-shell__header">
        <span
          className={`lab-shell__badge lab-shell__badge--${paradigm}`}
        >
          {PARADIGM_LABEL[paradigm]}
        </span>
        <h1 className="lab-shell__title">{title}</h1>
        {subtitle ? (
          <p className="lab-shell__subtitle">{subtitle}</p>
        ) : null}
      </header>
      <section className="lab-shell__outlet" aria-label="场景题挂载区">
        {children ?? (
          <p className="lab-shell__placeholder">场景题 UI 挂载区</p>
        )}
      </section>
    </div>
  );
}
