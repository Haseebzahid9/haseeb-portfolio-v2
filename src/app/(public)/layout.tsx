import { PublicShell } from "@/components/public/PublicShell";

export default function PublicLayout({ children, modal }: LayoutProps<"/">) {
  return (
    <>
      <PublicShell>{children}</PublicShell>
      {modal}
    </>
  );
}
