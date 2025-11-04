'use client';

import { PropsWithChildren } from 'react';
import classNames from 'classnames';

interface SectionCardProps extends PropsWithChildren {
  title: string;
  description?: string;
  actionSlot?: React.ReactNode;
  className?: string;
}

const SectionCard = ({
  title,
  description,
  actionSlot,
  className,
  children,
}: SectionCardProps) => (
  <section
    className={classNames(
      'flex flex-col gap-4 rounded-2xl border border-slate-800 bg-slate-900/60 p-6 shadow-lg shadow-slate-950/40 backdrop-blur transition hover:border-aurora/40 hover:shadow-aurora/10',
      className,
    )}
  >
    <header className="flex flex-wrap items-start justify-between gap-3">
      <div>
        <h2 className="text-lg font-semibold text-white">{title}</h2>
        {description ? (
          <p className="mt-1 text-sm text-slate-400">{description}</p>
        ) : null}
      </div>
      {actionSlot ? <div className="shrink-0">{actionSlot}</div> : null}
    </header>
    <div className="flex-1">{children}</div>
  </section>
);

export default SectionCard;
