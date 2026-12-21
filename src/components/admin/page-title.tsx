import Link from "next/link";

export function PageTitle({
  title,
  description,
  back,
  action,
}: {
  title: string;
  description?: React.ReactNode;
  back?: { href: string; label: string };
  action?: React.ReactNode;
}) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-4">
      <div>
        {back ? (
          <Link
            href={back.href}
            className="text-muted hover:text-brand text-[14px] font-medium"
          >
            ← {back.label}
          </Link>
        ) : null}
        <h1 className="mt-1 text-[28px] font-bold tracking-[-0.02em]">
          {title}
        </h1>
        {description ? <p className="text-muted mt-1">{description}</p> : null}
      </div>
      {action}
    </div>
  );
}

export function StatusBadge({ status }: { status: "draft" | "published" }) {
  return status === "published" ? (
    <span className="bg-sage text-brand-dark rounded-md px-2 py-0.5 text-[12px] font-semibold">
      Terbit
    </span>
  ) : (
    <span className="bg-sand text-muted rounded-md px-2 py-0.5 text-[12px] font-semibold">
      Draf
    </span>
  );
}

export const inputClass =
  "border-line focus:border-brand focus:ring-brand/20 mt-1.5 block w-full rounded-lg border bg-white px-3.5 py-2.5 outline-none focus:ring-4";
