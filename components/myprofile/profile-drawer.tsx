"use client";

export const PROFILE_SECTIONS = [
  { id: "contact", label: "Contact" },
  { id: "work", label: "Work address" },
  { id: "home", label: "Home address" },
  { id: "social", label: "Social" },
  { id: "about", label: "About" },
  { id: "skills", label: "Skills" },
  { id: "experience", label: "Past work" },
  { id: "projects", label: "Projects" },
  { id: "education", label: "Education" },
  { id: "references", label: "References" },
  { id: "certificates", label: "Certificates" },
  { id: "company", label: "Capabilities" },
  { id: "honors", label: "Honors" },
  { id: "volunteer", label: "Volunteer" },
  { id: "publications", label: "Publications" },
  { id: "additional", label: "Additional" },
] as const;

export type ProfileSectionId = (typeof PROFILE_SECTIONS)[number]["id"];

export default function ProfileDrawer({
  active,
  onChange,
}: {
  active: ProfileSectionId;
  onChange: (id: ProfileSectionId) => void;
}) {
  return (
    <nav className="-mx-2 mb-6 overflow-x-auto" aria-label="Profile sections">
      <div className="flex min-w-max gap-1.5 px-2 py-1">
        {PROFILE_SECTIONS.map((section) => {
          const selected = section.id === active;
          return (
            <button
              key={section.id}
              type="button"
              onClick={() => onChange(section.id)}
              className={`h-8 rounded-full px-3 text-xs font-medium transition ${
                selected
                  ? "bg-primary text-primary-foreground"
                  : "border border-slate-200 bg-white text-slate-700 hover:border-slate-300 dark:border-slate-700 dark:bg-[#121a2b] dark:text-slate-200"
              }`}
              aria-current={selected ? "page" : undefined}
            >
              {section.label}
            </button>
          );
        })}
      </div>
    </nav>
  );
}
