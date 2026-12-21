import { Logo } from "@/components/logo";

/** Kartu di tengah layar untuk halaman login dan 2FA. */
export function AuthCard({
  title,
  description,
  children,
}: {
  title: string;
  description?: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <main className="flex min-h-screen items-center justify-center px-5 py-12">
      <div className="w-full max-w-[440px]">
        <Logo className="mx-auto h-7 w-auto" />
        <div className="border-line mt-8 rounded-2xl border bg-white p-7 shadow-[0_20px_48px_rgba(28,61,18,0.08)] sm:p-9">
          <h1 className="text-[26px] leading-tight font-bold tracking-[-0.02em]">
            {title}
          </h1>
          {description ? (
            <div className="text-muted mt-2 text-[15px]">{description}</div>
          ) : null}
          <div className="mt-7">{children}</div>
        </div>
        <p className="text-muted mt-6 text-center text-[13px]">
          Halaman ini khusus tim Fourease.
        </p>
      </div>
    </main>
  );
}
