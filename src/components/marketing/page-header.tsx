import type { ReactNode } from "react";
import { Container, SectionHeading } from "./ui";

export function PageHeader({ eyebrow, title, lede, children }: { eyebrow: string; title: string; lede?: string; children?: ReactNode }) {
  return (
    <section className="border-b border-hairline pt-12 pb-16 sm:pt-20 sm:pb-20">
      <Container>
        <SectionHeading as="h1" eyebrow={eyebrow} title={title} lede={lede} />
        {children}
      </Container>
    </section>
  );
}
