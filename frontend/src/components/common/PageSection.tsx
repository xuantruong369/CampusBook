import type { ReactNode } from "react";

interface PageSectionProps {
  children: ReactNode;
  title?: string;
}

export function PageSection({ children, title }: PageSectionProps) {
  return (
    <section>
      {title && <h2>{title}</h2>}
      {children}
    </section>
  );
}
