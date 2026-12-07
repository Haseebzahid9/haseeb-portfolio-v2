import { Suspense } from "react";
import { ProjectSheet } from "@/components/public/ProjectSheet";

/** The dialog lives in the layout, so moving to the previous or next project keeps the same sheet open. */
export default function SheetLayout({ children }: { children: React.ReactNode }) {
  // The sheet reads the address, which is only known once the request arrives (Cache Components).
  return (
    <Suspense>
      <ProjectSheet>{children}</ProjectSheet>
    </Suspense>
  );
}
