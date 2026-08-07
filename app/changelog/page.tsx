import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { PageHeader } from "@/components/layout/PageHeader";
import { CHANGELOG } from "@/lib/changelog";

export default function ChangelogPage() {
  return (
    <div>
      <Link
        href="/settings"
        className="mb-4 inline-flex items-center gap-1.5 text-sm font-semibold text-accent-blue active:opacity-70"
      >
        <ArrowLeft size={16} /> Settings
      </Link>

      <PageHeader
        title="What's new"
        description="Updates and changelogs for Praxis."
      />

      <div className="space-y-5">
        {CHANGELOG.map((entry) => (
          <article
            key={entry.id}
            className="rounded-2xl border border-border bg-surface p-4"
          >
            <p className="text-xs font-bold uppercase tracking-wide text-accent-blue">
              {entry.dateLabel}
            </p>
            <h2 className="mt-1 text-base font-semibold text-foreground">
              {entry.title}
            </h2>
            <p className="mt-1.5 text-sm leading-relaxed text-muted">
              {entry.summary}
            </p>

            <div className="mt-4 space-y-4">
              {entry.sections.map((section) => (
                <div key={section.heading}>
                  <p className="mb-2 text-xs font-bold uppercase tracking-wide text-muted">
                    {section.heading}
                  </p>
                  <ul className="space-y-1.5">
                    {section.items.map((item) => (
                      <li
                        key={item}
                        className="flex gap-2 text-sm leading-relaxed text-foreground"
                      >
                        <span className="mt-2 h-1 w-1 shrink-0 rounded-full bg-muted" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
