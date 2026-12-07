import { ReportSkeleton } from "@/components/admin/visitors/ReportTable";

/** Shown while any admin page reads its data (Addendum 02 section 8). */
export default function Loading() {
  return (
    <div role="status">
      <span className="sr-only">Loading</span>
      <ReportSkeleton rows={8} />
    </div>
  );
}
