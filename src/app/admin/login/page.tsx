import { Suspense } from "react";
import { Logo } from "@/components/brand/Logo";
import { LoginForm } from "@/components/admin/LoginForm";
import { safeNext } from "@/lib/safe-next";

export const metadata = { title: "Sign in" };

async function LoginContent({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const params = await searchParams;
  const next = typeof params.next === "string" ? safeNext(params.next) : undefined;
  return <LoginForm next={next} forbidden={params.error === "forbidden"} />;
}

export default function LoginPage({ searchParams }: PageProps<"/admin/login">) {
  return (
    <main className="container-page flex min-h-dvh items-center py-s8">
      <div className="w-full max-w-form">
        <Logo size={40} name="Admin" className="mb-s5" />
        <h1 className="text-title">Sign in</h1>
        <p className="mt-s3 mb-s6 text-small text-ink-2">Owner access only.</p>
        <Suspense fallback={null}>
          <LoginContent searchParams={searchParams} />
        </Suspense>
      </div>
    </main>
  );
}
