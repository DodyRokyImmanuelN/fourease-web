import type { ProjectCategoryValue } from "@/content/constants";
import { CATEGORY_LABEL, projectFacts } from "./project-facts";

/**
 * Bagian teks halaman portofolio. Dipakai oleh halaman publik dan pratinjau di
 * admin, supaya keduanya selalu sama.
 */
export function ProjectHeader({
  project,
  compact = false,
}: {
  project: {
    title: string;
    summary: string;
    category: ProjectCategoryValue;
    industry: string;
    projectType: string;
    year: number | null;
    isConcept: boolean;
  };
  /** Judul lebih kecil, untuk kolom pratinjau. */
  compact?: boolean;
}) {
  const facts = [
    { label: "Kategori", value: CATEGORY_LABEL[project.category] },
    ...projectFacts(project),
  ];
  const Title = compact ? "p" : "h1";
  return (
    <>
      {project.isConcept ? (
        <p className="bg-sand text-muted mt-9 inline-block rounded-md px-2.5 py-1 text-[13px] font-semibold">
          Proyek konsep: dibuat untuk menunjukkan kemampuan, bukan proyek klien.
        </p>
      ) : null}
      <Title
        className={`mt-6 leading-[1.1] font-bold tracking-[-0.03em] ${compact ? "text-[32px]" : "text-[clamp(34px,3.8vw,50px)]"}`}
      >
        {project.title}
      </Title>
      <p className="text-muted mt-4 max-w-[720px] text-[18px]">
        {project.summary}
      </p>
      <dl className="mt-7 flex flex-wrap gap-x-10 gap-y-3 text-[15px]">
        {facts.map((fact) => (
          <div key={fact.label}>
            <dt className="text-muted text-[13px]">{fact.label}</dt>
            <dd className="mt-0.5 font-semibold">{fact.value}</dd>
          </div>
        ))}
      </dl>
    </>
  );
}

function paragraphs(text: string) {
  return text
    .split(/\n\s*\n/)
    .map((part) => part.trim())
    .filter(Boolean);
}

function Story({ title, text }: { title: string; text: string }) {
  const parts = paragraphs(text);
  if (parts.length === 0) return null;
  return (
    <section>
      <h2 className="text-[26px] font-bold tracking-[-0.02em]">{title}</h2>
      {parts.map((part, index) => (
        <p key={index} className="text-muted mt-4 whitespace-pre-line">
          {part}
        </p>
      ))}
    </section>
  );
}

export function ProjectStory({
  challenge,
  solution,
  features,
}: {
  challenge: string;
  solution: string;
  features: string[];
}) {
  return (
    <div className="mx-auto mt-14 max-w-[760px] space-y-12 leading-relaxed">
      <Story title="Tantangan" text={challenge} />
      <Story title="Solusi" text={solution} />
      {features.length > 0 ? (
        <section>
          <h2 className="text-[26px] font-bold tracking-[-0.02em]">
            Fitur utama
          </h2>
          <ul className="mt-4 space-y-2.5">
            {features.map((feature, index) => (
              <li key={index} className="flex gap-3">
                <span aria-hidden="true" className="text-brand font-bold">
                  ✓
                </span>
                <span>{feature}</span>
              </li>
            ))}
          </ul>
        </section>
      ) : null}
    </div>
  );
}
