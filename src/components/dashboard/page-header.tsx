import type { ReactNode } from "react";

type PageHeaderProps = {
  actions?: ReactNode;
  description: string;
  eyebrow?: string;
  title: string;
};

export function PageHeader({
  actions,
  description,
  eyebrow,
  title,
}: PageHeaderProps) {
  return (
    <header className="overflow-hidden rounded-xl border border-primary/25 bg-[linear-gradient(135deg,color-mix(in_srgb,var(--card)_94%,var(--primary)),var(--card)_58%,color-mix(in_srgb,var(--card)_86%,var(--status-info-bg)))] p-5 shadow-sm shadow-primary/15 sm:p-6">
      <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
        <div className="max-w-4xl space-y-3">
          {eyebrow ? (
            <p className="font-heading text-xs font-semibold tracking-[0.16em] text-primary uppercase">
              {eyebrow}
            </p>
          ) : null}
          <div className="space-y-2">
            <h1 className="font-heading text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">
              {title}
            </h1>
            <p className="max-w-3xl text-base leading-7 text-foreground/72">
              {description}
            </p>
          </div>
        </div>
        {actions ? (
          <div className="flex flex-wrap items-center gap-2">{actions}</div>
        ) : null}
      </div>
    </header>
  );
}
