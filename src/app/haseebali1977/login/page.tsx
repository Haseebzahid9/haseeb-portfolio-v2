import { Suspense } from "react";
import Image from "next/image";
// vibe-ignore: owner-approved login-only typography per Addendum 03 section 10.
import { Plus_Jakarta_Sans } from "next/font/google";
import { Logo } from "@/components/brand/Logo";
import { LoginForm } from "@/components/admin/LoginForm";
import { LoginBranding } from "@/components/admin/LoginBranding";
import { safeNext } from "@/lib/safe-next";

const plusJakarta = Plus_Jakarta_Sans({
  variable: "--font-admin-login-brand",
  subsets: ["latin"],
  display: "swap",
});

export const metadata = { title: "Sign in" };

async function LoginContent({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const params = await searchParams;
  const next = typeof params.next === "string" ? safeNext(params.next) : undefined;
  return (
    <main className="admin-login">
      <div className="admin-login-shell shadow-admin-card">
        <LoginBranding>
          <div className="admin-login-curve" aria-hidden="true" />
          <div className="admin-login-particles" aria-hidden="true">
            <span />
            <span />
            <span />
            <span />
            <span />
          </div>
          <div className={`admin-login-brand-content ${plusJakarta.variable}`}>
            <div className="admin-login-brand-identity">
              <div className="admin-login-brand-wordmark">
                <span className="admin-login-brand-logo-wrap">
                  <Logo variant="mark" tone="on-navy" size={28} name="Haseeb Raza Portfolio" />
                </span>
                <p className="admin-login-brand-name">Haseeb Raza Portfolio</p>
              </div>
              <div className="admin-login-portrait-wrap">
                <div className="admin-login-portrait-frame">
                  <Image
                    src="/admin-profile.jpeg"
                    alt="Haseeb Raza"
                    width={768}
                    height={1024}
                    sizes="(max-width: 30rem) 140px, (max-width: 48rem) 160px, 180px"
                    loading="eager"
                    className="admin-login-portrait"
                  />
                </div>
              </div>
              <div className="admin-login-brand-copy">
                <h2 id="admin-login-brand-heading" className="text-heading text-on-navy">
                  Welcome back, Haseeb.
                </h2>
                <p className="admin-login-brand-description mt-s3 text-body text-on-navy-2">
                  Manage your projects, messages, and portfolio content in one place.
                </p>
              </div>
            </div>
          </div>
        </LoginBranding>
        <section className="admin-login-form-panel" aria-labelledby="admin-login-heading">
          <div className="admin-login-form-content">
            <h1 id="admin-login-heading" className="text-title">
              Welcome back
            </h1>
            <p className="mt-s3 text-body text-ink-2">Sign in to access your admin dashboard.</p>
            <div className="mt-s6">
              <LoginForm next={next} forbidden={params.error === "forbidden"} />
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}

export default function LoginPage({ searchParams }: PageProps<"/haseebali1977/login">) {
  return (
    <Suspense fallback={null}>
      <LoginContent searchParams={searchParams} />
    </Suspense>
  );
}
