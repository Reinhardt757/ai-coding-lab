import type { ReactNode } from 'react';

type Paradigm = 'vibe' | 'spec' | 'harness';

type InterviewShellProps = {
  paradigm: Paradigm;
  title: string;
  subtitle?: string;
  children?: ReactNode;
};

const PARADIGM_LABEL: Record<Paradigm, string> = {
  vibe: 'Vibe Coding',
  spec: 'Spec Coding',
  harness: 'Harness Engineering',
};

export function InterviewShell({
  paradigm,
  title,
  subtitle,
  children,
}: InterviewShellProps) {
  return (
    <div className="interview-shell">
      <header className="interview-shell__header">
        <span className={`interview-shell__badge interview-shell__badge--${paradigm}`}>
          {PARADIGM_LABEL[paradigm]}
        </span>
        <h1 className="interview-shell__title">{title}</h1>
        {subtitle ? (
          <p className="interview-shell__subtitle">{subtitle}</p>
        ) : null}
      </header>
      <section className="interview-shell__outlet" aria-label="场景题挂载区">
        {children ?? (
          <p className="interview-shell__placeholder">
            场景题 UI：代码在 <code>src/features/scenarios/</code>；约束见{' '}
            <code>harness/constraints.md</code>；知识原子见{' '}
            <code>docs/knowledge/</code>。
          </p>
        )}
      </section>
    </div>
  );
}
