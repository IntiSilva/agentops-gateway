import type { ReactNode } from "react";

import { cn } from "@/lib/utils";

type SectionCardProps = {
  actions?: ReactNode;
  children: ReactNode;
  className?: string;
  description?: string;
  eyebrow?: string;
  id?: string;
  title: string;
};

export function SectionCard({
  actions,
  children,
  className,
  description,
  eyebrow,
  id,
  title,
}: SectionCardProps) {
  return (
    <section
      id={id}
      className={cn(
        "rounded-xl border border-border/90 bg-card/95 p-4 shadow-sm shadow-primary/5 sm:p-5",
        className,
      )}
    >
      <header className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div className="min-w-0 space-y-1">
          {eyebrow ? (
            <p className="font-heading text-xs font-semibold tracking-[0.14em] text-primary uppercase">
              {eyebrow}
            </p>
          ) : null}
          <h2 className="font-heading text-lg font-semibold tracking-tight text-foreground">
            {title}
          </h2>
          {description ? (
            <p className="max-w-3xl text-sm leading-6 text-muted-foreground">
              {description}
            </p>
          ) : null}
        </div>
        {actions ? (
          <div className="flex shrink-0 flex-wrap items-center gap-2">
            {actions}
          </div>
        ) : null}
      </header>

      {children}
    </section>
  );
}
