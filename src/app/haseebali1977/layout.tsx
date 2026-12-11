import type { Metadata } from "next";
import { connection } from "next/server";

// SEC-15: admin pages are never indexed.
export const metadata: Metadata = {
  title: { default: "Admin", template: "%s - Admin" },
  robots: { index: false, follow: false },
};

// A blocking route: nothing is prerendered, so every script in the page carries the request's CSP nonce (NFR-034).
export const instant = false;

export default async function AdminRootLayout({ children }: LayoutProps<"/haseebali1977">) {
  await connection();
  return <>{children}</>;
}
