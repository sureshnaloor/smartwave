import {
  hasProfessionalContent,
  ProfessionalProfile,
  TimelineItem,
  CertificateItem,
  ReferenceItem,
  CapabilityItem,
} from "@/lib/professional-profile";

function Timeline({ title, items }: { title: string; items: TimelineItem[] }) {
  if (!items.length) return null;
  return (
    <section>
      <h2 className="mb-2 text-xs font-medium uppercase tracking-wide text-slate-500 dark:text-slate-400">{title}</h2>
      <div className="space-y-3">
        {items.map((item) => (
          <article key={item.id} className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-700 dark:bg-[#121a2b]">
            <h3 className="text-sm font-medium text-slate-900 dark:text-slate-100">{item.title || item.subtitle}</h3>
            {item.subtitle && item.title && <p className="mt-0.5 text-xs text-slate-600 dark:text-slate-300">{item.subtitle}</p>}
            {(item.start || item.end) && <p className="text-xs text-slate-500 dark:text-slate-400">{[item.start, item.end].filter(Boolean).join(" – ")}</p>}
            {item.description && <p className="mt-2 whitespace-pre-wrap text-xs leading-relaxed text-slate-600 dark:text-slate-300">{item.description}</p>}
            {item.url && <a href={item.url} target="_blank" rel="noopener noreferrer" className="mt-2 inline-block text-xs font-medium text-blue-700 dark:text-sky-300">View</a>}
          </article>
        ))}
      </div>
    </section>
  );
}

export default function ProfessionalPublic({ professional }: { professional: ProfessionalProfile }) {
  if (!hasProfessionalContent(professional)) return null;
  return (
    <div className="mx-auto mt-8 w-full max-w-3xl space-y-6 px-4">
      {(professional.headline || professional.about || professional.industry || professional.languages) && (
        <section className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-700 dark:bg-[#121a2b]">
          {professional.headline && <h2 className="text-sm font-medium text-slate-900 dark:text-slate-100">{professional.headline}</h2>}
          {professional.industry && <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">{professional.industry}</p>}
          {professional.about && <p className="mt-2 whitespace-pre-wrap text-xs leading-relaxed text-slate-600 dark:text-slate-300">{professional.about}</p>}
          {professional.languages && <p className="mt-2 text-xs text-slate-600 dark:text-slate-300">Languages: {professional.languages}</p>}
        </section>
      )}
      {professional.skills.length > 0 && (
        <section>
          <h2 className="mb-2 text-xs font-medium uppercase tracking-wide text-slate-500 dark:text-slate-400">Skills</h2>
          <div className="flex flex-wrap gap-2">
            {professional.skills.map((skill) => (
              <span key={skill} className="rounded-full border border-slate-200 bg-white px-2.5 py-1 text-xs text-slate-700 dark:border-slate-700 dark:bg-[#121a2b] dark:text-slate-200">{skill}</span>
            ))}
          </div>
        </section>
      )}
      <Timeline title="Past work" items={professional.experience} />
      <Timeline title="Projects" items={professional.projects} />
      <Timeline title="Education" items={professional.education} />
      <Certificates title="Professional certificates" items={professional.certificates} />
      <Certificates title="Company certificates" items={professional.companyCertificates} />
      <Capabilities items={professional.capabilities} />
      <References items={professional.references} />
      <Timeline title="Honors" items={professional.honors} />
      <Timeline title="Volunteer" items={professional.volunteer} />
      <Timeline title="Publications" items={professional.publications} />
    </div>
  );
}

function Certificates({ title, items }: { title: string; items: CertificateItem[] }) {
  if (!items.length) return null;
  return (
    <section>
      <h2 className="mb-2 text-xs font-medium uppercase tracking-wide text-slate-500 dark:text-slate-400">{title}</h2>
      <div className="space-y-3">
        {items.map((item) => (
          <article key={item.id} className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-700 dark:bg-[#121a2b]">
            <h3 className="text-sm font-medium text-slate-900 dark:text-slate-100">{item.name}</h3>
            <p className="text-xs text-slate-600 dark:text-slate-300">{[item.issuer, item.issued, item.credentialId].filter(Boolean).join(" · ")}</p>
            {item.url && <a href={item.url} className="mt-1 inline-block text-xs font-medium text-blue-700 dark:text-sky-300">View credential</a>}
          </article>
        ))}
      </div>
    </section>
  );
}

function Capabilities({ items }: { items: CapabilityItem[] }) {
  if (!items.length) return null;
  return (
    <section>
      <h2 className="mb-2 text-xs font-medium uppercase tracking-wide text-slate-500 dark:text-slate-400">Capabilities</h2>
      <div className="space-y-3">
        {items.map((item) => (
          <article key={item.id} className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-700 dark:bg-[#121a2b]">
            <h3 className="text-sm font-medium text-slate-900 dark:text-slate-100">{item.name}</h3>
            {item.description && <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-300">{item.description}</p>}
          </article>
        ))}
      </div>
    </section>
  );
}

function References({ items }: { items: ReferenceItem[] }) {
  if (!items.length) return null;
  return (
    <section>
      <h2 className="mb-2 text-xs font-medium uppercase tracking-wide text-slate-500 dark:text-slate-400">References and recommendations</h2>
      <div className="space-y-3">
        {items.map((item) => (
          <article key={item.id} className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-700 dark:bg-[#121a2b]">
            <h3 className="text-sm font-medium text-slate-900 dark:text-slate-100">{item.name}</h3>
            <p className="text-xs text-slate-600 dark:text-slate-300">{[item.title, item.company, item.relationship, item.year].filter(Boolean).join(" · ")}</p>
            {item.quote && <p className="mt-2 text-xs leading-relaxed text-slate-600 dark:text-slate-300">“{item.quote}”</p>}
          </article>
        ))}
      </div>
    </section>
  );
}
