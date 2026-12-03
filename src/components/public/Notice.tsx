import type { ReactNode } from "react";
import { Button } from "@/components/public/Button";

/** Centred short message for the 404 and error pages, with ways onward (UI_UX 9.5). */
export function Notice({ title, children }: { title: string; children?: ReactNode }) {
  return (
    <div className="container-page flex flex-col items-center gap-s6 py-s9 text-center">
      <h1 className="text-title">{title}</h1>
      {children}
      <nav aria-label="Where to go next" className="flex flex-wrap justify-center gap-s3">
        <Button href="/">Home</Button>
        <Button variant="secondary" href="/projects">
          Projects
        </Button>
        <Button variant="secondary" href="/contact">
          Contact
        </Button>
      </nav>
    </div>
  );
}
