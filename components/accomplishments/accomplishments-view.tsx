import Link from "next/link";
import Image from "next/image";
import {
  hasAccomplishments,
  type AccomplishmentsData,
  type AccomplishmentItem,
} from "@/lib/accomplishments";

type PublicIdentity = {
  name: string;
  title: string;
  company: string;
  photo: string;
  shorturl: string;
};

function Dates({ item }: { item: AccomplishmentItem }) {
  const range = [item.start, item.end].filter(Boolean).join(" – ");
  if (!range) return null;
  return <p className="text-xs text-slate-500 dark:text-slate-400">{range}</p>;
}

function EntryList({ items }: { items: AccomplishmentItem[] }) {
  return (
    <div className="space-y-3">
      {items.map((item) => (
        <article key={item.id} className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-700 dark:bg-[#121a2b]">
          <h3 className="text-sm font-medium text-slate-900 dark:text-slate-100">{item.title}</h3>
          {item.subtitle && <p className="mt-0.5 text-xs text-slate-600 dark:text-slate-300">{item.subtitle}</p>}
          <Dates item={item} />
          {item.description && (
            <p className="mt-2 whitespace-pre-wrap text-xs leading-relaxed text-slate-600 dark:text-slate-300">{item.description}</p>
          )}
          {item.url && (
            <a href={item.url} target="_blank" rel="noopener noreferrer" className="mt-2 inline-block text-xs font-medium text-blue-700 dark:text-sky-300">
              View
            </a>
          )}
        </article>
      ))}
    </div>
  );
}

export default function AccomplishmentsView({
  profile,
  accomplishments,
  isOwner,
}: {
  profile: PublicIdentity;
  accomplishments: AccomplishmentsData;
  isOwner: boolean;
}) {
  const published = hasAccomplishments(accomplishments);

  return (
    <div className="mx-auto w-full max-w-3xl px-4 py-8">
      <div className="mb-6 flex flex-wrap items-start justify-between gap-4">
        <div className="flex items-center gap-3">
          {profile.photo ? (
            <Image
              src={profile.photo}
              alt=""
              width={48}
              height={48}
              className="h-12 w-12 rounded-full object-cover"
            />
          ) : (
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-slate-200 text-sm font-medium text-slate-700 dark:bg-slate-700 dark:text-slate-100">
              {(profile.name || "S").slice(0, 1)}
            </div>
          )}
          <div>
            <h1 className="text-lg font-semibold text-slate-900 dark:text-slate-100">{profile.name || "Resume & accomplishments"}</h1>
            <p className="text-xs text-slate-600 dark:text-slate-300">
              {[profile.title, profile.company].filter(Boolean).join(" · ")}
            </p>
          </div>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link
            href={`/publicprofile/${profile.shorturl}`}
            className="inline-flex h-8 items-center rounded-lg border border-slate-300 px-3 text-xs font-medium text-slate-800 dark:border-white/15 dark:text-slate-200"
          >
            Digital profile
          </Link>
          {isOwner && (
            <Link
              href="/accomplishments"
              className="inline-flex h-8 items-center rounded-lg bg-primary px-3 text-xs font-medium text-primary-foreground"
            >
              Edit
            </Link>
          )}
        </div>
      </div>

      {!published ? (
        <div className="rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-700 dark:bg-[#121a2b]">
          <h2 className="text-sm font-medium text-slate-900 dark:text-slate-100">Resume & accomplishments</h2>
          <p className="mt-2 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
            This page is ready. Experience, education, and highlights will appear here once they are added.
          </p>
        </div>
      ) : (
        <div className="space-y-6">
          {(accomplishments.headline || accomplishments.summary || accomplishments.resumeUrl) && (
            <section className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-700 dark:bg-[#121a2b]">
              {accomplishments.headline && (
                <h2 className="text-sm font-medium text-slate-900 dark:text-slate-100">{accomplishments.headline}</h2>
              )}
              {accomplishments.summary && (
                <p className="mt-2 whitespace-pre-wrap text-xs leading-relaxed text-slate-600 dark:text-slate-300">{accomplishments.summary}</p>
              )}
              {accomplishments.resumeUrl && (
                <a href={accomplishments.resumeUrl} target="_blank" rel="noopener noreferrer" className="mt-3 inline-block text-xs font-medium text-blue-700 dark:text-sky-300">
                  Open resume
                </a>
              )}
            </section>
          )}

          {accomplishments.skills.length > 0 && (
            <section>
              <h2 className="mb-2 text-xs font-medium uppercase tracking-wide text-slate-500 dark:text-slate-400">Skills</h2>
              <div className="flex flex-wrap gap-2">
                {accomplishments.skills.map((skill) => (
                  <span key={skill} className="rounded-full border border-slate-200 bg-white px-2.5 py-1 text-xs text-slate-700 dark:border-slate-700 dark:bg-[#121a2b] dark:text-slate-200">
                    {skill}
                  </span>
                ))}
              </div>
            </section>
          )}

          {accomplishments.experience.length > 0 && (
            <section>
              <h2 className="mb-2 text-xs font-medium uppercase tracking-wide text-slate-500 dark:text-slate-400">Experience</h2>
              <EntryList items={accomplishments.experience} />
            </section>
          )}

          {accomplishments.education.length > 0 && (
            <section>
              <h2 className="mb-2 text-xs font-medium uppercase tracking-wide text-slate-500 dark:text-slate-400">Education</h2>
              <EntryList items={accomplishments.education} />
            </section>
          )}

          {accomplishments.highlights.length > 0 && (
            <section>
              <h2 className="mb-2 text-xs font-medium uppercase tracking-wide text-slate-500 dark:text-slate-400">Accomplishments</h2>
              <EntryList items={accomplishments.highlights} />
            </section>
          )}
        </div>
      )}

    </div>
  );
}
