import { Suspense } from "react";
import { SheetBar } from "@/components/public/ProjectSheet";
import { SheetContent } from "@/components/public/SheetContent";
import { Skeleton, SkeletonText } from "@/components/ui/Skeleton";

/** A project opened from the page (Addendum 02 section 5.4). A direct visit renders the full case study instead. */
export default function SheetPage({ params }: { params: Promise<{ slug: string }> }) {
  return (
    <Suspense
      fallback={
        <>
          <SheetBar />
          <div className="container-page flex flex-col gap-s5 py-s7" aria-busy="true">
            <SkeletonText />
            <Skeleton className="aspect-16/10 w-full" />
          </div>
        </>
      }
    >
      <SheetContent params={params} />
    </Suspense>
  );
}
